# EDA BOX - One Stop For Open-Source Chip Design Toolchain

Run LibreLane or OpenLane 2 (RTL to GDS), Yosys, OpenROAD, Magic, KLayout and the open PDKs in Docker with one
command. KLayout, Magic and OpenROAD windows open on your desktop. Nothing is installed
on the host except a launcher called `eda`.

```
git clone https://github.com/Subhankar-hub/eda-box && cd eda-box
./install.sh          # asks for your sudo password once; installs under /opt
eda                   # first run opens a dialog: pick the image and the PDKs
```

Prefer a single line? See [One-line install](#one-line-install).

## Install with apt (Debian, Ubuntu)

```
curl -fsSL https://subhankar-hub.github.io/eda-box/apt/eda-box.gpg | sudo tee /usr/share/keyrings/eda-box.gpg >/dev/null
echo "deb [signed-by=/usr/share/keyrings/eda-box.gpg] https://subhankar-hub.github.io/eda-box/apt stable main" | sudo tee /etc/apt/sources.list.d/eda-box.list
sudo apt update && sudo apt install eda-box
eda --setup           # as your normal user: pulls the image and PDKs
```

Or install a downloaded `.deb` from the Releases page: `sudo apt install ./eda-box_X.Y.Z_all.deb`.

The install asks two questions (default image, default PDKs). Non-interactive
installs use the defaults. Change the answers later with `sudo dpkg-reconfigure eda-box`; they are
stored in `/etc/eda-box.conf`. Docker is recommended, not required, and nothing is downloaded
during `apt install`.

| Command | Effect |
| --- | --- |
| `sudo apt remove eda-box` | removes the program; keeps the config, Docker data and your projects |
| `sudo apt purge eda-box` | also removes `/etc/eda-box.conf`, the `eda-state` volume, the `eda:*` images and the `eda` container |

Your projects in `~/Projects` are never deleted. Purge needs a reachable Docker
daemon to clear Docker data; otherwise it prints the commands to run yourself.

Build the package locally: `packaging/build-deb.sh`, then
`docker run --rm -v "$PWD/..:/pkg:ro" -v "$PWD/packaging:/t:ro" debian:stable-slim sh /t/test-deb.sh /pkg/eda-box_*_all.deb`.

## What you get

| Piece | Where |
| --- | --- |
| Project files | `/opt/eda-box` |
| Your designs (the current project is mounted at `/work`) | `~/Projects/<project_dir>` |
| Config | `/etc/eda-box.conf` |
| Command | `/usr/local/bin/eda` |
| PDKs, caches, shell state | Docker volume `eda-state` |
| Tools | Docker image `eda:librelane` (`ghcr.io/librelane/librelane` plus GTKWave) |

The tool itself is installed under `/opt`. Keep each design in `~/Projects/<project_dir>`, `cd`
into it and run `eda`. That project is mounted at `/work`, and the rest of your home directory is
not visible in the container. Running `eda` from a subdirectory such as `~/Projects/foo/rtl`
mounts `~/Projects/foo` and starts the shell in `/work/rtl`.

```
mkdir -p ~/Projects/myproject && cd ~/Projects/myproject
eda                    # shell at /work = ~/Projects/myproject
eda --print-workspace  # the host path that is mounted
```

One `eda` container runs at a time. Starting `eda` in a second project while the first shell is
still open stops with a message; exit the first shell, or run `docker stop eda`. To use a
different parent folder, set `EDA_PROJECTS_DIR`. To mount one fixed directory whatever the current
directory is, set `EDA_WORKSPACE`.

## Requirements

| Platform | Needs | GUI |
| --- | --- | --- |
| Linux (X11, or Wayland through XWayland) | Docker Engine, `sudo` | works out of the box |
| WSL2 (Windows 11 or recent Windows 10) | Docker Desktop with WSL integration, or Docker Engine inside WSL | WSLg, built in |
| macOS | Docker Desktop | [XQuartz](https://www.xquartz.org): `brew install --cask xquartz`, log out and in, then enable *Allow connections from network clients* |

macOS: Docker Desktop shares `/Users` by default, so `~/Projects` works as is. If you move the
projects folder elsewhere, add it under Settings > Resources > File sharing. Apple Silicon runs the amd64 image under emulation if no arm64 image
exists, which is slow. Native Windows (outside WSL2) is not supported.

## Using it

```
eda                              shell at /work (run it inside ~/Projects/<project_dir>)
eda librelane config.yaml        run one command
eda klayout design.gds           GUI tools open on your desktop
eda gtkwave counter.vcd          view a simulation waveform (VCD or FST)
eda --no-gui yosys -V            skip the display setup
eda --doctor                     check Docker, display, project, images, GTKWave, PDKs
eda --setup                      re-open the image/PDK dialog
eda --setup --yes                no prompts: default image + Sky130
eda --setup --image eda:librelane-cmos5l --pdk ihp-sg13 --pdk gf180mcu
eda --examples                   list examples
eda --copy-example counter       copy an example into ~/Projects
```

On every start `eda` checks that the image, the `eda-state` volume and at least one PDK exist.
If something is missing it opens the setup dialog. In the dialog, Space toggles an item's
`[*]` mark and Enter continues.

### Images

| Tag | Source | Use |
| --- | --- | --- |
| `eda:librelane` | `ghcr.io/librelane/librelane:3.1.1` + GTKWave | default, stable |
| `eda:librelane-cmos5l` | `ghcr.io/librelane/librelane:3.1.0rc1` + GTKWave | Tiny Tapeout `ihp-sg13cmos5l` flow |
| `eda:openlane` | `ghcr.io/efabless/openlane2:2.3.10` + GTKWave | OpenLane 2 |

`eda --setup` first asks which flow to install: OpenLane, LibreLane or both. It then lists the
images of that flow. Without a terminal, use `eda --setup --image eda:openlane --image eda:librelane`.
If only an OpenLane image is installed, `eda` uses it. The OpenLane image has no `ciel`, so its
PDKs come from `volare` (sky130 and gf180mcu only). `ihp-sg13` needs a LibreLane image.

The upstream images have no GTKWave, so `eda --setup` pulls images built from `docker/Dockerfile`
(`ghcr.io/subhankar-hub/eda-box:<flow>-<tag>`, amd64 and arm64, GTKWave 3.3.x). If a tag has no such
image, for example a custom `EDA_OPENLANE_TAG`, setup pulls the upstream image and warns that
`gtkwave` is missing. `eda --doctor` shows a `gtkwave:` line for each installed image. Set
`EDA_REGISTRY=` (empty) to always use the upstream images.

Choose another tag with `EDA_LIBRELANE_TAG=3.1.0` or `EDA_OPENLANE_TAG=2.3.10` and `eda --setup`. Select an image per run with
`EDA_IMAGE=eda:librelane-cmos5l eda ...`.

### PDKs

| Name | Installs | Version |
| --- | --- | --- |
| `sky130` | sky130A, sky130B | pinned `8afc8346…` |
| `ihp-sg13` | ihp-sg13g2 and ihp-sg13cmos5l | pinned `e73adb40…` |
| `gf180mcu` | GF180MCU | newest `ciel` release |

PDKs are fetched with `ciel` into `/eda-home/pdk` inside the volume (`PDK_ROOT`).

### Configuration

Environment variables override `/etc/eda-box.conf`, which overrides the defaults.

| Variable | Default |
| --- | --- |
| `EDA_PROJECTS_DIR` | `$HOME/Projects` (each project is a subdirectory) |
| `EDA_WORKSPACE` | empty. If set, this one directory is mounted at `/work` instead of the current project |
| `EDA_VOL` | `eda-state` |
| `EDA_IMAGE` | `eda:librelane` |
| `EDA_NAME` | `eda` (container name; a running container is reused) |
| `EDA_LIBRELANE_TAG` | `3.1.1` |
| `EDA_REGISTRY` | `ghcr.io/subhankar-hub/eda-box` (empty = upstream images, no GTKWave) |
| `EDA_PDKS` | empty (= `sky130`); PDKs that `eda --setup --yes` installs |

## One-line install

```
curl -fsSL https://github.com/Subhankar-hub/eda-box/releases/download/v1.0.0/bootstrap.sh | sh
```

It downloads one pinned release tarball, verifies its SHA-256, and runs `install.sh`. To inspect
first, download `bootstrap.sh`, read it, then run `sh bootstrap.sh`. Pass installer options with
`INSTALL_ARGS="--prefix /opt/mybox"`.

## Uninstall

```
/opt/eda-box/uninstall.sh          # asks before deleting the volume and images
/opt/eda-box/uninstall.sh --purge  # deletes the volume and images without asking
```

Your projects are never deleted.

## Troubleshooting

Start with `eda --doctor`.

- **Cannot talk to the Docker daemon:** start Docker, or `sudo usermod -aG docker $USER` and log in again.
- **No GUI on Linux:** check `echo $DISPLAY`. Under Wayland, XWayland must be running.
- **No GUI on macOS:** start XQuartz, enable network clients, then run `xhost +localhost`.
- **No GUI on WSL:** `ls /mnt/wslg/.X11-unix` must exist. Run `wsl --update` from Windows.
- **macOS: Docker cannot mount your project:** add its parent folder under File sharing, as above.
- **A PDK failed to install:** run `eda --setup --pdk NAME` again. Network access to GitHub is required.

## Development

```
sh tests/run.sh      # uses a mock docker; no Docker needed
shellcheck bin/eda lib/*.sh install.sh uninstall.sh bootstrap.sh tests/run.sh
```

CI runs the same tests on Linux, macOS and Windows (inside WSL). Only the Linux job pulls the real
image. GitHub's macOS and Windows runners cannot run Linux containers, so those jobs test the
scripts against the mock `docker`.

## License

MIT, see [LICENSE](LICENSE). The images and PDKs it downloads have their own licenses.
