use chrono::{SecondsFormat, Utc};
use log::{Level, LevelFilter, Log, Metadata, Record};
use std::fs::{self, File, OpenOptions};
use std::io::{self, ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::Manager;

// Десять файлов по 10 МБ, включая текущий.
const FILE_LIMIT: u64 = 10_000_000;
const FILE_COUNT: usize = 10;
const MESSAGE_LIMIT: usize = 32_768;

struct Journal {
    directory: PathBuf,
    active: Option<File>,
    file_limit: u64,
    retry_after: Option<Instant>,
}

impl Journal {
    fn new(directory: PathBuf, file_limit: u64) -> Self {
        Self {
            directory,
            active: None,
            file_limit,
            retry_after: None,
        }
    }

    fn path(&self, index: usize) -> PathBuf {
        if index == 0 {
            self.directory.join("smart-press.log")
        } else {
            self.directory.join(format!("smart-press.{index}.log"))
        }
    }

    fn open_current(&self) -> io::Result<File> {
        fs::create_dir_all(&self.directory)?;
        let path = self.path(0);
        if fs::symlink_metadata(&path).is_ok_and(|m| !m.is_file()) {
            return Err(io::Error::other("Путь журнала занят другим объектом"));
        }
        OpenOptions::new().create(true).append(true).open(path)
    }

    fn rotate(&mut self) -> io::Result<()> {
        self.active = None;
        for index in (1..FILE_COUNT).rev() {
            match fs::rename(self.path(index - 1), self.path(index)) {
                Err(error) if error.kind() == ErrorKind::NotFound => continue,
                result => result?,
            }
        }
        Ok(())
    }

    fn append(&mut self, line: &[u8]) -> io::Result<()> {
        if self.active.is_none() {
            self.active = Some(self.open_current()?);
        }
        let mut file = self.active.as_ref().unwrap();
        let mut start = file.metadata()?.len();
        if start.saturating_add(line.len() as u64) > self.file_limit {
            self.rotate()?;
            self.active = Some(self.open_current()?);
            file = self.active.as_ref().unwrap();
            start = 0;
        }
        if let Err(error) = file.write_all(line) {
            // Если запись успела пройти частично, повторяем её с начала строки.
            let _ = file.set_len(start);
            return Err(error);
        }
        Ok(())
    }

    fn reclaim_oldest(&mut self) -> io::Result<bool> {
        self.active = None;
        for index in (0..FILE_COUNT).rev() {
            let path = self.path(index);
            match fs::symlink_metadata(&path) {
                Ok(meta) if meta.is_file() && meta.len() > 0 => {
                    fs::remove_file(path)?;
                    return Ok(true);
                }
                Err(error) if error.kind() != ErrorKind::NotFound => return Err(error),
                _ => continue,
            }
        }
        Ok(false)
    }

    fn with_space_recovery(
        &mut self,
        mut write: impl FnMut(&mut Self) -> io::Result<()>,
    ) -> io::Result<()> {
        loop {
            match write(self) {
                Err(error)
                    if matches!(
                        error.kind(),
                        ErrorKind::StorageFull | ErrorKind::QuotaExceeded
                    ) =>
                {
                    if !self.reclaim_oldest()? {
                        return Err(error);
                    }
                }
                result => return result,
            }
        }
    }
}

struct DesktopLogger(Mutex<Journal>);

impl Log for DesktopLogger {
    fn enabled(&self, _: &Metadata<'_>) -> bool {
        true
    }

    fn log(&self, record: &Record<'_>) {
        // Пользовательский Display может сам вызвать log, форматируем до блокировки.
        let mut line = format!(
            "{} [{}] [{}] {}",
            Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true),
            record.level(),
            record.target(),
            record.args()
        );
        if line.len() > MESSAGE_LIMIT {
            line.truncate(line.floor_char_boundary(MESSAGE_LIMIT));
            line.push('…');
        }
        line.push('\n');
        let mut journal = self.0.lock().unwrap_or_else(|e| e.into_inner());
        if journal
            .retry_after
            .is_some_and(|until| Instant::now() < until)
        {
            return;
        }
        if let Err(error) = journal.with_space_recovery(|files| files.append(line.as_bytes())) {
            journal.active = None;
            journal.retry_after = Some(Instant::now() + Duration::from_secs(5));
            let _ = writeln!(
                io::stderr(),
                "Smart Press: не удалось записать журнал: {error}"
            );
        } else {
            journal.retry_after = None;
        }
    }

    fn flush(&self) {} // File используется без буфера в памяти приложения.
}

