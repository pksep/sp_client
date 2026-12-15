use tauri::image::Image;

// Ten pixels high at the smallest Windows tray size (16 px).
const BETA: [&[u8; 10]; 10] = [
    b"  ......  ",
    b" ..####.. ",
    b"..##..##..",
    b"..##..##..",
    b"..#####...",
    b"..##..##..",
    b"..##..##..",
    b"..#####...",
    b" .##..... ",
    b"  ......  ",
];

pub fn with_beta(icon: &Image<'_>) -> Image<'static> {
    let (width, height) = (icon.width(), icon.height());
    let size = (width.min(height) * 10 / 16) as usize;
    let mut pixels = icon.rgba().to_vec();

    for y in 0..size {
        for x in 0..size {
            let color = match BETA[y * BETA.len() / size][x * BETA.len() / size] {
                b'#' => [45, 28, 0, 255],
                b'.' => [255, 206, 89, 255],
                _ => continue,
            };
            let offset = (y * width as usize + x) * 4;
            pixels[offset..offset + 4].copy_from_slice(&color);
        }
    }

    Image::new_owned(pixels, width, height)
}

#[cfg(windows)]
pub fn install_windows_icons(app: &tauri::App, window: &tauri::WebviewWindow) -> tauri::Result<()> {
    use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
    use tauri::Manager;
    use windows::Win32::Foundation::{LPARAM, WPARAM};
    use windows::Win32::UI::WindowsAndMessaging::{
        SendMessageW, ICON_BIG, ICON_SMALL, WM_GETICON, WM_SETICON,
    };

    let Some(icon) = app.default_window_icon() else {
        return Ok(());
    };

    // Tao sets ICON_SMALL. Use the same window-owned icon for the taskbar and Alt+Tab.
    let hwnd = window.hwnd()?;
    unsafe {
        let handle = SendMessageW(hwnd, WM_GETICON, Some(WPARAM(ICON_SMALL as usize)), None);
        if handle.0 != 0 {
            SendMessageW(
                hwnd,
                WM_SETICON,
                Some(WPARAM(ICON_BIG as usize)),
                Some(LPARAM(handle.0)),
            );
        }
    }

    TrayIconBuilder::with_id("smart-press-local")
        .icon(icon.clone())
        .tooltip("Smart Press · БЕТА")
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.unminimize();
                    let _ = window.set_focus();
                }
            }
        })
        .build(app)?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn beta_keeps_original_logo_and_transparent_corner() {
        for size in [16, 32, 64, 128] {
            let base = Image::new_owned(vec![0; 4 * size * size], size as u32, size as u32);
            let beta = with_beta(&base);
            let pixel = |x: usize, y: usize| {
                let offset = ((y * size / 16) * size + x * size / 16) * 4;
                &beta.rgba()[offset..offset + 4]
            };
            assert_eq!(pixel(0, 0), [0; 4]);
            assert_eq!(pixel(5, 0), [255, 206, 89, 255]);
            assert_eq!(pixel(2, 4), [45, 28, 0, 255]);
            assert_eq!(pixel(12, 12), [0; 4]);
            assert!(base.rgba().iter().all(|&channel| channel == 0));
        }
    }
}
