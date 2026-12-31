#!/bin/sh
# Test runner. Uses a mock docker, so it needs no Docker and runs on Linux, macOS and WSL.
#   tests/run.sh            run everything
set -u

HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
PASS=0; FAIL=0

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT INT TERM

ok()   { PASS=$((PASS + 1)); printf 'ok   %s\n' "$1"; }
fail() { FAIL=$((FAIL + 1)); printf 'FAIL %s\n' "$1"; [ -n "${2:-}" ] && printf '     %s\n' "$2"; }

# check NAME COMMAND...   passes when the command exits 0
check() { name=$1; shift; if "$@" >"$TMP/out" 2>&1; then ok "$name"; else fail "$name" "$(tail -3 "$TMP/out" | tr '\n' ' ')"; fi; }
# contains NAME TEXT NEEDLE
contains() { case $2 in *"$3"*) ok "$1" ;; *) fail "$1" "missing '$3' in: $(echo "$2" | tr '\n' ' ' | cut -c1-200)" ;; esac; }
lacks() { case $2 in *"$3"*) fail "$1" "unexpected '$3'" ;; *) ok "$1" ;; esac; }

# Fresh mock environment: sets MOCK_STATE, PATH, and isolates config.
fresh() {
  MOCK_STATE=$TMP/state.$$.$1
  rm -rf "$MOCK_STATE"; mkdir -p "$MOCK_STATE"
  export MOCK_STATE
  PATH=$HERE/mock:$ORIG_PATH
  export PATH
  EDA_CONF_FILE=$TMP/none.conf; export EDA_CONF_FILE
  EDA_WORKSPACE=$TMP/ws; export EDA_WORKSPACE
  mkdir -p "$EDA_WORKSPACE"
}
ORIG_PATH=$PATH

# ---- platform detection ----------------------------------------------------
. "$ROOT/lib/platform.sh"
EDA_UNAME=Darwin; if [ "$(detect_platform)" = macos ]; then ok "detect macos"; else fail "detect macos"; fi
EDA_UNAME=Linux; printf 'Linux version 5.15 microsoft-standard-WSL2\n' >"$TMP/pv"
EDA_PROC_VERSION=$TMP/pv; if [ "$(detect_platform)" = wsl ]; then ok "detect wsl"; else fail "detect wsl"; fi
printf 'Linux version 6.1 generic\n' >"$TMP/pv2"
EDA_PROC_VERSION=$TMP/pv2; if [ "$(detect_platform)" = linux ]; then ok "detect linux"; else fail "detect linux"; fi
EDA_UNAME=Plan9; if [ "$(detect_platform)" = unsupported ]; then ok "detect unsupported"; else fail "detect unsupported"; fi

# ---- GUI flags per platform ------------------------------------------------
EDA_NO_GUI=0
EDA_UNAME=Darwin; EDA_XQUARTZ_DIR=$TMP/xq; mkdir -p "$EDA_XQUARTZ_DIR"
PATH=$TMP/nobin:$ORIG_PATH; gui_setup
contains "gui macos display" "$GUI_FLAGS" "DISPLAY=host.docker.internal:0"
lacks "gui macos no socket mount" "$GUI_FLAGS" ".X11-unix"
EDA_XQUARTZ_DIR=$TMP/missing; gui_setup
contains "gui macos without XQuartz explains" "$GUI_NOTE" "XQuartz"

EDA_UNAME=Linux; EDA_PROC_VERSION=$TMP/pv; mkdir -p "$TMP/wslg"; EDA_WSLG_DIR=$TMP/wslg; DISPLAY=:0; gui_setup
contains "gui wsl mounts WSLg" "$GUI_FLAGS" "$TMP/wslg:/tmp/.X11-unix"
EDA_WSLG_DIR=$TMP/nowslg; gui_setup
contains "gui wsl without WSLg explains" "$GUI_NOTE" "WSLg"

