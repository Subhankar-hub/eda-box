# shellcheck shell=sh
# Safety checks before starting a container. Sourced by bin/eda.

# Decide which host directory is mounted at /work and where the shell starts.
# Sets EDA_MOUNT (host path) and EDA_WORKDIR (path inside the container).
#   EDA_WORKSPACE set      -> that fixed directory, start in /work
#   otherwise              -> the project directory containing $PWD, directly below
#                             $EDA_PROJECTS_DIR; start in the matching subdirectory
# Returns 2 when $PWD is not inside a project (nothing is mounted), 1 on a bad setting.
resolve_project() {
  EDA_MOUNT=
  EDA_WORKDIR=/work
  if [ -n "${EDA_WORKSPACE:-}" ]; then
    EDA_MOUNT=$EDA_WORKSPACE
    return 0
  fi
  case "$EDA_PROJECTS_DIR" in
    /*) ;;
    *)
      echo "eda: EDA_PROJECTS_DIR must be an absolute path (got '$EDA_PROJECTS_DIR')" >&2
      return 1
      ;;
  esac
  if ! root=$(cd "$EDA_PROJECTS_DIR" 2>/dev/null && pwd -P); then
    echo "eda: $EDA_PROJECTS_DIR does not exist. Create a project there:" >&2
    echo "       mkdir -p $EDA_PROJECTS_DIR/myproject && cd $EDA_PROJECTS_DIR/myproject && eda" >&2
    return 2
  fi
  here=$(pwd -P)
  case "$here" in
    "$root"/?*) rel=${here#"$root"/} ;;
    *)
      echo "eda: run eda from inside a project directory: $root/<project_dir>" >&2
      echo "     (current directory: $here)" >&2
      return 2
      ;;
  esac
  name=${rel%%/*}
  EDA_MOUNT=$root/$name
  EDA_WORKDIR=/work${rel#"$name"}
  case "$EDA_MOUNT" in
    *:*)
      echo "eda: '$EDA_MOUNT' contains ':' which Docker cannot mount. Rename the directory." >&2
      return 1
      ;;
  esac
}

# Fail unless the mounted directory is sane and writable. Needs resolve_project first.
check_workspace() {
  ws=$EDA_MOUNT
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
    echo "eda: workspace $ws does not exist. Create it:" >&2
    echo "       mkdir -p $ws" >&2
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
  [ -n "${EDA_MOUNT:-}" ] || return 0
  img=$(any_image) || return 0
  # shellcheck disable=SC2046  # plat_flag prints flags that must split
  if ! docker run --rm $(plat_flag "$img") -v "$EDA_MOUNT":/work "$img" true >/dev/null 2>&1; then
    echo "eda: Docker cannot mount $EDA_MOUNT." >&2
    echo "     Docker Desktop > Settings > Resources > File sharing: add $EDA_PROJECTS_DIR (or your home)," >&2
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
