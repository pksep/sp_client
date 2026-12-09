fn main() {
    let manifest = tauri_build::AppManifest::new().commands(&[
        "can_shutdown_computer",
        "shutdown_computer",
        "exit_kiosk",
        "restart_after_update",
    ]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
        .expect("failed to build Smart Press");
}