EDA_PROC_VERSION=$TMP/pv2; unset DISPLAY; gui_setup
contains "gui linux without DISPLAY explains" "$GUI_NOTE" "DISPLAY"
DISPLAY=:1; EDA_X11_DIR=$TMP/x11; mkdir -p "$EDA_X11_DIR"; EDA_XAUTH_FILE=$TMP/xauth; gui_setup
contains "gui linux passes DISPLAY" "$GUI_FLAGS" "DISPLAY=:1"
contains "gui linux mounts socket" "$GUI_FLAGS" "/tmp/.X11-unix:/tmp/.X11-unix:ro"
EDA_NO_GUI=1; gui_setup
if [ -z "$GUI_FLAGS" ]; then ok "gui --no-gui yields no flags"; else fail "gui --no-gui yields no flags"; fi
unset EDA_UNAME EDA_PROC_VERSION EDA_X11_DIR EDA_WSLG_DIR EDA_XQUARTZ_DIR EDA_XAUTH_FILE DISPLAY
EDA_NO_GUI=0; PATH=$ORIG_PATH

# ---- config precedence -------------------------------------------------------
printf 'EDA_WORKSPACE=/opt/from-conf\nEDA_VOL=conf-vol\n' >"$TMP/c.conf"
out=$(EDA_CONF_FILE=$TMP/c.conf EDA_VOL=env-vol sh -c ". $ROOT/lib/config.sh; echo \$EDA_WORKSPACE \$EDA_VOL")
if [ "$out" = "/opt/from-conf env-vol" ]; then ok "config: env beats conf, conf beats default"; else fail "config precedence" "$out"; fi
out=$(EDA_CONF_FILE=$TMP/none sh -c ". $ROOT/lib/config.sh; echo \$EDA_WORKSPACE")
if [ "$out" = /opt/eda-work ]; then ok "config: default workspace is /opt/eda-work"; else fail "config default" "$out"; fi

# ---- guard ------------------------------------------------------------------
fresh g
out=$(EDA_WORKSPACE=/ "$ROOT/bin/eda" --doctor 2>&1)
contains "guard refuses /" "$out" "refusing to mount"
out=$(EDA_WORKSPACE=$TMP/nope "$ROOT/bin/eda" --doctor 2>&1)
contains "guard missing workspace" "$out" "does not exist"
out=$(EDA_WORKSPACE=relative/dir "$ROOT/bin/eda" --doctor 2>&1)
contains "guard relative path" "$out" "absolute path"

# ---- setup: non-interactive --------------------------------------------------
fresh s
EDA_REGISTRY= "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1
log=$(cat "$MOCK_STATE/log")
contains "setup --yes pulls default image" "$log" "pull ghcr.io/librelane/librelane:3.1.1"
contains "setup --yes retags image" "$log" "tag ghcr.io/librelane/librelane:3.1.1 eda:librelane"
contains "setup --yes creates volume" "$(cat "$MOCK_STATE/volumes")" "eda-state"
contains "setup --yes installs sky130" "$(cat "$MOCK_STATE/pdks")" "sky130"
lacks "setup --yes skips other pdks" "$(cat "$MOCK_STATE/pdks")" "gf180mcu"

fresh s2
EDA_REGISTRY= "$ROOT/bin/eda" --setup --image eda:librelane-cmos5l --pdk ihp-sg13 --pdk gf180mcu </dev/null >"$TMP/out" 2>&1
contains "setup --image selects cmos5l" "$(cat "$MOCK_STATE/log")" "librelane:3.1.0rc1"
contains "setup --pdk ihp-sg13" "$(cat "$MOCK_STATE/pdks")" "ihp-sg13"
contains "setup --pdk gf180mcu" "$(cat "$MOCK_STATE/pdks")" "gf180mcu"
contains "setup pins ihp-sg13 version" "$(cat "$MOCK_STATE/log")" "e73adb4045731ddec21634146d536380057f6a26"

fresh s2b
EDA_PDKS="gf180mcu ihp-sg13" "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1
contains "setup --yes honors EDA_PDKS" "$(cat "$MOCK_STATE/pdks")" "gf180mcu"
contains "setup --yes honors EDA_PDKS (second)" "$(cat "$MOCK_STATE/pdks")" "ihp-sg13"
lacks "setup --yes with EDA_PDKS skips sky130" "$(cat "$MOCK_STATE/pdks")" "sky130"
fresh s2c
EDA_PDKS="gf180mcu" "$ROOT/bin/eda" --setup --pdk sky130 </dev/null >"$TMP/out" 2>&1
contains "setup --pdk beats EDA_PDKS" "$(cat "$MOCK_STATE/pdks")" "sky130"
lacks "setup --pdk beats EDA_PDKS (not conf)" "$(cat "$MOCK_STATE/pdks")" "gf180mcu"

