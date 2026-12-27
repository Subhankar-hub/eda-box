#!/bin/sh
# Install EDA INSTALLER system-wide. Run from a clone:  ./install.sh
#
# Puts files under /opt, never under $HOME. Asks for your sudo password once, only if a
# target directory is not writable by you.
#
#   --prefix DIR      project files         (default /opt/eda-installer)
#   --workspace DIR   mounted at /work      (default /opt/eda-work, owned by you)
#   --bin-dir DIR     where `eda` is linked (default /usr/local/bin)
#   --conf FILE       config file           (default /etc/eda-installer.conf)
#   --no-setup        do not offer the image/PDK dialog afterwards
set -eu

SRC=$(cd "$(dirname "$0")" && pwd)
PREFIX=${EDA_PREFIX:-/opt/eda-installer}
WORKSPACE=${EDA_WORKSPACE:-/opt/eda-work}
BIN_DIR=${EDA_BIN_DIR:-/usr/local/bin}
CONF=${EDA_CONF_FILE:-/etc/eda-installer.conf}
RUN_SETUP=1

while [ "$#" -gt 0 ]; do
  case $1 in
    --prefix)    PREFIX=$2; shift ;;
    --workspace) WORKSPACE=$2; shift ;;
    --bin-dir)   BIN_DIR=$2; shift ;;
    --conf)      CONF=$2; shift ;;
    --no-setup)  RUN_SETUP=0 ;;
    -h|--help)   sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "install: unknown option '$1'" >&2; exit 1 ;;
  esac
  shift
done

for p in "$PREFIX" "$WORKSPACE" "$BIN_DIR" "$CONF"; do
  case $p in /*) ;; *) echo "install: '$p' must be an absolute path" >&2; exit 1 ;; esac
done
case $PREFIX$WORKSPACE in
  "$HOME"|"$HOME"/*) [ "${EDA_ALLOW_HOME:-0}" = 1 ] || {
    echo "install: refusing to install under \$HOME ($HOME). Use /opt paths." >&2; exit 1; } ;;
esac

# ---- Docker -----------------------------------------------------------------
if ! command -v docker >/dev/null 2>&1; then
  echo "install: Docker is not installed." >&2
  case "$(uname -s)" in
    Darwin) echo "  Install Docker Desktop: https://docs.docker.com/desktop/setup/install/mac-install/" >&2 ;;
    *)      echo "  Install Docker Engine: https://docs.docker.com/engine/install/ (or Docker Desktop with WSL2 integration)" >&2 ;;
  esac
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  echo "install: Docker is installed but its daemon is not reachable. Start Docker, or run:" >&2
  echo "  sudo usermod -aG docker $(id -un)   (then log out and in)" >&2
  exit 1
fi

# ---- privilege ----------------------------------------------------------------
# Nearest existing ancestor of a path.
ancestor() {
  d=$1
  while [ ! -e "$d" ]; do d=$(dirname "$d"); done
  echo "$d"
}
need_sudo=0
for p in "$PREFIX" "$WORKSPACE" "$BIN_DIR" "$CONF"; do
  [ -w "$(ancestor "$p")" ] || need_sudo=1
done
SUDO=
if [ "$need_sudo" = 1 ] && [ "$(id -u)" -ne 0 ]; then
  if ! command -v sudo >/dev/null 2>&1; then
    echo "install: need root to write under /opt but sudo is missing. Re-run as root." >&2
    exit 1
  fi
  echo "install: administrator rights are needed to write to $PREFIX, $BIN_DIR and $CONF." >&2
  sudo -v
  SUDO=sudo
fi

OWNER=${SUDO_USER:-$(id -un)}
GROUP=$(id -gn "$OWNER")

# ---- install ------------------------------------------------------------------
echo "install: copying project to $PREFIX"
$SUDO mkdir -p "$PREFIX"
(cd "$SRC" && tar -cf - bin lib examples docs LICENSE README.md VERSION install.sh uninstall.sh) \
  | $SUDO tar -xf - -C "$PREFIX"

echo "install: workspace $WORKSPACE (owner $OWNER)"
$SUDO mkdir -p "$WORKSPACE"
$SUDO chown "$OWNER:$GROUP" "$WORKSPACE"

echo "install: writing $CONF"
$SUDO mkdir -p "$(dirname "$CONF")"
printf '# Written by EDA INSTALLER install.sh. Environment variables override these.\nEDA_WORKSPACE=%s\nEDA_VOL=eda-state\nEDA_IMAGE=eda:librelane\n' \
  "$WORKSPACE" | $SUDO tee "$CONF" >/dev/null

echo "install: linking $BIN_DIR/eda"
$SUDO mkdir -p "$BIN_DIR"
$SUDO ln -sf "$PREFIX/bin/eda" "$BIN_DIR/eda"

case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *) echo "install: note: $BIN_DIR is not on your PATH" >&2 ;;
esac

if [ "$(uname -s)" = Darwin ]; then
  echo "install: macOS: Docker Desktop must share $WORKSPACE."
  echo "         Settings > Resources > File sharing > add /opt, then Apply & restart."
  echo "         GUI tools need XQuartz: brew install --cask xquartz (enable network clients)."
fi

echo "install: done. Try:  eda --doctor"

if [ "$RUN_SETUP" = 1 ] && [ -t 0 ] && [ -t 1 ]; then
  printf 'Choose images and PDKs now? [Y/n] '
  read -r ans || ans=n
  case $ans in
    ""|y|Y|yes) EDA_CONF_FILE=$CONF "$PREFIX/bin/eda" --setup ;;
  esac
fi
