use percent_encoding::percent_decode_str;
use std::{
    fs,
    io::{self, Write},
    path::{Path, PathBuf},
};
use tauri::{
    ipc::{InvokeBody, Request},
    AppHandle, Manager,
};

fn save_workbook(directory: &Path, stem: &str, bytes: &[u8]) -> io::Result<PathBuf> {
    if stem.is_empty()
        || stem.len() > 200
        || stem.contains(['/', '\\', ':', '*', '?', '"', '<', '>', '|'])
        || stem.chars().any(char::is_control)
        || stem == "."
        || stem == ".."
    {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "Некорректное имя отчёта",
        ));
    }

    fs::create_dir_all(directory)?;
    let mut temporary = tempfile::NamedTempFile::new_in(directory)?;
    temporary.write_all(bytes)?;
    temporary.flush()?;

    for copy in 0u32.. {
        let name = if copy == 0 {
            format!("{stem}.xlsx")
        } else {
            format!("{stem} ({copy}).xlsx")
        };
        let path = directory.join(name);
        match temporary.persist_noclobber(&path) {
            Ok(_) => return Ok(path),
            Err(error) if error.error.kind() == io::ErrorKind::AlreadyExists => {
                temporary = error.file
            }
            Err(error) => return Err(error.error),
        }
    }
    Err(io::Error::new(
        io::ErrorKind::AlreadyExists,
        "Не удалось подобрать имя файла",
    ))
}

#[tauri::command(async)]
pub fn save_report_workbook(app: AppHandle, request: Request<'_>) -> Result<String, String> {
    let encoded = request
        .headers()
        .get("x-report-name")
        .and_then(|v| v.to_str().ok())
        .ok_or("Не передано имя отчёта")?;
    let stem = percent_decode_str(encoded)
        .decode_utf8()
        .map_err(|_| "Некорректное имя отчёта")?;
    let InvokeBody::Raw(bytes) = request.body() else {
        return Err("Не передан файл отчёта".into());
    };
    let directory = app
        .path()
        .download_dir()
        .or_else(|_| app.path().home_dir().map(|home| home.join("Downloads")))
        .map_err(|e| e.to_string())?;
    let path = save_workbook(&directory, &stem, bytes)
        .map_err(|e| format!("Не удалось сохранить отчёт в {}. {e}", directory.display()))?;
    Ok(path.to_string_lossy().into_owned())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_earlier_exports_and_returns_the_actual_path() {
        let dir = tempfile::tempdir().unwrap();
        let first = save_workbook(dir.path(), "Отчёт", b"first").unwrap();
        let second = save_workbook(dir.path(), "Отчёт", b"second").unwrap();
        assert_eq!(second, dir.path().join("Отчёт (1).xlsx"));
        assert_eq!(fs::read(first).unwrap(), b"first");
        assert_eq!(fs::read(second).unwrap(), b"second");
        assert!(save_workbook(dir.path(), "../outside", b"data").is_err());
    }
}