fresh s6
EDA_REGISTRY= "$ROOT/bin/eda" --setup --image eda:openlane </dev/null >"$TMP/out" 2>&1
contains "setup --image eda:openlane pulls OpenLane 2" "$(cat "$MOCK_STATE/log")" "pull ghcr.io/efabless/openlane2:2.3.10"
contains "setup --image eda:openlane retags" "$(cat "$MOCK_STATE/log")" "tag ghcr.io/efabless/openlane2:2.3.10 eda:openlane"
fresh s7
EDA_REGISTRY= EDA_OPENLANE_TAG=2.0.0 "$ROOT/bin/eda" --setup --image eda:openlane --image eda:librelane </dev/null >"$TMP/out" 2>&1
contains "setup both: OpenLane tag override" "$(cat "$MOCK_STATE/log")" "pull ghcr.io/efabless/openlane2:2.0.0"
contains "setup both: LibreLane too" "$(cat "$MOCK_STATE/log")" "tag ghcr.io/librelane/librelane:3.1.1 eda:librelane"

# ---- setup: eda-box registry images (with gtkwave) and upstream fallback ----------------
fresh g1
"$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1
log=$(cat "$MOCK_STATE/log")
contains "setup pulls the eda-box image by default" "$log" "pull ghcr.io/subhankar-hub/eda-box:librelane-3.1.1"
contains "setup retags the eda-box image" "$log" "tag ghcr.io/subhankar-hub/eda-box:librelane-3.1.1 eda:librelane"
lacks "setup does not pull upstream when the registry works" "$log" "pull ghcr.io/librelane/librelane"
fresh g2
"$ROOT/bin/eda" --setup --image eda:openlane </dev/null >"$TMP/out" 2>&1
contains "setup pulls the eda-box OpenLane image" "$(cat "$MOCK_STATE/log")" "pull ghcr.io/subhankar-hub/eda-box:openlane-2.3.10"
fresh g3
EDA_REGISTRY=example.test/box "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1
contains "EDA_REGISTRY selects another registry" "$(cat "$MOCK_STATE/log")" "pull example.test/box:librelane-3.1.1"
fresh g4
MOCK_PULL_FAIL=eda-box "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1; rc=$?
if [ "$rc" -eq 0 ]; then ok "setup falls back to upstream when the registry pull fails"; else fail "setup fallback" "$(tail -3 "$TMP/out" | tr '\n' ' ')"; fi
contains "fallback pulls upstream" "$(cat "$MOCK_STATE/log")" "pull ghcr.io/librelane/librelane:3.1.1"
contains "fallback retags upstream as the eda tag" "$(cat "$MOCK_STATE/log")" "tag ghcr.io/librelane/librelane:3.1.1 eda:librelane"
contains "fallback warns that gtkwave is missing" "$(cat "$TMP/out")" "no gtkwave"
fresh g5
MOCK_PULL_FAIL=librelane "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1; rc=$?
if [ "$rc" -ne 0 ]; then ok "setup fails when registry and upstream both fail"; else fail "setup fails when both pulls fail"; fi

# ---- setup: family menu (plain fallback, answers on stdin) ------------------------
family() {
  printf '%s\n' "$1" | EDA_NO_WHIPTAIL=1 R=$ROOT sh -c \
    '. "$R/lib/config.sh"; . "$R/lib/platform.sh"; . "$R/lib/setup.sh"; choose_family 2>/dev/null; echo "$FAMILY"'
}
out=$(family 1); if [ "$out" = openlane ]; then ok "family menu: 1 = openlane"; else fail "family menu 1" "$out"; fi
out=$(family 2); if [ "$out" = librelane ]; then ok "family menu: 2 = librelane"; else fail "family menu 2" "$out"; fi
out=$(family 3); if [ "$out" = both ]; then ok "family menu: 3 = both"; else fail "family menu 3" "$out"; fi
out=$(family ""); if [ "$out" = librelane ]; then ok "family menu: Enter keeps LibreLane default"; else fail "family menu default" "$out"; fi
out=$(EDA_IMAGE=eda:openlane family ""); if [ "$out" = openlane ]; then ok "family menu: default follows EDA_IMAGE"; else fail "family menu default openlane" "$out"; fi

