use std::{error::Error, sync::Mutex};
use tauri::{State, WebviewWindow};

#[cfg(windows)]
use windows::Win32::Foundation::RECT;
#[cfg(windows)]
use windows::Win32::UI::WindowsAndMessaging::{
    GetWindowPlacement, GetWindowRect, SetWindowPlacement, SetWindowPos, SWP_NOACTIVATE,
    SWP_NOZORDER, WINDOWPLACEMENT,
};

struct PreviousPlacement {
    #[cfg(windows)]
    placement: WINDOWPLACEMENT,
    #[cfg(windows)]
    bounds: RECT,
}

impl PreviousPlacement {
    fn capture(_window: &WebviewWindow) -> Result<Self, Box<dyn Error>> {
        #[cfg(windows)]
        {
            let hwnd = _window.hwnd()?;
            let mut placement = WINDOWPLACEMENT {
                length: std::mem::size_of::<WINDOWPLACEMENT>() as u32,
                ..Default::default()
            };
            unsafe { GetWindowPlacement(hwnd, &mut placement) }?;
            let mut bounds = RECT::default();
            unsafe { GetWindowRect(hwnd, &mut bounds) }?;
            Ok(Self { placement, bounds })
        }

        #[cfg(not(windows))]
        Ok(Self {})
    }

    fn restore(&self, _window: &WebviewWindow) -> Result<(), Box<dyn Error>> {
        #[cfg(windows)]
        {
            let hwnd = _window.hwnd()?;
            unsafe {
                SetWindowPlacement(hwnd, &self.placement)?;
                let mut current = RECT::default();
                GetWindowRect(hwnd, &mut current)?;
                // При выходе из полного экрана Windows может сохранить полный размер
                // уже развёрнутого окна даже после восстановления его состояния.
                if current != self.bounds {
                    let r = self.bounds;
                    SetWindowPos(
                        hwnd,
                        None,
                        r.left,
                        r.top,
                        r.right - r.left,
                        r.bottom - r.top,
                        SWP_NOACTIVATE | SWP_NOZORDER,
                    )?;
                }
            }
        }
        Ok(())
    }
}

#[derive(Default)]
pub struct ReportWindowState(Mutex<Option<PreviousPlacement>>);

#[tauri::command]
pub fn set_report_fullscreen(
    window: WebviewWindow,
    state: State<'_, ReportWindowState>,
    expand: bool,
) -> Result<(), String> {
    let mut saved = state.0.lock().map_err(|e| e.to_string())?;
    if expand {
        if saved.is_none() && !window.is_fullscreen().map_err(|e| e.to_string())? {
            let previous = PreviousPlacement::capture(&window).map_err(|e| e.to_string())?;
            window.set_fullscreen(true).map_err(|e| e.to_string())?;
            *saved = Some(previous);
        }
    } else if let Some(previous) = saved.as_ref() {
        window.set_fullscreen(false).map_err(|e| e.to_string())?;
        previous.restore(&window).map_err(|e| e.to_string())?;
        *saved = None;
    } else if window.is_fullscreen().map_err(|e| e.to_string())? {
        window.set_fullscreen(false).map_err(|e| e.to_string())?;
    }
    Ok(())
}
