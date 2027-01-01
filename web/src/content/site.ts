// Project facts used across the site. Source of truth: the repository README,
// bin/eda and lib/config.sh. Keep these in sync when the CLI changes.

export const REPO_URL = 'https://github.com/Subhankar-hub/eda-box'
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const RELEASE_TAG = 'v1.0.0'
export const RELEASE_URL = `${REPO_URL}/releases/tag/${RELEASE_TAG}`
export const BOOTSTRAP_URL = `${REPO_URL}/releases/download/${RELEASE_TAG}/bootstrap.sh`

// The v1.0.0 release assets (bootstrap.sh, tarball, .sha256) were checked to
// return HTTP 200, and the one-line install was run end to end. Set this to
// false if the release is ever withdrawn.
export const ONE_LINE_INSTALL_AVAILABLE = true

export const INSTALL_LINES = [
  'git clone https://github.com/Subhankar-hub/eda-box',
  'cd eda-box',
  './install.sh',
  'eda',
] as const

export const ONE_LINE_INSTALL = `curl -fsSL ${BOOTSTRAP_URL} | sh`

export const AUTHOR = 'Subhankar Roy'
export const COPYRIGHT_YEAR = 2026

export type NavItem = { id: string; label: string }

// In-page sections linked from the header. Each section on the home page
// carries data-nav with one of these ids so the header can highlight it.
export const NAV_SECTIONS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'features', label: 'Features' },
  { id: 'toolchain', label: 'Toolchain' },
  { id: 'pdks', label: 'PDKs' },
]

// Where things live after install.sh (README "What you get").
export const INSTALL_LAYOUT: readonly { piece: string; where: string }[] = [
  { piece: 'Project files', where: '`/opt/eda-box`' },
  { piece: 'Your designs (the current project is mounted at `/work`)', where: '`~/Projects/<project_dir>`' },
  { piece: 'Config', where: '`/etc/eda-box.conf`' },
  { piece: 'Command', where: '`/usr/local/bin/eda`' },
  { piece: 'PDKs, caches, shell state', where: 'Docker volume `eda-state`' },
  { piece: 'Tools', where: 'Docker image `eda:librelane` (from `ghcr.io/librelane/librelane`)' },
]
