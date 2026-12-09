#[cfg(windows)]
fn shutdown_command() -> Result<std::process::Command, String> {
    use std::{os::windows::process::CommandExt, path::PathBuf, process::Command};

    let root = std::env::var_os("SystemRoot").ok_or("Не найден каталог Windows")?;
    let mut command = Command::new(PathBuf::from(root).join("System32").join("shutdown.exe"));
    command.args(["/s", "/t", "0"]).creation_flags(0x08000000); // CREATE_NO_WINDOW
    Ok(command)
}

#[cfg(windows)]
pub fn is_available() -> bool {
    shutdown_command().is_ok_and(|command| std::path::Path::new(command.get_program()).is_file())
}

#[cfg(windows)]
pub fn request_shutdown() -> Result<(), String> {
    let status = shutdown_command()?
        .status()
        .map_err(|e| format!("Не удалось вызвать выключение Windows: {e}"))?;
    if status.success() {
        Ok(())
    } else {
        Err(format!("Windows отклонила выключение ПК ({status})"))
    }
}

#[cfg(target_os = "linux")]
const POWER_SOCKET: &str = "/run/sp-power/shutdown.sock";

#[cfg(target_os = "linux")]
pub fn is_available() -> bool {
    std::os::unix::net::UnixStream::connect(POWER_SOCKET).is_ok()
}

#[cfg(target_os = "linux")]
pub fn request_shutdown() -> Result<(), String> {
    use std::{os::unix::net::UnixStream, time::Duration};

    let mut stream = UnixStream::connect(POWER_SOCKET)
        .map_err(|e| format!("Служба выключения станции недоступна: {e}"))?;
    let timeout = Some(Duration::from_secs(5));
    stream
        .set_read_timeout(timeout)
        .and_then(|()| stream.set_write_timeout(timeout))
        .map_err(|e| e.to_string())?;
    request_station_shutdown(&mut stream)
}

#[cfg(any(target_os = "linux", test))]
fn request_station_shutdown(
    stream: &mut (impl std::io::Read + std::io::Write),
) -> Result<(), String> {
    use std::io::{BufRead, BufReader, Read};

    stream
        .write_all(b"{\"type\":\"operator-shutdown\"}\n")
        .map_err(|e| e.to_string())?;
    let mut line = String::new();
    BufReader::new(stream)
        .take(4096)
        .read_line(&mut line)
        .map_err(|e| e.to_string())?;
    let reply: serde_json::Value = serde_json::from_str(&line)
        .map_err(|_| "Служба станции не подтвердила команду выключения")?;
    if reply["type"] == "accepted" {
        Ok(())
    } else {
        Err(reply["reason"]
            .as_str()
            .unwrap_or("Станция отклонила выключение")
            .to_owned())
    }
}

#[cfg(not(any(windows, target_os = "linux")))]
pub fn is_available() -> bool {
    false
}

#[cfg(not(any(windows, target_os = "linux")))]
pub fn request_shutdown() -> Result<(), String> {
    Err("Выключение ПК доступно на Windows и Raspberry Pi".into())
}

#[cfg(test)]
mod tests {
    #[test]
    fn station_protocol_reports_acceptance_refusal_and_missing_reply() {
        use std::io::{BufRead, BufReader, Write};
        use std::net::{TcpListener, TcpStream};

        for (reply, expected) in [
            ("{\"type\":\"accepted\"}\n", Ok(())),
            ("{\"type\":\"failed\",\"reason\":\"busy\"}\n", Err("busy")),
            ("", Err("Служба станции не подтвердила команду выключения")),
        ] {
            let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
            let mut stream = TcpStream::connect(listener.local_addr().unwrap()).unwrap();
            let responder = std::thread::spawn(move || {
                let (mut peer, _) = listener.accept().unwrap();
                let mut line = String::new();
                BufReader::new(&peer).read_line(&mut line).unwrap();
                assert_eq!(line, "{\"type\":\"operator-shutdown\"}\n");
                peer.write_all(reply.as_bytes()).unwrap();
            });
            assert_eq!(
                super::request_station_shutdown(&mut stream),
                expected.map_err(String::from)
            );
            responder.join().unwrap();
        }
    }

    #[cfg(windows)]
    #[test]
    fn windows_requests_local_shutdown_without_forcing_apps_to_close() {
        let command = super::shutdown_command().unwrap();
        assert!(std::path::Path::new(command.get_program()).ends_with("System32/shutdown.exe"));
        assert_eq!(command.get_args().collect::<Vec<_>>(), ["/s", "/t", "0"]);
    }
}
