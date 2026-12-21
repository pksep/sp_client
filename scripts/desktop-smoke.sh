#!/usr/bin/env bash
set -euo pipefail

if [[ ${1:-} == --launch ]]; then
  "$2" &
  pid=$!
  trap 'kill "$pid" 2>/dev/null || true' EXIT
  for ((i = 0; i < 60; i++)); do
    kill -0 "$pid"
    if xdotool search --onlyvisible --name '^Smart Press$' >/dev/null; then
      exit 0
    fi
    sleep 1
  done
  echo "Smart Press window did not open: $2" >&2
  exit 1
fi

bundle=src-tauri/target/release/bundle
debs=("$bundle"/deb/*.deb)
images=("$bundle"/appimage/*.AppImage)
[[ ${#debs[@]} == 1 && -f ${debs[0]} && ${#images[@]} == 1 && -f ${images[0]} ]]
[[ $(dpkg-deb -f "${debs[0]}" Version) == "$DESKTOP_VERSION" ]]
[[ $(dpkg-deb -f "${debs[0]}" Architecture) == "$(dpkg --print-architecture)" ]]
sudo apt-get install -y "./${debs[0]}"
export WEBKIT_DISABLE_DMABUF_RENDERER=1 LIBGL_ALWAYS_SOFTWARE=1 APPIMAGE_EXTRACT_AND_RUN=1
xvfb-run -a dbus-run-session -- bash "$0" --launch /usr/bin/smart-press-client
xvfb-run -a dbus-run-session -- bash "$0" --launch "${images[0]}"
