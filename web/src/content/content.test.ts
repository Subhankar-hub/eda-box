// Content accuracy: the site must match the README, the CLI and its config.
import edaScript from '../../../bin/eda?raw'
import configSh from '../../../lib/config.sh?raw'
import readme from '../../../README.md?raw'
import { describe, expect, it } from 'vitest'
import { CLI_COMMANDS } from './commands'
import { DOC_SECTIONS } from './docs'
import { IMAGES, PDKS } from './pdks'
import { INSTALL_LINES, ONE_LINE_INSTALL, RELEASE_TAG } from './site'

const docsText = JSON.stringify(DOC_SECTIONS)

function listFromConfig(name: string): string[][] {
  const m = new RegExp(`${name}="([\\s\\S]*?)"`).exec(configSh)
  if (!m) throw new Error(`${name} not found in lib/config.sh`)
  return m[1]
    .trim()
    .split('\n')
    .map((l) => l.split('|'))
}

describe('install commands', () => {
  it('match the README', () => {
    expect(readme).toContain('git clone https://github.com/Subhankar-hub/eda-box && cd eda-box')
    expect(INSTALL_LINES[0]).toBe('git clone https://github.com/Subhankar-hub/eda-box')
    expect(INSTALL_LINES.slice(1)).toEqual(['cd eda-box', './install.sh', 'eda'])
    expect(readme).toContain('./install.sh')
  })

  it('use the same one-line install and release as the README', () => {
    expect(readme).toContain(ONE_LINE_INSTALL)
    expect(readme).toContain(`releases/download/${RELEASE_TAG}/bootstrap.sh`)
  })
})

describe('CLI commands', () => {
  it('only use options that bin/eda implements', () => {
    const options = new Set(CLI_COMMANDS.flatMap((c) => c.command.match(/--[a-z-]+/g) ?? []))
    for (const opt of options) {
      expect(edaScript, opt).toContain(opt)
    }
  })

  it('appear in the README usage section', () => {
    for (const c of CLI_COMMANDS) {
      expect(readme, c.command).toContain(c.command)
    }
  })
})

describe('PDKs and images', () => {
  it('list exactly the PDK families in lib/config.sh, with matching pins', () => {
    const fromConfig = listFromConfig('PDK_LIST').map(([family, version]) => ({ family, version }))
    expect(PDKS.map((p) => p.family)).toEqual(fromConfig.map((p) => p.family))
    for (const pdk of PDKS) {
      const cfg = fromConfig.find((p) => p.family === pdk.family)!
      if (cfg.version) {
        expect(pdk.version, pdk.family).toContain(cfg.version.slice(0, 8))
      } else {
        expect(pdk.version, pdk.family).toMatch(/newest/i)
      }
    }
  })

  it('list exactly the images in lib/config.sh', () => {
    const tag = /EDA_LIBRELANE_TAG=\$\{EDA_LIBRELANE_TAG:-([^}]+)\}/.exec(configSh)![1]
    const olTag = /EDA_OPENLANE_TAG=\$\{EDA_OPENLANE_TAG:-([^}]+)\}/.exec(configSh)![1]
    // Column 5 of IMG_LIST is the upstream image. Column 2 is the eda-box image built from it.
    const fromConfig = listFromConfig('IMG_LIST').map(([t, , , , upstream]) => ({
      tag: t,
      source: upstream.replace('${EDA_LIBRELANE_TAG}', tag).replace('${EDA_OPENLANE_TAG}', olTag),
    }))
    expect(IMAGES.map((i) => ({ tag: i.tag, source: i.source }))).toEqual(fromConfig)
  })
})

describe('Cookbook', () => {
  // Every command from the previous Cookbook page must still be documented.
  const previousCommands = [
    'eda --no-gui librelane config.yaml',
    'eda librelane --help',
    'eda librelane --pdk sky130A config.yaml',
    'eda librelane --pdk ihp-sg13g2 config.yaml',
    'eda librelane --pdk gf180mcuD config.yaml',
    'eda --setup --pdk sky130',
    'eda --setup --pdk ihp-sg13',
    'eda --setup --pdk gf180mcu',
    'eda ls /eda-home/pdk/ciel',
    'eda ciel ls --pdk-family sky130 --pdk-root /eda-home/pdk',
    "eda yosys -p 'read_verilog -sv src/counter.v; synth -top counter; stat'",
    'eda yosys -s synth.ys',
    'eda iverilog -g2012 -o /tmp/counter.vvp tb/counter_tb.v src/counter.v',
    'eda vvp /tmp/counter.vvp',
    'eda verilator --lint-only -Wall --top-module counter src/counter.v',
    'eda klayout design.gds',
    'eda gtkwave counter.vcd',
    'eda magic',
    'eda openroad -gui',
    'eda --examples',
    'eda --copy-example counter',
    'eda --copy-example tt-ihp-template',
    'DESIGN_NAME: counter',
    '--dockerized',
  ]

  it.each(previousCommands)('still documents %s', (cmd) => {
    expect(docsText).toContain(JSON.stringify(cmd).slice(1, -1))
  })

  it('keeps the README troubleshooting entries', () => {
    for (const phrase of ['usermod -aG docker', 'xhost +localhost', '/mnt/wslg/.X11-unix', 'wsl --update']) {
      expect(docsText).toContain(phrase)
    }
  })
})
