# shellcheck shell=sh
# Safety checks before starting a container. Sourced by bin/eda.

# Fail unless the workspace is a sane, writable directory.
check_workspace() {
  ws=$EDA_WORKSPACE
  case "$ws" in
    /|"")
      echo "eda: refusing to mount '$ws' as the workspace" >&2
      return 1
      ;;
    /*) ;;
    *)
      echo "eda: EDA_WORKSPACE must be an absolute path (got '$ws')" >&2
      return 1
      ;;
  esac
  if [ ! -d "$ws" ]; then
    echo "eda: workspace $ws does not exist. Re-run install.sh or create it:" >&2
    echo "       sudo mkdir -p $ws && sudo chown $(id -un) $ws" >&2
    return 1
  fi
  if [ ! -w "$ws" ]; then
    echo "eda: workspace $ws is not writable by $(id -un):" >&2
    echo "       sudo chown $(id -un) $ws" >&2
    return 1
  fi
}

# macOS Docker Desktop only shares some paths by default. Try a real mount.
check_mount() {
  [ "$(detect_platform)" = macos ] || return 0
  img=$(any_image) || return 0
  # shellcheck disable=SC2046  # plat_flag prints flags that must split
  if ! docker run --rm $(plat_flag "$img") -v "$EDA_WORKSPACE":/work "$img" true >/dev/null 2>&1; then
    echo "eda: Docker cannot mount $EDA_WORKSPACE." >&2
    echo "     Docker Desktop > Settings > Resources > File sharing: add $EDA_WORKSPACE (or /opt)," >&2
    echo "     then Apply & restart." >&2
    return 1
  fi
}

check_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "eda: docker is not installed. See https://docs.docker.com/get-docker/" >&2
    return 1
  fi
  if ! docker info >/dev/null 2>&1; then
    echo "eda: cannot talk to the Docker daemon. Start Docker, or add yourself to the docker group:" >&2
    echo "       sudo usermod -aG docker $(id -un)   (then log out and in)" >&2
    return 1
  fi
}
