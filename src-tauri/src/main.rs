#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod power;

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
    app.request_restart();
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .append_invoke_initialization_script(include_str!("kiosk-keys.js"))
        .invoke_handler(tauri::generate_handler![
            can_shutdown_computer,
            shutdown_computer,
            exit_kiosk,
            restart_after_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
