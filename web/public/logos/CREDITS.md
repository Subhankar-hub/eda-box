# Tool logos and icons

The website shows **no official tool or PDK logos**. Each tool card uses a
neutral glyph drawn for this site (`src/components/ui/icons.tsx`) and links to
the project's official website. The rule: use an official logo only when its
license or trademark policy clearly allows it; otherwise use a glyph.

Findings, checked 2026-12-27:

| Tool | Official site | Logo status |
| --- | --- | --- |
| LibreLane | https://librelane.readthedocs.io/ | README: "LibreLane and the LibreLane logo are trademarks of the FOSSi Foundation." Code is Apache-2.0, which grants no trademark rights (section 6). No usage policy found. Not used. |
| Yosys | https://yosyshq.net/yosys/ | Logo terms not confirmed. Not used. |
| OpenROAD | https://theopenroadproject.org/ | Code is BSD-3-Clause. No logo or logo terms in the README. Not used. |
| Magic | https://opencircuitdesign.com/magic/ | No logo found. |
| KLayout | https://www.klayout.de/ | Logo terms not confirmed. Not used. |
| Netgen | https://opencircuitdesign.com/netgen/ | Logo terms not confirmed. Not used. |
| Icarus Verilog | https://steveicarus.github.io/iverilog/ | No logo found. |
| Verilator | https://verilator.org/ | Code is LGPL-3.0 or Artistic-2.0. The README logo is hosted on veripool.org with no license stated. Not used. |
| Ciel | https://github.com/fossi-foundation/ciel | Apache-2.0. No logo. |

The GitHub mark in the header links to the repository, as GitHub's logo
guidelines allow for linking to GitHub.

Fonts: IBM Plex Sans, IBM Plex Mono and IBM Plex Serif (light theme), latin subset, from IBM's official
release (https://github.com/IBM/plex), SIL Open Font License 1.1. See
`public/fonts/OFL-LICENSE.txt`.
