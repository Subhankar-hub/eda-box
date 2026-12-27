#!/bin/sh
# Remove what install.sh created. Asks before deleting Docker data. Never deletes the workspace.
#   --prefix DIR  --bin-dir DIR  --conf FILE   (same defaults as install.sh)
#   --purge       also remove the Docker volume and eda:* images without asking
set -eu

PREFIX=${EDA_PREFIX:-/opt/eda-installer}
BIN_DIR=${EDA_BIN_DIR:-/usr/local/bin}
CONF=${EDA_CONF_FILE:-/etc/eda-installer.conf}
PURGE=0
while [ "$#" -gt 0 ]; do
  case $1 in
    --prefix)  PREFIX=$2; shift ;;
    --bin-dir) BIN_DIR=$2; shift ;;
    --conf)    CONF=$2; shift ;;
    --purge)   PURGE=1 ;;
    -h|--help) sed -n '2,4p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "uninstall: unknown option '$1'" >&2; exit 1 ;;
  esac
  shift
done

VOL=eda-state; WORKSPACE=
if [ -r "$CONF" ]; then
  # shellcheck disable=SC1090
  . "$CONF"
  VOL=${EDA_VOL:-eda-state}; WORKSPACE=${EDA_WORKSPACE:-}
fi

ancestor() { d=$1; while [ ! -e "$d" ]; do d=$(dirname "$d"); done; echo "$d"; }
SUDO=
for p in "$PREFIX" "$BIN_DIR/eda" "$CONF"; do
  if [ -e "$p" ] && [ ! -w "$(dirname "$p")" ] && [ "$(id -u)" -ne 0 ]; then SUDO=sudo; fi
done
[ -n "$SUDO" ] && sudo -v

# Only remove the link if it points into this prefix.
if [ -L "$BIN_DIR/eda" ] && [ "$(readlink "$BIN_DIR/eda")" = "$PREFIX/bin/eda" ]; then
  $SUDO rm -f "$BIN_DIR/eda"; echo "removed $BIN_DIR/eda"
fi
[ -d "$PREFIX" ] && { $SUDO rm -rf "$PREFIX"; echo "removed $PREFIX"; }
[ -f "$CONF" ] && { $SUDO rm -f "$CONF"; echo "removed $CONF"; }

ask() {
  [ "$PURGE" = 1 ] && return 0
  [ -t 0 ] || return 1
  printf '%s [y/N] ' "$1"
  read -r a || a=n
  case $a in y|Y|yes) return 0 ;; *) return 1 ;; esac
}

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  if docker volume inspect "$VOL" >/dev/null 2>&1 && ask "Delete Docker volume $VOL (all installed PDKs)?"; then
    docker volume rm "$VOL" >/dev/null && echo "removed volume $VOL"
  fi
  for t in eda:librelane eda:librelane-cmos5l; do
    if docker image inspect "$t" >/dev/null 2>&1 && ask "Delete Docker image $t?"; then
      docker rmi "$t" >/dev/null && echo "removed image $t"
    fi
  done
fi
[ -n "$WORKSPACE" ] && echo "kept workspace $WORKSPACE (delete it yourself if you no longer need it)"
echo "uninstall: done"
