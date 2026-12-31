import type { IconName } from '../components/ui/icons'

// Problem → how EDA-Box handles it. Each answer maps to real behavior in
// bin/eda, lib/setup.sh or install.sh.
export const PROBLEMS: readonly { problem: string; answer: string }[] = [
  {
    problem: 'Installing many EDA tools, each with its own build steps.',
    answer: 'The tools come prebuilt in the LibreLane container image, with GTKWave added.',
  },
  {
    problem: 'Managing conflicting dependencies on the host.',
    answer: 'Everything runs inside the container, away from host packages.',
  },
  {
    problem: 'Configuring environment variables by hand.',
    answer: '`PDK_ROOT`, `HOME` and the cache directory are set in the container.',
  },
  {
    problem: 'Downloading and tracking PDK versions.',
    answer: 'The setup dialog fetches the PDKs you pick with `ciel`, at pinned versions.',
  },
  {
    problem: 'Getting graphical tools to open a window.',
    answer: '`eda` passes the host display through: X11, WSLg or XQuartz.',
  },
  {
    problem: 'Repeating the same setup on every machine.',
    answer: 'The same commands work everywhere, and PDKs persist in the `eda-state` volume.',
  },
]

export type Feature = { title: string; body: string; icon: IconName }

export const FEATURES: readonly Feature[] = [
  {
    title: 'One-command setup',
    body: 'Run `eda`. On first start it opens a dialog to pull the image and install PDKs.',
    icon: 'terminal',
  },
  {
    title: 'Docker-based isolation',
    body: 'Tool dependencies stay inside the container, not on your host operating system.',
    icon: 'container',
  },
  {
    title: 'Configurable toolchain',
    body: 'Choose the container image and the PDKs you need. Re-run `eda --setup` any time.',
    icon: 'sliders',
  },
  {
    title: 'Persistent PDK storage',
    body: 'PDKs, caches and shell state live in the `eda-state` Docker volume between sessions.',
    icon: 'database',
  },
  {
    title: 'Desktop GUI integration',
    body: 'KLayout, Magic, OpenROAD and GTKWave windows open on your desktop where the platform supports it.',
    icon: 'monitor',
  },
  {
    title: 'Cross-platform workflow',
    body: 'Linux, Windows through WSL2, and macOS, each with its own requirements.',
    icon: 'laptop',
  },
]

export const ROADMAP_NOW: readonly string[] = [
  'One-command install under `/opt` and a first-run setup dialog',
  'Two LibreLane images: `eda:librelane` (3.1.1) and `eda:librelane-cmos5l` (3.1.0rc1)',
  'Sky130, IHP SG13 and GF180MCU PDKs through `ciel`',
  'Host GUI support on Linux, WSL2 and macOS',
  'GTKWave in every image for simulation waveforms',
  '`eda --doctor` diagnostics and bundled examples',
  'One-line installer that verifies the release checksum',
]
