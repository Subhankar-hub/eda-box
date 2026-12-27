"""Make-free cocotb runner for the EDA container (the LibreLane image has no GNU make).

Mirrors test/Makefile and the ttihp27a gl_test action. From the repo root:
    ./eda-run.sh python3 test/run.py                      RTL simulation
    ./eda-run.sh sh -c 'GATES=yes python3 test/run.py'    gate-level simulation

Gate-level: uses test/gate_level_netlist.v, copied from tt_submission/ after
./harden.sh, and the same PDK version LibreLane hardened with (tt_submission/pdk.json).
Exits non-zero if any test fails. Keep PROJECT_SOURCES in sync with test/Makefile.
"""

import json
import os
import shutil
import sys
from pathlib import Path

from cocotb_tools.check_results import get_results
from cocotb_tools.runner import get_runner

PROJECT_SOURCES = ["project.v"]

test_dir = Path(__file__).resolve().parent
root = test_dir.parent
src_dir = root / "src"
gates = os.getenv("GATES", "no") == "yes"
build_dir = test_dir / "sim_build" / ("gl" if gates else "rtl")


def pdk_dir() -> Path:
    """libs.ref parent for the PDK used by the last harden (ciel layout), else $PDK_ROOT/$PDK."""
    pdk_root = Path(os.environ["PDK_ROOT"])
    pdk_json = root / "tt_submission" / "pdk.json"
    if pdk_json.exists():
        info = json.loads(pdk_json.read_text())
        pdk = info["PDK"]
        for family_dir in (pdk_root / "ciel").glob("*/versions/" + info["PDK_VERSION"]):
            if (family_dir / pdk).is_dir():
                return family_dir / pdk
    return pdk_root / os.getenv("PDK", "ihp-sg13cmos5l")


sources = []
defines = {}
if gates:
    netlist = test_dir / "gate_level_netlist.v"
    submitted = sorted((root / "tt_submission").glob("*.v"))
    if submitted:
        shutil.copyfile(submitted[0], netlist)
    if not netlist.exists():
        sys.exit("No gate-level netlist: run ./harden.sh first")
    pdk = pdk_dir()
    prefix = pdk.name.removeprefix("ihp-")
    ref = pdk / "libs.ref"
    print(f"GL sim with {submitted[0] if submitted else netlist} and PDK {pdk}")
    sources.append(ref / f"{prefix}_io/verilog/{prefix}_io.v")
    udp = ref / f"{prefix}_stdcell/verilog/{prefix}_udp.v"
    if udp.exists():
        sources.append(udp)
    sources.append(ref / f"{prefix}_stdcell/verilog/{prefix}_stdcell.v")
    sources.append(netlist)
    defines = {"GL_TEST": "1", "FUNCTIONAL": "1", "SIM": "1"}
else:
    sources += [src_dir / s for s in PROJECT_SOURCES]
sources.append(test_dir / "tb.v")

runner = get_runner(os.getenv("SIM", "icarus"))
runner.build(
    sources=sources,
    hdl_toplevel="tb",
    includes=[src_dir],
    defines=defines,
    build_dir=build_dir,
    always=True,
)
results = runner.test(
    hdl_toplevel="tb",
    test_module="test",
    test_dir=test_dir,
    build_dir=build_dir,
    results_xml=str(test_dir / "results.xml"),
)
_, failed = get_results(results)
sys.exit(1 if failed else 0)
