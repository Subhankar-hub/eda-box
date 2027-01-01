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
out=$(env -u EDA_WORKSPACE -u EDA_PROJECTS_DIR HOME=/home/u EDA_CONF_FILE=$TMP/none sh -c ". $ROOT/lib/config.sh; echo \"[\$EDA_WORKSPACE] \$EDA_PROJECTS_DIR\"")
if [ "$out" = "[] /home/u/Projects" ]; then ok "config: no fixed workspace, projects dir is \$HOME/Projects"; else fail "config default" "$out"; fi
out=$(env -u EDA_WORKSPACE EDA_PROJECTS_DIR=/srv/p EDA_CONF_FILE=$TMP/none sh -c ". $ROOT/lib/config.sh; echo \$EDA_PROJECTS_DIR")
if [ "$out" = /srv/p ]; then ok "config: EDA_PROJECTS_DIR override"; else fail "config projects override" "$out"; fi

# ---- guard ------------------------------------------------------------------
fresh g
out=$(EDA_WORKSPACE=/ "$ROOT/bin/eda" --doctor 2>&1)
contains "guard refuses /" "$out" "refusing to mount"
out=$(EDA_WORKSPACE=$TMP/nope "$ROOT/bin/eda" --doctor 2>&1)
contains "guard missing workspace" "$out" "does not exist"
out=$(EDA_WORKSPACE=relative/dir "$ROOT/bin/eda" --doctor 2>&1)
contains "guard relative path" "$out" "absolute path"

