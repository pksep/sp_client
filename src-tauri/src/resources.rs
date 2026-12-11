use serde_json::{json, Value};
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[derive(Default, Clone)]
pub struct Resources(Arc<Mutex<Value>>);

#[cfg(target_os = "linux")]
fn counters() -> Option<(u64, u64, u64, u64)> {
    let stat = std::fs::read_to_string("/proc/stat").ok()?;
    let memory = std::fs::read_to_string("/proc/meminfo").ok()?;
    let fields = stat
        .lines()
        .next()?
        .strip_prefix("cpu ")?
        .split_whitespace()
        .take(8)
        .map(str::parse::<u64>)
        .collect::<Result<Vec<_>, _>>()
        .ok()?;
    let kib = |key: &str| -> Option<u64> {
        memory
            .lines()
            .find_map(|line| line.strip_prefix(key))?
            .split_whitespace()
            .next()?
            .parse()
            .ok()
    };
    Some((
        fields.iter().sum(),
        fields.get(3)? + fields.get(4).unwrap_or(&0),
        kib("MemTotal:")? / 1024,
        kib("MemAvailable:")? / 1024,
    ))
}

#[cfg(windows)]
fn counters() -> Option<(u64, u64, u64, u64)> {
    use windows::Win32::Foundation::FILETIME;
    use windows::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    use windows::Win32::System::Threading::GetSystemTimes;
    let (mut idle, mut kernel, mut user) = (
        FILETIME::default(),
        FILETIME::default(),
        FILETIME::default(),
    );
    let mut memory = MEMORYSTATUSEX {
        dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
        ..Default::default()
    };
    unsafe {
        GetSystemTimes(Some(&mut idle), Some(&mut kernel), Some(&mut user)).ok()?;
        GlobalMemoryStatusEx(&mut memory).ok()?;
    }
    let ticks =
        |value: FILETIME| ((value.dwHighDateTime as u64) << 32) | value.dwLowDateTime as u64;
    Some((
        ticks(kernel) + ticks(user),
        ticks(idle),
        memory.ullTotalPhys >> 20,
        memory.ullAvailPhys >> 20,
    ))
}

#[cfg(not(any(windows, target_os = "linux")))]
fn counters() -> Option<(u64, u64, u64, u64)> {
    None
}

impl Resources {
    pub fn start() -> Self {
        let state = Self::default();
        let sampler = state.clone();
        std::thread::spawn(move || {
            let mut previous: Option<(u64, u64)> = None;
            let mut history = Vec::with_capacity(30);
            loop {
                let sample = counters().map(|(total, idle, ram, available)| {
                    let cpu = previous.and_then(|(old_total, old_idle)| {
                        let elapsed = total.checked_sub(old_total)?;
                        let busy = elapsed.checked_sub(idle.checked_sub(old_idle)?)?;
                        (100 * busy + elapsed / 2).checked_div(elapsed)
                    });
                    previous = Some((total, idle));
                    let used = ram.saturating_sub(available);
                    history.push(format!(
                        "{}/{}",
                        cpu.map_or_else(|| "?".into(), |n| n.to_string()),
                        used
                    ));
                    json!({"cpu":cpu, "usedMiB":used, "totalMiB":ram})
                });
                *sampler.0.lock().unwrap_or_else(|e| e.into_inner()) =
                    sample.unwrap_or(Value::Null);
                if history.len() == 30 {
                    log::info!(target: "resources", "CPU%/RAM(MiB), шаг 2 с: {}", history.join(" "));
                    history.clear();
                }
                std::thread::sleep(Duration::from_secs(2));
            }
        });
        state
    }
}

#[tauri::command]
pub fn terminal_resources(state: tauri::State<'_, Resources>) -> Value {
    state.0.lock().unwrap_or_else(|e| e.into_inner()).clone()
}
