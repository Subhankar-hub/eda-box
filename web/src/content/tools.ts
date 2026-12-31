import type { IconName } from '../components/ui/icons'

export type Tool = {
  id: string
  name: string
  commands: readonly string[]
  role: string
  description: string
  url: string
  icon: IconName
}

// The tools come from the upstream ghcr.io/librelane/librelane image that
// EDA-Box pulls. EDA-Box does not install them one by one. No official logos
// are used: see public/logos/CREDITS.md.
export const TOOLS: readonly Tool[] = [
  {
    id: 'librelane',
    name: 'LibreLane',
    commands: ['librelane'],
    role: 'RTL-to-GDS flow',
    description: 'Runs the full implementation flow from a config file and drives the other tools.',
    url: 'https://librelane.readthedocs.io/',
    icon: 'flow',
  },
  {
    id: 'yosys',
    name: 'Yosys',
    commands: ['yosys'],
    role: 'Synthesis',
    description: 'Synthesizes Verilog RTL into a gate-level netlist of standard cells.',
    url: 'https://yosyshq.net/yosys/',
    icon: 'gate',
  },
  {
    id: 'openroad',
    name: 'OpenROAD',
    commands: ['openroad', 'sta'],
    role: 'Physical design',
    description: 'Floorplans, places, builds the clock tree, routes and checks timing with OpenSTA.',
    url: 'https://theopenroadproject.org/',
    icon: 'route',
  },
  {
    id: 'magic',
    name: 'Magic',
    commands: ['magic'],
    role: 'Layout and verification',
    description: 'Edits layout, runs design-rule checks and extracts devices for LVS.',
    url: 'https://opencircuitdesign.com/magic/',
    icon: 'layout',
  },
  {
    id: 'klayout',
    name: 'KLayout',
    commands: ['klayout'],
    role: 'GDS viewing and DRC',
    description: 'Views and edits GDS layouts and runs DRC decks in batch mode.',
    url: 'https://www.klayout.de/',
    icon: 'viewer',
  },
  {
    id: 'netgen',
    name: 'Netgen',
    commands: ['netgen'],
    role: 'LVS',
    description: 'Compares the extracted layout netlist with the schematic netlist.',
    url: 'https://opencircuitdesign.com/netgen/',
    icon: 'compare',
  },
  {
    id: 'iverilog',
    name: 'Icarus Verilog',
    commands: ['iverilog', 'vvp'],
    role: 'RTL simulation',
    description: 'Compiles and runs Verilog testbenches for event-driven simulation.',
    url: 'https://steveicarus.github.io/iverilog/',
    icon: 'wave',
  },
  {
    id: 'gtkwave',
    name: 'GTKWave',
    commands: ['gtkwave'],
    role: 'Waveform viewing',
    description: 'Opens VCD and FST waveforms from simulation runs on your desktop.',
    url: 'https://gtkwave.sourceforge.net/',
    icon: 'wave',
  },
  {
    id: 'verilator',
    name: 'Verilator',
    commands: ['verilator'],
    role: 'Simulation and lint',
    description: 'Lints RTL and compiles it into fast C++ simulation models.',
    url: 'https://verilator.org/',
    icon: 'lint',
  },
  {
    id: 'ciel',
    name: 'Ciel',
    commands: ['ciel'],
    role: 'PDK management',
    description: 'Downloads and enables PDK versions. EDA-Box uses it to fill the eda-state volume.',
    url: 'https://github.com/fossi-foundation/ciel',
    icon: 'fetch',
  },
]

export const toolName = (id: string): string => TOOLS.find((t) => t.id === id)?.name ?? id
