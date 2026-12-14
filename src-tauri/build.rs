fn main() {
    let manifest = tauri_build::AppManifest::new().commands(&[
        "can_shutdown_computer",
        "terminal_resources",
        "shutdown_computer",
        "exit_kiosk",
        "save_report_workbook",
        "set_report_fullscreen",
        "restart_after_update",
        "write_application_log",
        "open_log_folder",
    ]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
        .expect("failed to build Smart Press");
}
