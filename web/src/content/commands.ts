// Common eda commands. Descriptions follow the README "Using it" section.
export type CliCommand = { command: string; description: string }

export const CLI_COMMANDS: readonly CliCommand[] = [
  { command: 'eda', description: 'Open a shell in the container at /work.' },
  { command: 'eda librelane config.yaml', description: 'Run one command, here a LibreLane flow.' },
  { command: 'eda klayout design.gds', description: 'GUI tools open on your desktop.' },
  { command: 'eda gtkwave counter.vcd', description: 'View a simulation waveform (VCD or FST).' },
  { command: 'eda --no-gui yosys -V', description: 'Skip the display setup.' },
  { command: 'eda --doctor', description: 'Check Docker, display, workspace, images, GTKWave and PDKs.' },
  { command: 'eda --setup', description: 'Re-open the image and PDK dialog.' },
  { command: 'eda --setup --yes', description: 'No prompts: default image plus Sky130.' },
  { command: 'eda --examples', description: 'List the bundled examples.' },
  { command: 'eda --copy-example counter', description: 'Copy an example into the workspace.' },
]
