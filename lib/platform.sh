# shellcheck shell=sh
# shellcheck disable=SC2034  # GUI_FLAGS and GUI_NOTE are outputs read by bin/eda
# Platform detection and host display (GUI) flags. Sourced by bin/eda.
# EDA_UNAME and EDA_PROC_VERSION exist so tests can fake the host.

detect_platform() {
  case "${EDA_UNAME:-$(uname -s)}" in
    Darwin) echo macos ;;
    Linux)
      if grep -qi microsoft "${EDA_PROC_VERSION:-/proc/version}" 2>/dev/null; then
        echo wsl
      else
        echo linux
      fi
      ;;
    *) echo unsupported ;;
  esac
}

# Sets GUI_FLAGS (word-split docker flags) and GUI_NOTE (why GUI is off, if it is).
# Honors EDA_NO_GUI=1.
gui_setup() {
  GUI_FLAGS=
  GUI_NOTE=
  if [ "${EDA_NO_GUI:-0}" = 1 ]; then
    GUI_NOTE="GUI disabled (--no-gui)"
    return 0
  fi
  case "$(detect_platform)" in
    linux)
      if [ -z "${DISPLAY:-}" ]; then
        GUI_NOTE="DISPLAY is not set"
        return 0
      fi
      if [ ! -d "${EDA_X11_DIR:-/tmp/.X11-unix}" ]; then
        GUI_NOTE="no X11 socket directory (Wayland needs XWayland)"
        return 0
      fi
      xauth_file=${EDA_XAUTH_FILE:-/tmp/eda.xauth.$(id -u)}
      GUI_FLAGS="-e DISPLAY=${DISPLAY} -v /tmp/.X11-unix:/tmp/.X11-unix:ro"
      if command -v xauth >/dev/null 2>&1; then
        : >"$xauth_file"
        chmod 600 "$xauth_file"
        if xauth nlist "$DISPLAY" 2>/dev/null | sed -e 's/^..../ffff/' | xauth -f "$xauth_file" nmerge - 2>/dev/null \
            && [ -s "$xauth_file" ]; then
          GUI_FLAGS="$GUI_FLAGS -e XAUTHORITY=/tmp/.Xauthority -v ${xauth_file}:/tmp/.Xauthority:ro"
          return 0
        fi
      fi
      # No usable cookie: allow this local user through the X server instead.
      if command -v xhost >/dev/null 2>&1 && xhost "+SI:localuser:$(id -un)" >/dev/null 2>&1; then
        return 0
      fi
      GUI_NOTE="could not build an X authorization cookie; GUI tools may fail to connect"
      ;;
    wsl)
      wslg=${EDA_WSLG_DIR:-/mnt/wslg/.X11-unix}
      if [ -d "$wslg" ]; then
        GUI_FLAGS="-e DISPLAY=${DISPLAY:-:0} -v ${wslg}:/tmp/.X11-unix:ro"
      else
        GUI_NOTE="WSLg not found (needs Windows 11 or a recent Windows 10 with WSL 2 and WSLg)"
      fi
      ;;
    macos)
      if [ ! -d "${EDA_XQUARTZ_DIR:-/opt/X11}" ]; then
        GUI_NOTE="XQuartz not installed (brew install --cask xquartz), then log out and in"
        return 0
      fi
      if command -v xhost >/dev/null 2>&1; then
        xhost +localhost >/dev/null 2>&1 || GUI_NOTE="xhost failed; start XQuartz and enable 'Allow connections from network clients'"
      fi
      GUI_FLAGS="-e DISPLAY=host.docker.internal:0"
      ;;
    *)
      GUI_NOTE="unsupported platform"
      ;;
  esac
}

# Echo "--platform linux/<arch>" for an image, so Docker does not warn when an
# amd64 image runs under emulation on an arm64 host.
plat_flag() {
  arch=$(docker image inspect -f '{{.Architecture}}' "$1" 2>/dev/null || true)
  [ -n "$arch" ] && echo "--platform linux/$arch"
  return 0
}

host_arch() {
  case "$(uname -m)" in
    x86_64|amd64) echo amd64 ;;
    arm64|aarch64) echo arm64 ;;
    *) uname -m ;;
  esac
}