fresh s3
"$ROOT/bin/eda" --setup --pdk nonsense </dev/null >"$TMP/out" 2>&1; rc=$?
if [ "$rc" -ne 0 ]; then ok "setup unknown pdk fails"; else fail "setup unknown pdk fails"; fi
fresh s4
"$ROOT/bin/eda" --setup --image bogus:tag </dev/null >"$TMP/out" 2>&1; rc=$?
if [ "$rc" -ne 0 ]; then ok "setup unknown image fails"; else fail "setup unknown image fails"; fi
fresh s5
MOCK_PDK_FAIL=sky130 "$ROOT/bin/eda" --setup --yes </dev/null >"$TMP/out" 2>&1; rc=$?
if [ "$rc" -ne 0 ]; then ok "setup reports PDK failure"; else fail "setup reports PDK failure"; fi

# ---- run: missing pieces without a terminal -----------------------------------
fresh r
out=$("$ROOT/bin/eda" echo hi </dev/null 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then ok "run with nothing installed fails without tty"; else fail "run fails without tty"; fi
contains "run hints at eda --setup" "$out" "eda --setup"
contains "run lists what is missing" "$out" "image:eda:librelane"

# ---- run: everything present, dry run ------------------------------------------
fresh d
printf 'eda:librelane\n' >"$MOCK_STATE/images"; echo eda-state >"$MOCK_STATE/volumes"; echo sky130 >"$MOCK_STATE/pdks"
out=$(EDA_DRY_RUN=1 "$ROOT/bin/eda" --no-gui librelane --version </dev/null 2>&1)
contains "dry run mounts workspace" "$out" "-v $EDA_WORKSPACE:/work"
contains "dry run mounts volume" "$out" "-v eda-state:/eda-home"
contains "dry run passes command" "$out" "librelane --version"
lacks "dry run --no-gui has no display" "$out" "DISPLAY"
out=$(EDA_DRY_RUN=1 MOCK_ARCH=arm64 "$ROOT/bin/eda" --no-gui </dev/null 2>&1)
contains "dry run sets --platform from image" "$out" "--platform linux/arm64"
contains "dry run default command is zsh" "$out" " zsh"

# ---- run: only OpenLane installed falls back to it ------------------------------------
fresh o
printf 'eda:openlane\n' >"$MOCK_STATE/images"; echo eda-state >"$MOCK_STATE/volumes"; echo sky130 >"$MOCK_STATE/pdks"
out=$(EDA_DRY_RUN=1 "$ROOT/bin/eda" --no-gui openlane --version </dev/null 2>&1)
contains "run falls back to the installed OpenLane image" "$out" " eda:openlane openlane --version"
out=$(EDA_IMAGE=eda:librelane-cmos5l "$ROOT/bin/eda" echo </dev/null 2>&1 || true)
contains "explicit missing image is not replaced" "$out" "image:eda:librelane-cmos5l"

# ---- doctor ---------------------------------------------------------------------
fresh d2
printf 'eda:librelane\n' >"$MOCK_STATE/images"; echo eda-state >"$MOCK_STATE/volumes"; echo sky130 >"$MOCK_STATE/pdks"
out=$(EDA_UNAME=Linux "$ROOT/bin/eda" --doctor 2>&1)
contains "doctor reports pdks" "$out" "pdks:      sky130"
contains "doctor reports image" "$out" "image:     eda:librelane installed"
contains "doctor lists openlane image" "$out" "image:     eda:openlane not installed"
contains "doctor reports gtkwave present" "$out" "gtkwave:   eda:librelane ok"
lacks "doctor skips gtkwave for images not installed" "$out" "gtkwave:   eda:openlane"
out=$(MOCK_NO_GTKWAVE=1 EDA_UNAME=Linux "$ROOT/bin/eda" --doctor 2>&1); rc=$?
contains "doctor reports gtkwave missing" "$out" "gtkwave:   eda:librelane missing"
if [ "$rc" -eq 0 ]; then ok "doctor: missing gtkwave does not fail the check"; else fail "doctor gtkwave exit code" "rc=$rc"; fi

# ---- examples --------------------------------------------------------------------
fresh e
out=$("$ROOT/bin/eda" --examples)
contains "examples lists counter" "$out" "counter"
"$ROOT/bin/eda" --copy-example counter >/dev/null 2>&1
if [ -f "$EDA_WORKSPACE/counter/config.yaml" ]; then ok "copy-example copies into workspace"; else fail "copy-example copies"; fi
if "$ROOT/bin/eda" --copy-example counter >/dev/null 2>&1; then fail "copy-example refuses to overwrite"; else ok "copy-example refuses to overwrite"; fi

# ---- install / uninstall -------------------------------------------------------------
fresh i
P=$TMP/inst/opt/eda-box; W=$TMP/inst/opt/eda-work; B=$TMP/inst/bin; C=$TMP/inst/etc/eda.conf
(cd "$ROOT" && ./install.sh --prefix "$P" --workspace "$W" --bin-dir "$B" --conf "$C" --no-setup) >"$TMP/out" 2>&1
if [ -x "$P/bin/eda" ]; then ok "install copies launcher"; else fail "install copies launcher" "$(tail -3 "$TMP/out")"; fi
if [ -L "$B/eda" ]; then ok "install links eda"; else fail "install links eda"; fi
if [ -d "$W" ]; then ok "install creates workspace"; else fail "install creates workspace"; fi
contains "install writes conf" "$(cat "$C" 2>/dev/null)" "EDA_WORKSPACE=$W"
out=$(env -u EDA_WORKSPACE EDA_CONF_FILE="$C" "$B/eda" --print-workspace)
if [ "$out" = "$W" ]; then ok "installed eda reads its conf through the symlink"; else fail "installed eda conf" "$out"; fi
out=$(HOME=$TMP/home "$ROOT/install.sh" --prefix "$TMP/home/eda" --workspace "$TMP/home/w" --no-setup 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then contains "install refuses \$HOME" "$out" "refusing to install under"; else fail "install refuses \$HOME" "exit code was 0"; fi
out=$(cd "$ROOT" && ./install.sh --workspace relative --no-setup 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then ok "install rejects relative paths"; else fail "install rejects relative paths"; fi
echo eda-state >"$MOCK_STATE/volumes"
(cd "$ROOT" && ./uninstall.sh --prefix "$P" --bin-dir "$B" --conf "$C") >"$TMP/out" 2>&1 </dev/null
if [ ! -e "$P" ] && [ ! -e "$B/eda" ] && [ ! -e "$C" ]; then ok "uninstall removes files"; else fail "uninstall removes files" "$(cat "$TMP/out")"; fi
if [ -d "$W" ]; then ok "uninstall keeps workspace"; else fail "uninstall keeps workspace"; fi
contains "uninstall keeps docker volume without --purge" "$(cat "$MOCK_STATE/volumes")" "eda-state"

# ---- bootstrap -----------------------------------------------------------------------
fresh b
V=v9.9.9; N=eda-box-$V; R=$TMP/rel; mkdir -p "$R/pkg"
cp -R "$ROOT" "$R/pkg/$N"; rm -rf "$R/pkg/$N/.git"
(cd "$R/pkg" && tar -czf "$R/$N.tar.gz" "$N")
if command -v sha256sum >/dev/null 2>&1; then sum=$(sha256sum "$R/$N.tar.gz" | awk '{print $1}'); else sum=$(shasum -a 256 "$R/$N.tar.gz" | awk '{print $1}'); fi
echo "$sum  $N.tar.gz" >"$R/$N.tar.gz.sha256"
BP=$TMP/boot/eda-box; BW=$TMP/boot/work; BB=$TMP/boot/bin; BC=$TMP/boot/eda.conf
EDA_BOX_VERSION=$V EDA_BOX_BASE_URL=file://$R \
  INSTALL_ARGS="--prefix $BP --workspace $BW --bin-dir $BB --conf $BC --no-setup" \
  sh "$ROOT/bootstrap.sh" >"$TMP/out" 2>&1 </dev/null
if [ -x "$BP/bin/eda" ]; then ok "bootstrap installs a verified release"; else fail "bootstrap installs" "$(tail -4 "$TMP/out")"; fi
echo "deadbeef  $N.tar.gz" >"$R/$N.tar.gz.sha256"
rm -rf "${TMP:?}/boot"
EDA_BOX_VERSION=$V EDA_BOX_BASE_URL=file://$R \
  INSTALL_ARGS="--prefix $BP --workspace $BW --bin-dir $BB --conf $BC --no-setup" \
  sh "$ROOT/bootstrap.sh" >"$TMP/out" 2>&1 </dev/null; rc=$?
if [ "$rc" -ne 0 ] && [ ! -e "$BP" ]; then ok "bootstrap aborts on checksum mismatch"; else fail "bootstrap checksum mismatch"; fi

printf '\n%d passed, %d failed\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]
