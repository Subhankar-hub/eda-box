#!/bin/sh
# RTL -> GDS with the Tiny Tapeout flow, mirroring tt-gds-action@ttihp27a.
# Run via: ./eda-run.sh ./harden.sh
#   --no-docker: LibreLane runs natively in this container.
#   --no-venv:   LibreLane runs on the image's own Python, not the cocotb/tt venv.
set -e
TT_ARGS="--pdk ihp-sg13cmos5l --no-docker --no-venv"
python3 tt/tt_tool.py --create-user-config $TT_ARGS
python3 tt/tt_tool.py --harden $TT_ARGS
python3 tt/tt_tool.py --print-warnings $TT_ARGS
python3 tt/tt_tool.py --print-stats $TT_ARGS
python3 tt/tt_tool.py --print-cell-category $TT_ARGS
python3 tt/tt_tool.py --create-tt-submission $TT_ARGS
