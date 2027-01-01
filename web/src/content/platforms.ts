import type { IconName } from '../components/ui/icons'

export type Platform = {
  id: string
  name: string
  icon: IconName
  needs: readonly string[]
  gui: string
  notes: readonly string[]
  links: readonly { label: string; url: string }[]
}

// From the README "Requirements" table and notes.
export const PLATFORMS: readonly Platform[] = [
  {
    id: 'linux',
    name: 'Linux',
    icon: 'terminal',
    needs: ['Docker Engine', '`sudo` for the one-time install'],
    gui: 'X11, or Wayland through XWayland. Works out of the box.',
    notes: [],
    links: [{ label: 'Install Docker Engine', url: 'https://docs.docker.com/engine/install/' }],
  },
  {
    id: 'wsl2',
    name: 'Windows through WSL2',
    icon: 'window',
    needs: [
      'Windows 11 or a recent Windows 10 with WSL2',
      'Docker Desktop with WSL integration, or Docker Engine inside WSL',
    ],
    gui: 'WSLg, built into WSL.',
    notes: [],
    links: [
      { label: 'Install WSL', url: 'https://learn.microsoft.com/windows/wsl/install' },
      { label: 'Docker Desktop WSL 2 backend', url: 'https://docs.docker.com/desktop/features/wsl/' },
      { label: 'WSLg', url: 'https://github.com/microsoft/wslg' },
    ],
  },
  {
    id: 'macos',
    name: 'macOS',
    icon: 'laptop',
    needs: ['Docker Desktop', 'Docker Desktop shares `/Users` by default, so `~/Projects` works (Settings › Resources › File sharing)'],
    gui: 'XQuartz: `brew install --cask xquartz`, log out and in, then allow network clients.',
    notes: ['Apple Silicon runs the amd64 image under emulation if no arm64 image exists, which is slow.'],
    links: [
      { label: 'Install Docker Desktop for Mac', url: 'https://docs.docker.com/desktop/setup/install/mac-install/' },
      { label: 'XQuartz', url: 'https://www.xquartz.org/' },
    ],
  },
]
