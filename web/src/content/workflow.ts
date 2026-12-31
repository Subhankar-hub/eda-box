// RTL-to-GDS stages as LibreLane runs them, with the tools that do the work.
export type Stage = { id: string; name: string; short: string; description: string; tools: readonly string[] }

export const STAGES: readonly Stage[] = [
  {
    id: 'rtl',
    name: 'RTL Design',
    short: 'RTL',
    description: 'Write Verilog or SystemVerilog, then simulate and lint it before synthesis.',
    tools: ['iverilog', 'gtkwave', 'verilator'],
  },
  {
    id: 'synthesis',
    name: 'Synthesis',
    short: 'Synth',
    description: "Map the RTL onto the PDK's standard cells.",
    tools: ['yosys'],
  },
  {
    id: 'floorplan',
    name: 'Floorplanning',
    short: 'Floorplan',
    description: 'Set the die and core area, the I/O pins and the power grid.',
    tools: ['openroad'],
  },
  {
    id: 'placement',
    name: 'Placement',
    short: 'Place',
    description: 'Place the standard cells in the core rows.',
    tools: ['openroad'],
  },
  {
    id: 'cts',
    name: 'CTS',
    short: 'CTS',
    description: 'Build the clock tree and balance clock skew.',
    tools: ['openroad'],
  },
  {
    id: 'routing',
    name: 'Routing',
    short: 'Route',
    description: 'Connect the cells with metal wires and vias, then check timing.',
    tools: ['openroad'],
  },
  {
    id: 'signoff',
    name: 'DRC/LVS',
    short: 'Signoff',
    description: 'Check the design rules and compare the layout with the netlist.',
    tools: ['magic', 'klayout', 'netgen'],
  },
  {
    id: 'gds',
    name: 'GDSII',
    short: 'GDS',
    description: 'Write the final layout for fabrication or for viewing.',
    tools: ['magic', 'klayout'],
  },
]