pub fn install(directory: PathBuf) {
    let logger = DesktopLogger(Mutex::new(Journal::new(directory, FILE_LIMIT)));
    if log::set_boxed_logger(Box::new(logger)).is_ok() {
        log::set_max_level(LevelFilter::Trace);
        let previous = std::panic::take_hook();
        std::panic::set_hook(Box::new(move |info| {
            log::error!(target: "panic", "{info}");
            previous(info);
        }));
    }
}

#[tauri::command]
pub async fn write_application_log(level: String, message: String) {
    let level = level.parse::<Level>().unwrap_or(Level::Info);
    let _ = tauri::async_runtime::spawn_blocking(move || {
        log::log!(target: "webview", level, "{message}");
    })
    .await;
}

fn open_directory(path: &Path) -> io::Result<()> {
    fs::create_dir_all(path)?;
    open::that_detached(path)
}

#[tauri::command]
pub async fn open_log_folder(app: tauri::AppHandle) -> Result<(), String> {
    let path = app.path().app_log_dir().map_err(|e| e.to_string())?;
    tauri::async_runtime::spawn_blocking(move || open_directory(&path))
        .await
        .map_err(|e| e.to_string())?
        .map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn rotations_and_restarts_keep_only_the_latest_records_within_budget() {
        let dir = tempdir().unwrap();
        let mut journal = Journal::new(dir.path().to_owned(), 8);
        for n in 0..60 {
            if n == 31 {
                journal = Journal::new(dir.path().to_owned(), 8);
            }
            journal.append(format!("{n:03}\n").as_bytes()).unwrap();
            let total: u64 = fs::read_dir(dir.path())
                .unwrap()
                .map(|entry| entry.unwrap().metadata().unwrap().len())
                .sum();
            assert!(total <= 8 * FILE_COUNT as u64);
        }
        let contents: String = (0..FILE_COUNT)
            .rev()
            .map(|i| fs::read_to_string(journal.path(i)).unwrap())
            .collect();
        let expected: String = (40..60).map(|i| format!("{i:03}\n")).collect();
        assert_eq!(contents, expected);
    }

    #[test]
    fn full_disk_reclaims_the_oldest_segment_and_retries_the_record() {
        let dir = tempdir().unwrap();
        let mut journal = Journal::new(dir.path().to_owned(), 8);
        journal.append(b"oldest\n").unwrap();
        journal.append(b"recent\n").unwrap();
        let unrelated = dir.path().join("other.log");
        fs::write(&unrelated, "keep").unwrap();
        let mut attempts = 0;
        journal
            .with_space_recovery(|files| {
                attempts += 1;
                if attempts == 1 {
                    return Err(ErrorKind::StorageFull.into());
                }
                files.append(b"+")
            })
            .unwrap();
        assert_eq!(attempts, 2);
        assert!(!journal.path(1).exists());
        assert_eq!(fs::read_to_string(journal.path(0)).unwrap(), "recent\n+");
        assert_eq!(fs::read_to_string(unrelated).unwrap(), "keep");
    }

    #[test]
    fn exhausted_disk_stops_retrying_and_can_write_when_space_returns() {
        let dir = tempdir().unwrap();
        let mut journal = Journal::new(dir.path().to_owned(), 8);
        journal.append(b"old\n").unwrap();
        let mut attempts = 0;
        let result = journal.with_space_recovery(|_| {
            attempts += 1;
            Err(ErrorKind::QuotaExceeded.into())
        });
        assert_eq!(result.unwrap_err().kind(), ErrorKind::QuotaExceeded);
        assert_eq!(attempts, 2);
        journal.append(b"new\n").unwrap();
        assert_eq!(fs::read_to_string(journal.path(0)).unwrap(), "new\n");
    }
}
