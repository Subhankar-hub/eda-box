// PDK families and container images. Source: lib/config.sh (PDK_LIST, IMG_LIST)
// and the README. Families are what `eda --setup --pdk NAME` accepts; images are
// separate Docker tags that hold the tools.

export type Pdk = {
  family: string
  title: string
  vendor: string
  node: string
  variants: readonly string[]
  version: string
  note?: string
  docsUrl: string
  docsLabel: string
}

export const PDKS: readonly Pdk[] = [
  {
    family: 'sky130',
    title: 'SkyWater SKY130',
    vendor: 'SkyWater Technology',
    node: '130 nm',
    variants: ['sky130A', 'sky130B'],
    version: 'Pinned (open_pdks `8afc8346…`)',
    note: 'Installed by default when the volume has no PDK.',
    docsUrl: 'https://skywater-pdk.readthedocs.io/',
    docsLabel: 'SKY130 documentation',
  },
  {
    family: 'ihp-sg13',
    title: 'IHP SG13G2',
    vendor: 'IHP',
    node: '130 nm SiGe BiCMOS',
    variants: ['ihp-sg13g2', 'ihp-sg13cmos5l'],
    version: 'Pinned (`e73adb40…`)',
    note: 'The `ihp-sg13cmos5l` Tiny Tapeout flow uses the `eda:librelane-cmos5l` image.',
    docsUrl: 'https://github.com/IHP-GmbH/IHP-Open-PDK',
    docsLabel: 'IHP Open PDK',
  },
  {
    family: 'gf180mcu',
    title: 'GlobalFoundries GF180MCU',
    vendor: 'GlobalFoundries',
    node: '180 nm',
    variants: ['GF180MCU'],
    version: 'Newest `ciel` release',
    note: 'Select a variant such as `gf180mcuD` with the LibreLane `--pdk` flag.',
    docsUrl: 'https://gf180mcu-pdk.readthedocs.io/',
    docsLabel: 'GF180MCU documentation',
  },
]

export type Image = { tag: string; source: string; use: string; isDefault: boolean }

export const IMAGES: readonly Image[] = [
  {
    tag: 'eda:librelane',
    source: 'ghcr.io/librelane/librelane:3.1.1',
    use: 'Default, stable',
    isDefault: true,
  },
  {
    tag: 'eda:librelane-cmos5l',
    source: 'ghcr.io/librelane/librelane:3.1.0rc1',
    use: 'Tiny Tapeout `ihp-sg13cmos5l` flow',
    isDefault: false,
  },
  {
    tag: 'eda:openlane',
    source: 'ghcr.io/efabless/openlane2:2.3.10',
    use: 'OpenLane 2',
    isDefault: false,
  },
]