# ---- project mode: the project under $EDA_PROJECTS_DIR is mounted at /work -----------------
fresh p
PH=$TMP/phome; mkdir -p "$PH/Projects/foo/rtl" "$PH/Projects/with space" "$PH/elsewhere"
PR=$(cd "$PH/Projects" && pwd -P)
printf 'eda:librelane\n' >"$MOCK_STATE/images"; echo eda-state >"$MOCK_STATE/volumes"; echo sky130 >"$MOCK_STATE/pdks"
proj() { # proj DIR [eda args...]: run eda in DIR in project mode
  d=$1; shift
  (cd "$d" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" "$ROOT/bin/eda" "$@" </dev/null 2>&1)
}
out=$(proj "$PH/Projects/foo" --print-workspace)
if [ "$out" = "$PR/foo" ]; then ok "project: --print-workspace prints the project dir"; else fail "project root" "$out"; fi
out=$(proj "$PH/Projects/foo/rtl" --print-workspace)
if [ "$out" = "$PR/foo" ]; then ok "project: subdirectory resolves to its project"; else fail "project subdir" "$out"; fi
out=$(proj "$PH/Projects/with space" --print-workspace)
if [ "$out" = "$PR/with space" ]; then ok "project: path with a space"; else fail "project space" "$out"; fi
out=$(cd "$PH/Projects/foo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" EDA_DRY_RUN=1 "$ROOT/bin/eda" --no-gui librelane --version </dev/null 2>&1)
contains "project: dry run mounts the project at /work" "$out" "-v $PR/foo:/work -w /work "
out=$(cd "$PH/Projects/foo/rtl" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" EDA_DRY_RUN=1 "$ROOT/bin/eda" --no-gui </dev/null 2>&1)
contains "project: subdirectory starts in /work/rtl" "$out" "-v $PR/foo:/work -w /work/rtl "
out=$(proj "$PH/elsewhere" --print-workspace); rc=$?
if [ "$rc" -ne 0 ]; then contains "project: outside Projects is refused" "$out" "inside a project directory"; else fail "project outside refused" "rc=0"; fi
out=$(proj "$PH/Projects" --print-workspace); rc=$?
if [ "$rc" -ne 0 ]; then ok "project: Projects itself is refused"; else fail "project root dir refused" "$out"; fi
out=$(cd "$PH/Projects/foo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/none" "$ROOT/bin/eda" --print-workspace 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then contains "project: missing Projects dir explains" "$out" "does not exist"; else fail "project missing dir" "$out"; fi
out=$(cd "$PH/Projects/foo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR=rel "$ROOT/bin/eda" --print-workspace 2>&1)
contains "project: relative EDA_PROJECTS_DIR refused" "$out" "absolute path"
out=$(cd "$PH/elsewhere" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" "$ROOT/bin/eda" --doctor 2>&1); rc=$?
contains "project: doctor outside a project says none" "$out" "project:   none here"
if [ "$rc" -eq 0 ]; then ok "project: doctor outside a project is not a failure"; else fail "doctor outside project rc" "$out"; fi
out=$(cd "$PH/Projects/foo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" "$ROOT/bin/eda" --doctor 2>&1)
contains "project: doctor reports the project" "$out" "project:   $PR/foo (ok)"
# an explicit EDA_WORKSPACE still mounts that fixed directory
out=$(cd "$PH/elsewhere" && EDA_WORKSPACE="$PH/elsewhere" EDA_PROJECTS_DIR="$PH/Projects" "$ROOT/bin/eda" --print-workspace 2>&1)
if [ "$out" = "$PH/elsewhere" ]; then ok "project: EDA_WORKSPACE override mounts a fixed dir"; else fail "workspace override" "$out"; fi
# a running container for another project is not reused
out=$(cd "$PH/Projects/foo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" MOCK_RUNNING_MOUNT="$PR/other" "$ROOT/bin/eda" true </dev/null 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then contains "project: running container for another project is refused" "$out" "already running for $PR/other"; else fail "mismatch refused" "rc=0"; fi
: >"$MOCK_STATE/log"
out=$(cd "$PH/Projects/foo/rtl" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/Projects" MOCK_RUNNING_MOUNT="$PR/foo" "$ROOT/bin/eda" true </dev/null 2>&1); rc=$?
if [ "$rc" -eq 0 ]; then ok "project: running container for the same project is reused"; else fail "same project reused" "$out"; fi
contains "project: exec starts in the matching subdirectory" "$(cat "$MOCK_STATE/log")" "-w /work/rtl eda true"
# --copy-example creates ~/Projects/<name>
out=$(cd "$PH/elsewhere" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$PH/newparent" "$ROOT/bin/eda" --copy-example counter 2>&1)
if [ -f "$PH/newparent/counter/config.yaml" ]; then ok "project: copy-example creates the projects dir and the project"; else fail "copy-example project mode" "$out"; fi
contains "project: copy-example says what to do next" "$out" "cd $PH/newparent/counter && eda"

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
(cd "$ROOT" && ./install.sh --prefix "$P" --bin-dir "$B" --conf "$C" --no-setup) >"$TMP/out" 2>&1
if [ -x "$P/bin/eda" ]; then ok "install copies launcher"; else fail "install copies launcher" "$(tail -3 "$TMP/out")"; fi
if [ -L "$B/eda" ]; then ok "install links eda"; else fail "install links eda"; fi
if [ ! -e "$W" ]; then ok "install creates no workspace directory"; else fail "install creates no workspace"; fi
lacks "install conf has no fixed workspace" "$(cat "$C" 2>/dev/null)" "EDA_WORKSPACE"
contains "install writes conf" "$(cat "$C" 2>/dev/null)" "EDA_VOL=eda-state"
mkdir -p "$TMP/inst/home/Projects/demo"
out=$(cd "$TMP/inst/home/Projects/demo" && env -u EDA_WORKSPACE EDA_PROJECTS_DIR="$TMP/inst/home/Projects" EDA_CONF_FILE="$C" "$B/eda" --print-workspace)
if [ "$out" = "$(cd "$TMP/inst/home/Projects/demo" && pwd -P)" ]; then ok "installed eda reads its conf through the symlink"; else fail "installed eda conf" "$out"; fi
out=$("$ROOT/install.sh" --workspace "$W" --no-setup 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then contains "install no longer has --workspace" "$out" "unknown option"; else fail "install --workspace removed" "exit code was 0"; fi
out=$(HOME=$TMP/home "$ROOT/install.sh" --prefix "$TMP/home/eda" --no-setup 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then contains "install refuses \$HOME" "$out" "refusing to install under"; else fail "install refuses \$HOME" "exit code was 0"; fi
out=$(cd "$ROOT" && ./install.sh --prefix relative --no-setup 2>&1); rc=$?
if [ "$rc" -ne 0 ]; then ok "install rejects relative paths"; else fail "install rejects relative paths"; fi
echo eda-state >"$MOCK_STATE/volumes"
mkdir -p "$W"; printf 'EDA_WORKSPACE=%s\n' "$W" >>"$C"   # a legacy conf that still names a workspace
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
BP=$TMP/boot/eda-box; BB=$TMP/boot/bin; BC=$TMP/boot/eda.conf
EDA_BOX_VERSION=$V EDA_BOX_BASE_URL=file://$R \
  INSTALL_ARGS="--prefix $BP --bin-dir $BB --conf $BC --no-setup" \
  sh "$ROOT/bootstrap.sh" >"$TMP/out" 2>&1 </dev/null
if [ -x "$BP/bin/eda" ]; then ok "bootstrap installs a verified release"; else fail "bootstrap installs" "$(tail -4 "$TMP/out")"; fi
echo "deadbeef  $N.tar.gz" >"$R/$N.tar.gz.sha256"
rm -rf "${TMP:?}/boot"
EDA_BOX_VERSION=$V EDA_BOX_BASE_URL=file://$R \
  INSTALL_ARGS="--prefix $BP --bin-dir $BB --conf $BC --no-setup" \
  sh "$ROOT/bootstrap.sh" >"$TMP/out" 2>&1 </dev/null; rc=$?
if [ "$rc" -ne 0 ] && [ ! -e "$BP" ]; then ok "bootstrap aborts on checksum mismatch"; else fail "bootstrap checksum mismatch"; fi

printf '\n%d passed, %d failed\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]
