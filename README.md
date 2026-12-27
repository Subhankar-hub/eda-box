# EDA INSTALLER (Open-Source Toolchain)

Run LibreLane (RTL to GDS), Yosys, OpenROAD, Magic, KLayout and the open PDKs in Docker with one
command. KLayout, Magic and OpenROAD windows open on your desktop. Nothing is installed
on the host except a launcher called `eda`.

```
git clone https://github.com/OWNER/eda-installer && cd eda-installer
./install.sh          # asks for your sudo password once; installs under /opt
eda                   # first run opens a dialog: pick the image and the PDKs
```

Prefer a single line? See [One-line install](#one-line-install).

## What you get

| Piece | Where |
| --- | --- |
| Project files | `/opt/eda-installer` |
| Workspace (mounted at `/work`, owned by you) | `/opt/eda-work` |
| Config | `/etc/eda-installer.conf` |
| Command | `/usr/local/bin/eda` |
| PDKs, caches, shell state | Docker volume `eda-state` |
| Tools | Docker image `eda:librelane` (from `ghcr.io/librelane/librelane`) |

Nothing is written to your home directory. Put your designs in `/opt/eda-work`.

## Requirements

| Platform | Needs | GUI |
| --- | --- | --- |
| Linux (X11, or Wayland through XWayland) | Docker Engine, `sudo` | works out of the box |
| WSL2 (Windows 11 or recent Windows 10) | Docker Desktop with WSL integration, or Docker Engine inside WSL | WSLg, built in |
| macOS | Docker Desktop | [XQuartz](https://www.xquartz.org): `brew install --cask xquartz`, log out and in, then enable *Allow connections from network clients* |

macOS also needs Docker Desktop to share `/opt`: Settings > Resources > File sharing > add `/opt`,
then Apply & restart. Apple Silicon runs the amd64 image under emulation if no arm64 image
exists, which is slow. Native Windows (outside WSL2) is not supported.

## Using it

```
eda                              shell at /work
eda librelane config.yaml        run one command
eda klayout design.gds           GUI tools open on your desktop
eda --no-gui yosys -V            skip the display setup
eda --doctor                     check Docker, display, workspace, images, PDKs
eda --setup                      re-open the image/PDK dialog
eda --setup --yes                no prompts: default image + Sky130
eda --setup --image eda:librelane-cmos5l --pdk ihp-sg13 --pdk gf180mcu
eda --examples                   list examples
eda --copy-example counter       copy an example into the workspace
```

On every start `eda` checks that the image, the `eda-state` volume and at least one PDK exist.
If something is missing it opens the setup dialog. In the dialog, Enter on an item toggles its
`[*]` mark and nothing happens until you pick `>>> OK, continue`.

### Images

| Tag | Source | Use |
| --- | --- | --- |
| `eda:librelane` | `ghcr.io/librelane/librelane:3.1.1` | default, stable |
| `eda:librelane-cmos5l` | `ghcr.io/librelane/librelane:3.1.0rc1` | Tiny Tapeout `ihp-sg13cmos5l` flow |

Choose another stable tag with `EDA_LIBRELANE_TAG=3.1.0 eda --setup`. Select an image per run with
`EDA_IMAGE=eda:librelane-cmos5l eda ...`.

### PDKs

| Name | Installs | Version |
| --- | --- | --- |
| `sky130` | sky130A, sky130B | pinned `8afc8346…` |
| `ihp-sg13` | ihp-sg13g2 and ihp-sg13cmos5l | pinned `e73adb40…` |
| `gf180mcu` | GF180MCU | newest `ciel` release |

PDKs are fetched with `ciel` into `/eda-home/pdk` inside the volume (`PDK_ROOT`).

### Configuration

Environment variables override `/etc/eda-installer.conf`, which overrides the defaults.

| Variable | Default |
| --- | --- |
| `EDA_WORKSPACE` | `/opt/eda-work` |
| `EDA_VOL` | `eda-state` |
| `EDA_IMAGE` | `eda:librelane` |
| `EDA_NAME` | `eda` (container name; a running container is reused) |
| `EDA_LIBRELANE_TAG` | `3.1.1` |

## One-line install

```
curl -fsSL https://github.com/OWNER/eda-installer/releases/download/v0.1.0/bootstrap.sh | sh
```

It downloads one pinned release tarball, verifies its SHA-256, and runs `install.sh`. To inspect
first, download `bootstrap.sh`, read it, then run `sh bootstrap.sh`. Pass installer options with
`INSTALL_ARGS="--workspace /opt/mywork"`.

## Uninstall

```
/opt/eda-installer/uninstall.sh          # asks before deleting the volume and images
/opt/eda-installer/uninstall.sh --purge  # deletes the volume and images without asking
```

Your workspace is never deleted.

## Troubleshooting

Start with `eda --doctor`.

- **Cannot talk to the Docker daemon:** start Docker, or `sudo usermod -aG docker $USER` and log in again.
- **No GUI on Linux:** check `echo $DISPLAY`. Under Wayland, XWayland must be running.
- **No GUI on macOS:** start XQuartz, enable network clients, then run `xhost +localhost`.
- **No GUI on WSL:** `ls /mnt/wslg/.X11-unix` must exist. Run `wsl --update` from Windows.
- **macOS: Docker cannot mount `/opt`:** add it under File sharing, as above.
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
