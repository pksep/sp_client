$ErrorActionPreference = 'Stop'
$installers = @(Get-ChildItem 'src-tauri/target/release/bundle/nsis/*.exe')
if ($installers.Count -ne 1) { throw 'Expected one NSIS installer' }

$installDir = Join-Path $env:RUNNER_TEMP "smart-press-smoke-$([guid]::NewGuid())"
$install = Start-Process -FilePath $installers[0].FullName -ArgumentList '/S', "/D=$installDir" -PassThru -WindowStyle Hidden
if (-not $install.WaitForExit(120000) -or $install.ExitCode -ne 0) { throw 'Smart Press installation failed' }

$executable = Get-Item -LiteralPath (Join-Path $installDir 'smart-press-client.exe')
if ($executable.VersionInfo.ProductVersion -ne $env:DESKTOP_VERSION) {
  throw "Installed version $($executable.VersionInfo.ProductVersion) differs from $env:DESKTOP_VERSION"
}
$app = Start-Process -FilePath $executable.FullName -PassThru
try {
  $deadline = [DateTime]::UtcNow.AddSeconds(60)
  do {
    $app.Refresh()
    if ($app.HasExited) { throw "Smart Press exited with code $($app.ExitCode)" }
    if ($app.MainWindowHandle -ne 0 -and $app.MainWindowTitle -eq 'Smart Press') { return }
    Start-Sleep -Milliseconds 500
  } while ([DateTime]::UtcNow -lt $deadline)
  throw 'The installed Smart Press window did not open'
} finally {
  if (-not $app.HasExited) { $app.Kill() }
}
