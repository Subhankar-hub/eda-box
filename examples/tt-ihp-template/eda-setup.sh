#!/bin/sh
# One-time (idempotent) setup of the Tiny Tapeout Python env on the eda-state volume.
# Run inside the container:  ./eda-run.sh ./eda-setup.sh   (add --force to rebuild)
#
# Creates, keyed by the image's LibreLane version:
#   /eda-home/tt/tt-support-tools          git clone (shared)
#   /eda-home/tt/<ver>/venv                venv with --system-site-packages, so LibreLane,
#                                          KLayout and PyYAML come from the image
#   /eda-home/tt/<ver>/venv/wrap/          python/cocotb-config/... wrappers that add the Nix
#                                          runtime libs pip wheels need (libstdc++, zlib, cairo)
set -eu
. "$(dirname "$0")/eda-env.sh" || exit 1

base=/eda-home/tt
venv=$TT_VENV
[ "${1:-}" = "--force" ] && rm -rf "$venv"

mkdir -p "$base"
if [ ! -d "$base/tt-support-tools/.git" ]; then
  git clone -q https://github.com/TinyTapeout/tt-support-tools "$base/tt-support-tools"
fi

if [ ! -x "$venv/bin/pip" ]; then
  python3 -m venv --system-site-packages --without-pip "$venv"
  curl -sSL https://bootstrap.pypa.io/get-pip.py -o "$base/get-pip.py"
  "$venv/bin/python" "$base/get-pip.py" -q
fi

mkdir -p "$venv/wrap"
cat >"$venv/wrap/python" <<EOF
#!/bin/sh
# venv python plus the Nix libs pip wheels need. sitecustomize.py removes LD_LIBRARY_PATH
# from os.environ at startup so child processes (LibreLane tools) never inherit it.
L=
for p in '*-gcc-*-lib' '*-zlib-[0-9]*' '*-expat-[0-9]*' '*-cairo-[0-9]*' '*-libpng-apng-[0-9]*' \\
         '*-pixman-[0-9]*' '*-freetype-[0-9]*' '*-fontconfig-[0-9]*' '*-glib-[0-9]*' \\
         '*-libX11-[0-9]*' '*-libxcb-[0-9]*' '*-libXext-[0-9]*' '*-libXrender-[0-9]*' \\
         '*-libXau-[0-9]*' '*-libXdmcp-[0-9]*' '*-bzip2-[0-9]*' '*-brotli-[0-9]*'; do
  for d in /nix/store/\$p/lib; do
    case \$d in *-dev/lib|*\\**) ;; *) L=\$L:\$d; break ;; esac
  done
done
TT_VENV_LDPATH=\${L#:} LD_LIBRARY_PATH=\${L#:} exec $venv/bin/python "\$@"
EOF
chmod +x "$venv/wrap/python"
ln -sf python "$venv/wrap/python3"

site=$("$venv/bin/python" -c 'import sysconfig; print(sysconfig.get_paths()["purelib"])')
cat >"$site/sitecustomize.py" <<'EOF'
import os
if os.environ.get("TT_VENV_LDPATH") and os.environ.get("LD_LIBRARY_PATH") == os.environ["TT_VENV_LDPATH"]:
    del os.environ["LD_LIBRARY_PATH"]
EOF

# tt-support-tools pins versions for CI's Python 3.11. Keep pure-Python pins, but take the
# image's KLayout, don't override packages the image already has, and let binary packages
# float so wheels exist for this Python.
"$venv/wrap/python" - "$base/tt-support-tools/requirements.txt" "$venv/req.txt" <<'EOF'
import importlib.metadata as md, re, sys
src, dst = sys.argv[1:]

def installed(name):
    try:
        md.distribution(name)
        return True
    except md.PackageNotFoundError:
        return False

floating = {"numpy", "cffi", "pillow", "matplotlib", "contourpy", "kiwisolver", "fonttools",
            "gdstk", "wasmtime", "pyyaml", "cairocffi"}
out = []
for line in open(src):
    m = re.match(r"^([A-Za-z0-9_.-]+)==", line)
    if m and m.group(1).lower() == "klayout":
        continue
    if m and (m.group(1).lower() in floating or installed(m.group(1))):
        line = m.group(1) + "\n"  # unpinned: keep the image's copy if it has one
    out.append(line)
open(dst, "w").write("".join(out))
EOF
"$venv/wrap/python" -m pip install -q -r "$(dirname "$0")/test/requirements.txt" -r "$venv/req.txt"

for b in cocotb-config pytest yowasp-yosys; do
  printf '#!/bin/sh\nexec %s/wrap/python %s/bin/%s "$@"\n' "$venv" "$venv" "$b" >"$venv/wrap/$b"
  chmod +x "$venv/wrap/$b"
done

"$venv/wrap/python" -c 'import cocotb, numpy, gdstk, cairosvg, klayout.db, librelane; print("tt env ok: cocotb", cocotb.__version__, "librelane", librelane.__version__)'
