# Environment for this repo inside the EDA container. Sourced by eda-run.sh / eda-setup.sh;
# not meant to be run on the host.
#
# Image eda:librelane-cmos5l = ghcr.io/librelane/librelane:3.1.0rc1, the LibreLane version
# tt-gds-action@ttihp27a uses for ihp-sg13cmos5l. LibreLane, Yosys, OpenROAD, Magic, KLayout,
# iverilog and verilator come from the image. cocotb and tt-support-tools' Python deps are in
# a venv on the eda-state volume (see eda-setup.sh). LibreLane fetches its pinned CMOS5L PDK
# with ciel into $PDK_ROOT/ciel on first harden.
if [ ! -d /eda-home ] || ! command -v librelane >/dev/null 2>&1; then
  echo "eda-env.sh: run this inside the container, e.g. ./eda-run.sh <command>" >&2
  return 1 2>/dev/null || exit 1
fi
export PDK_ROOT=/eda-home/pdk
export PDK=ihp-sg13cmos5l
TT_LL_VER=$(librelane --version 2>/dev/null | { read -r _ v _; echo "$v"; })
export TT_VENV=/eda-home/tt/librelane-${TT_LL_VER:-unknown}/venv
export PATH=$TT_VENV/wrap:$PATH
[ -e tt ] || [ -L tt ] || ln -s /eda-home/tt/tt-support-tools tt
