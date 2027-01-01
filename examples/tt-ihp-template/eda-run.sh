#!/bin/sh
# Run a command for this repo in the EDA container (LibreLane 3.1.0rc1 image, which the
# ttihp27a / CMOS5L flow requires). Works from the host or from inside the container.
# On the host it starts a one-shot container named eda-cmos5l, or execs into it if running.
#
# First copy this example into your projects:  eda --copy-example tt-ihp-template
# (creates ~/Projects/tt-ihp-template). This script works from any directory inside it.
# Needs the eda:librelane-cmos5l image and the ihp-sg13 PDK (eda --setup).
#
#   ./eda-run.sh ./eda-setup.sh                          one-time Python env (cocotb, tt tools)
#   ./eda-run.sh python3 test/run.py                     RTL simulation
#   ./eda-run.sh sh -c 'GATES=yes python3 test/run.py'   gate-level simulation
#   ./eda-run.sh ./harden.sh                             RTL -> GDS with the TT flow
#   ./eda-run.sh                                         interactive shell (zsh)
[ "$#" -eq 0 ] && set -- zsh
here=$(cd "$(dirname "$0")" && pwd -P)

# Already inside the container: just set up the env and run.
if [ -d /eda-home ] && command -v librelane >/dev/null 2>&1; then
  cd "$here" && . ./eda-env.sh && exec "$@"
fi

if ! command -v eda >/dev/null 2>&1; then
  echo "eda-run.sh: the 'eda' command is not installed. See the project README." >&2
  exit 1
fi
cd "$here"
ws=$(eda --print-workspace) || {
  echo "eda-run.sh: this directory is not inside a project under ~/Projects." >&2
  echo "            Copy it there first: eda --copy-example tt-ihp-template" >&2
  exit 1
}
case $here in
  "$ws"|"$ws"/*) rel=${here#"$ws"} ;;
  *)
    echo "eda-run.sh: this directory is not inside the mounted project ($ws)." >&2
    echo "            Copy it there first: eda --copy-example tt-ihp-template" >&2
    exit 1
    ;;
esac
export EDA_IMAGE=${EDA_IMAGE:-eda:librelane-cmos5l}
export EDA_NAME=${EDA_NAME:-eda-cmos5l}
exec eda sh -c "cd /work$rel && . ./eda-env.sh && exec \"\$@\"" sh "$@"
