// Cookbook content. Preserves every section of the previous Cookbook page and
// moves troubleshooting, configuration and uninstall in from the README.
// Inline text supports `code`, **bold** and [label](https://url).

export type DocBlock =
  | { kind: 'p'; text: string }
  | { kind: 'note'; text: string; tone?: 'info' | 'warn' }
  | { kind: 'code'; lines: readonly string[]; lang?: 'shell' | 'yaml' | 'text'; title?: string; prompt?: boolean }
  | { kind: 'table'; head: readonly string[]; rows: readonly (readonly string[])[] }
  | { kind: 'list'; items: readonly string[]; ordered?: boolean }
  | { kind: 'h3'; text: string }

export type DocSection = { id: string; title: string; group: string; blocks: readonly DocBlock[] }

export const DOC_SECTIONS: readonly DocSection[] = [
  {
    id: 'enter',
    group: 'Basics',
    title: 'Enter the environment',
    blocks: [
      {
        kind: 'p',
        text: 'Every command runs through `eda`, in the container, at `/work`. That is your current project: run `eda` inside `~/Projects/<project_dir>` and only that directory is mounted.',
      },
      {
        kind: 'code',
        title: 'Shell',
        lines: [
          'eda                       # shell',
          'eda yosys -V              # one command',
          'eda --no-gui librelane config.yaml',
          'eda --doctor              # check Docker, display, project, images, GTKWave, PDKs',
          'eda --setup               # pick images and PDKs again',
        ],
      },
      {
        kind: 'p',
        text: 'Leave the shell with `exit`. The container is removed. The `eda-state` volume, which holds the PDKs, stays.',
      },
      {
        kind: 'p',
        text: 'On every start `eda` checks that the image, the `eda-state` volume and at least one PDK exist. If something is missing it opens the setup dialog. In the dialog, Space toggles the `[*]` mark on an item and Enter continues.',
      },
    ],
  },
  {
    id: 'install',
    group: 'Basics',
    title: 'Install and uninstall',
    blocks: [
      {
        kind: 'code',
        title: 'Install with apt (Debian, Ubuntu)',
        lines: [
          'curl -fsSL https://subhankar-hub.github.io/eda-box/apt/eda-box.gpg | sudo tee /usr/share/keyrings/eda-box.gpg >/dev/null',
          'echo "deb [signed-by=/usr/share/keyrings/eda-box.gpg] https://subhankar-hub.github.io/eda-box/apt stable main" | sudo tee /etc/apt/sources.list.d/eda-box.list',
          'sudo apt update && sudo apt install eda-box',
          'eda --setup           # as your normal user: pulls the image and PDKs',
        ],
      },
      {
        kind: 'p',
        text: 'The package installs only the launcher. Nothing is downloaded during `apt install`, and Docker is recommended but not required to install it. Pull the image and PDKs afterwards with `eda --setup`.',
      },
      {
        kind: 'code',
        title: 'Or install a downloaded .deb',
        lines: [
          '# Download eda-box_X.Y.Z_all.deb from the GitHub Releases page, then:',
          'sudo apt install ./eda-box_X.Y.Z_all.deb',
        ],
      },
      {
        kind: 'table',
        head: ['Install question', 'Meaning'],
        rows: [
          ['Default Docker image', '`eda:librelane` (stable), `eda:librelane-cmos5l` (Tiny Tapeout ihp-sg13cmos5l) or `eda:openlane` (OpenLane 2). Default `eda:librelane`. `eda --setup` lets you install OpenLane, LibreLane or both.'],
          ['PDKs to install by default', '`sky130`, `ihp-sg13`, `gf180mcu`. Space marks a PDK, Enter continues. Mark all three to get all of them. Default `sky130`.'],
        ],
      },
      {
        kind: 'p',
        text: 'The answers are stored in `/etc/eda-box.conf`. Non-interactive installs use the defaults. Change them later with `sudo dpkg-reconfigure eda-box`. `eda --setup` pre-selects the PDKs you chose, and `eda --setup --yes` installs them on a volume that has none yet.',
      },
      {
        kind: 'code',
        title: 'Non-interactive install with all three PDKs',
        lines: [
          'echo "eda-box eda-box/pdks multiselect sky130, ihp-sg13, gf180mcu" | sudo debconf-set-selections',
          'sudo DEBIAN_FRONTEND=noninteractive apt install eda-box',
          'eda --setup --yes    # as your normal user',
        ],
      },
      {
        kind: 'table',
        head: ['Command', 'Effect'],
        rows: [
          ['`sudo apt remove eda-box`', 'Removes the program. Keeps the config, Docker data and your projects.'],
          ['`sudo apt purge eda-box`', 'Also deletes `/etc/eda-box.conf`, the `eda-state` volume, the `eda:*` images and the `eda` container. Needs a reachable Docker daemon; otherwise it prints the commands to run yourself.'],
        ],
      },
      {
        kind: 'p',
        text: 'Your projects are never deleted.',
      },
      {
        kind: 'code',
        title: 'Install from a clone',
        lines: [
          'git clone https://github.com/Subhankar-hub/eda-box && cd eda-box',
          './install.sh          # asks for your sudo password once; installs under /opt',
          'eda                   # first run opens a dialog: pick the image and the PDKs',
        ],
      },
      {
        kind: 'table',
        head: ['Piece', 'Where'],
        rows: [
          ['Project files', '`/opt/eda-box`'],
          ['Your designs (the current project is mounted at `/work`)', '`~/Projects/<project_dir>`'],
          ['Config', '`/etc/eda-box.conf`'],
          ['Command', '`/usr/local/bin/eda`'],
          ['PDKs, caches, shell state', 'Docker volume `eda-state`'],
          ['Tools', 'Docker image `eda:librelane` (`ghcr.io/librelane/librelane` plus GTKWave)'],
        ],
      },
      {
        kind: 'p',
        text: 'The tool is installed under `/opt`. Keep each design in `~/Projects/<project_dir>`, `cd` into it and run `eda`. That project is mounted at `/work`. Running `eda` from a subdirectory such as `~/Projects/foo/rtl` mounts `~/Projects/foo` and starts in `/work/rtl`. One `eda` container runs at a time: exit the first shell (or run `docker stop eda`) before using another project.',
      },
      {
        kind: 'code',
        lines: ['mkdir -p ~/Projects/myproject && cd ~/Projects/myproject', 'eda                      # shell at /work = ~/Projects/myproject', 'eda --print-workspace    # the host path that is mounted'],
      },
      { kind: 'h3', text: 'Uninstall' },
      {
        kind: 'code',
        title: 'Uninstall',
        lines: [
          '/opt/eda-box/uninstall.sh          # asks before deleting the volume and images',
          '/opt/eda-box/uninstall.sh --purge  # deletes the volume and images without asking',
        ],
      },
      { kind: 'p', text: 'Your projects are never deleted.' },
    ],
  },
  {
    id: 'config',
    group: 'Basics',
    title: 'Configuration',
    blocks: [
      { kind: 'p', text: 'Environment variables override `/etc/eda-box.conf`, which overrides the defaults.' },
      {
        kind: 'table',
        head: ['Variable', 'Default'],
        rows: [
          ['`EDA_PROJECTS_DIR`', '`$HOME/Projects` (each project is a subdirectory)'],
          ['`EDA_WORKSPACE`', 'empty. If set, this one directory is mounted at `/work` instead of the current project'],
          ['`EDA_VOL`', '`eda-state`'],
          ['`EDA_IMAGE`', '`eda:librelane`'],
          ['`EDA_NAME`', '`eda` (container name; a running container is reused)'],
          ['`EDA_LIBRELANE_TAG`', '`3.1.1`'],
          ['`EDA_OPENLANE_TAG`', '`2.3.10`'],
          ['`EDA_REGISTRY`', '`ghcr.io/subhankar-hub/eda-box` (empty = upstream images, no GTKWave)'],
        ],
      },
      {
        kind: 'code',
        title: 'Examples',
        lines: [
          'EDA_LIBRELANE_TAG=3.1.0 eda --setup        # another stable LibreLane tag',
          'EDA_OPENLANE_TAG=2.3.10 eda --setup        # another OpenLane 2 tag',
          'EDA_IMAGE=eda:librelane-cmos5l eda ...     # pick an image for one run',
        ],
      },
    ],
  },
  {
    id: 'tools',
    group: 'Tools',
    title: 'Tool overview',
    blocks: [
      {
        kind: 'table',
        head: ['Command', 'Role'],
        rows: [
          ['`librelane`', 'RTL-to-GDS flow'],
          ['`ciel`', 'PDK download and selection'],
          ['`yosys`', 'Synthesis'],
          ['`openroad`, `sta`', 'Floorplan, placement, clock tree, routing, timing'],
          ['`magic`, `netgen`', 'Layout, DRC, extraction, LVS'],
          ['`klayout`', 'GDS viewer and DRC'],
          ['`iverilog`, `vvp`, `verilator`', 'Simulation and lint'],
          ['`gtkwave`', 'Waveform viewer for VCD and FST files'],
        ],
      },
      {
        kind: 'p',
        text: 'The exact set and versions come from the upstream `ghcr.io/librelane/librelane` image, plus GTKWave 3.3.x added by the eda-box image build. Check with `eda yosys -V` and `eda librelane --version`.',
      },
    ],
  },
  {
    id: 'librelane',
    group: 'Tools',
    title: 'LibreLane',
    blocks: [
      {
        kind: 'code',
        lines: [
          'eda librelane --help',
          'eda librelane --pdk sky130A config.yaml',
          'eda librelane --pdk ihp-sg13g2 config.yaml',
          'eda librelane --pdk gf180mcuD config.yaml',
        ],
      },
      {
        kind: 'p',
        text: '`PDK_ROOT` is already `/eda-home/pdk` in the container. A finished run writes `runs/<tag>/final/` under the design directory. Run `eda librelane --help` for every option.',
      },
      { kind: 'p', text: 'A minimal `config.yaml` (see `examples/counter`):' },
      {
        kind: 'code',
        lang: 'yaml',
        title: 'config.yaml',
        prompt: false,
        lines: ['DESIGN_NAME: counter', 'VERILOG_FILES: dir::src/counter.v', 'CLOCK_PORT: clk', 'CLOCK_PERIOD: 10'],
      },
      {
        kind: 'note',
        tone: 'warn',
        text: 'Do not pass `--dockerized`. You are already inside the LibreLane image.',
      },
    ],
  },
  {
    id: 'yosys',
    group: 'Tools',
    title: 'Yosys',
    blocks: [
      {
        kind: 'code',
        lines: [
          "eda yosys -p 'read_verilog -sv src/counter.v; synth -top counter; stat'",
          'eda yosys -s synth.ys',
        ],
      },
    ],
  },
  {
    id: 'simulation',
    group: 'Tools',
    title: 'RTL simulation',
    blocks: [
      {
        kind: 'code',
        lines: [
          'eda iverilog -g2012 -o /tmp/counter.vvp tb/counter_tb.v src/counter.v',
          'eda vvp /tmp/counter.vvp',
          'eda verilator --lint-only -Wall --top-module counter src/counter.v',
        ],
      },
      {
        kind: 'p',
        text: '`iverilog` compiles the testbench and design, and `vvp` runs the result. `verilator --lint-only` checks the RTL without a testbench.',
      },
      { kind: 'code', title: 'View the waveform', lines: ['eda gtkwave counter.vcd'] },
      {
        kind: 'p',
        text: 'A testbench that calls `$dumpfile("counter.vcd")` writes the waveform to the directory where `vvp` runs. GTKWave opens on your desktop and reads VCD and FST files. If `eda --doctor` prints `gtkwave: ... missing`, the image came from upstream; run `eda --setup --image eda:librelane` again or check `EDA_REGISTRY`.',
      },
    ],
  },
  {
    id: 'pdks',
    group: 'PDKs',
    title: 'PDKs and images',
    blocks: [
      {
        kind: 'code',
        title: 'Install PDK families',
        lines: [
          'eda --setup --pdk sky130',
          'eda --setup --pdk ihp-sg13',
          'eda --setup --pdk gf180mcu',
          'eda ls /eda-home/pdk/ciel          # installed families',
          'eda ciel ls --pdk-family sky130 --pdk-root /eda-home/pdk',
        ],
      },
      {
        kind: 'table',
        head: ['Family', 'Installs', 'Version'],
        rows: [
          ['`sky130`', 'sky130A, sky130B', 'pinned `8afc8346…`'],
          ['`ihp-sg13`', 'ihp-sg13g2 and ihp-sg13cmos5l', 'pinned `e73adb40…`'],
          ['`gf180mcu`', 'GF180MCU', 'newest `ciel` release'],
        ],
      },
      {
        kind: 'p',
        text: 'PDKs are fetched with `ciel` into `/eda-home/pdk` inside the `eda-state` volume (`PDK_ROOT`).',
      },
      { kind: 'h3', text: 'Container images' },
      {
        kind: 'table',
        head: ['Tag', 'Source', 'Use'],
        rows: [
          ['`eda:librelane`', '`ghcr.io/subhankar-hub/eda-box:librelane-3.1.1`', 'default, stable'],
          ['`eda:librelane-cmos5l`', '`ghcr.io/subhankar-hub/eda-box:librelane-3.1.0rc1`', 'Tiny Tapeout `ihp-sg13cmos5l` flow'],
          ['`eda:openlane`', '`ghcr.io/subhankar-hub/eda-box:openlane-2.3.10`', 'OpenLane 2'],
        ],
      },
      {
        kind: 'p',
        text: 'These are the upstream LibreLane and OpenLane 2 images plus GTKWave, built from `docker/Dockerfile` for amd64 and arm64. If a tag has no eda-box image, setup pulls the upstream one and warns that `gtkwave` is missing.',
      },
      {
        kind: 'code',
        title: 'Non-interactive setup',
        lines: [
          'eda --setup --yes                  # default image + Sky130',
          'eda --setup --image eda:librelane-cmos5l --pdk ihp-sg13 --pdk gf180mcu',
        ],
      },
    ],
  },
  {
    id: 'gui',
    group: 'GUI',
    title: 'GUI tools',
    blocks: [
      { kind: 'code', lines: ['eda klayout design.gds', 'eda magic', 'eda openroad -gui', 'eda gtkwave counter.vcd'] },
      {
        kind: 'p',
        text: 'They open on your desktop. If not, run `eda --doctor`; it names the missing piece (X server, XQuartz, WSLg). Use `eda --no-gui` to skip the display setup.',
      },
      { kind: 'h3', text: 'GUI troubleshooting' },
      {
        kind: 'list',
        items: [
          '**Linux:** check `echo $DISPLAY`. Under Wayland, XWayland must be running.',
          '**macOS:** start XQuartz, enable network clients, then run `xhost +localhost`.',
          '**WSL2:** `ls /mnt/wslg/.X11-unix` must exist. Run `wsl --update` from Windows.',
        ],
      },
    ],
  },
  {
    id: 'troubleshooting',
    group: 'Help',
    title: 'Troubleshooting',
    blocks: [
      { kind: 'p', text: 'Start with `eda --doctor`.' },
      {
        kind: 'list',
        items: [
          '**Cannot talk to the Docker daemon:** start Docker, or `sudo usermod -aG docker $USER` and log in again.',
          '**macOS: Docker cannot mount your project:** Docker Desktop › Settings › Resources › File sharing › add the parent folder of your projects, then Apply & restart.',
          '**A PDK failed to install:** run `eda --setup --pdk NAME` again. Network access to GitHub is required.',
          '**`gtkwave: ... missing` in `eda --doctor`:** the image came from upstream. Run `eda --setup --image eda:librelane` again, and check that `EDA_REGISTRY` is not empty.',
          '**GTKWave does not open:** it needs a display like the other GUI tools. See GUI troubleshooting. `gtkwave --version` also fails without a display.',
          '**Apple Silicon is slow:** the amd64 image runs under emulation when no arm64 image exists.',
        ],
      },
    ],
  },
  {
    id: 'examples',
    group: 'Help',
    title: 'Example projects',
    blocks: [
      {
        kind: 'code',
        lines: ['eda --examples', 'eda --copy-example counter', 'eda --copy-example tt-ihp-template'],
      },
      { kind: 'h3', text: 'counter: a Verilog counter on Sky130' },
      {
        kind: 'code',
        lines: [
          'eda --copy-example counter',
          'cd ~/Projects/counter',
          'eda iverilog -g2012 -o /tmp/c.vvp tb/counter_tb.v src/counter.v    # compile the testbench',
          'eda vvp /tmp/c.vvp                                                 # simulate, writes counter.vcd',
          'eda gtkwave counter.vcd                                            # view the waveform',
          'eda yosys -s synth.ys                                              # synthesize only',
          'eda librelane --pdk sky130A config.yaml                            # RTL to GDS',
          'eda klayout runs/*/final/gds/counter.gds                           # view the result',
        ],
      },
      { kind: 'p', text: 'Needs the `sky130` PDK (`eda --setup`).' },
      { kind: 'h3', text: 'tt-ihp-template: Tiny Tapeout on IHP' },
      {
        kind: 'p',
        text: 'Copy it into `~/Projects`, then run its commands through `./eda-run.sh`. It needs the `eda:librelane-cmos5l` image and the `ihp-sg13` PDK.',
      },
      {
        kind: 'code',
        lines: [
          'eda --copy-example tt-ihp-template',
          'cd ~/Projects/tt-ihp-template',
          './eda-run.sh ./eda-setup.sh                          # one-time Python env',
          './eda-run.sh python3 test/run.py                     # RTL simulation',
          "./eda-run.sh sh -c 'GATES=yes python3 test/run.py'   # gate-level simulation",
          './eda-run.sh ./harden.sh                             # RTL to GDS with the TT flow',
        ],
      },
    ],
  },
]
