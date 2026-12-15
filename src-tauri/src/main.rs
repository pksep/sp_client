#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod journal;
mod local_icon;
mod power;
mod report_file;
mod report_window;
mod resources;

use tauri::Manager;

#[tauri::command]
async fn can_shutdown_computer() -> bool {
    tauri::async_runtime::spawn_blocking(power::is_available)
        .await
        .unwrap_or(false)
}

#[tauri::command]
async fn shutdown_computer() -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(power::request_shutdown)
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn exit_kiosk(app: tauri::AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn restart_after_update(app: tauri::AppHandle) {
    log::info!("Перезапуск после установки обновления");
    app.request_restart();
}

#[cfg(target_os = "linux")]
fn configure_renderer() {
    // WebKitGTK selects its backing store once, before the first webview.
    let software = std::env::args_os().any(|arg| arg == "--software-rendering");
    let native = std::env::args_os().any(|arg| arg == "--native-rendering");
    let pi4 = std::fs::read_to_string("/proc/device-tree/model")
        .map(|model| model.starts_with("Raspberry Pi 4 Model B"))
        .unwrap_or(false);

    if (software || (pi4 && !native))
        && std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
    {
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }
    if software {
        std::env::set_var("LIBGL_ALWAYS_SOFTWARE", "true");
    }
}

fn main() {
    #[cfg(target_os = "linux")]
    configure_renderer();
    let mut context = tauri::generate_context!();
    let local_build = cfg!(debug_assertions) || context.config().identifier.ends_with(".pi4local");
    if local_build {
        if let Some(icon) = context.default_window_icon().map(local_icon::with_beta) {
            context.set_default_window_icon(Some(icon));
        }
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(move |app| {
            if local_build {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.set_title("Smart Press · БЕТА");
                    #[cfg(windows)]
                    if let Err(error) = local_icon::install_windows_icons(app, &window) {
                        eprintln!("Не удалось установить значок УП в трее: {error}");
                    }
                }
            }
            if let Ok(dir) = app.path().app_log_dir() {
                journal::install(dir);
                log::info!("Запуск Smart Press {}", app.package_info().version);
                #[cfg(target_os = "linux")]
                log::info!(
                    "WEBKIT_DISABLE_DMABUF_RENDERER={:?}, LIBGL_ALWAYS_SOFTWARE={:?}",
                    std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER"),
                    std::env::var_os("LIBGL_ALWAYS_SOFTWARE")
                );
            }
            app.manage(resources::Resources::start());
            Ok(())
        })
        .append_invoke_initialization_script(include_str!("kiosk-keys.js"))
        .append_invoke_initialization_script(include_str!("webview-log.js"))
        .manage(report_window::ReportWindowState::default())
        .invoke_handler(tauri::generate_handler![
            can_shutdown_computer,
            resources::terminal_resources,
            shutdown_computer,
            exit_kiosk,
            report_file::save_report_workbook,
            report_window::set_report_fullscreen,
            restart_after_update,
            journal::write_application_log,
            journal::open_log_folder
        ])
        .build(context)
        .expect("error while building Tauri application")
        .run(|_, event| {
            if let tauri::RunEvent::Exit = event {
                log::info!("Завершение Smart Press");
            }
        });
}
