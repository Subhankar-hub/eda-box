// Inline SVG of the EDA-Box environment: tools inside one container, the PDK
// volume and the host workspace mount, plus the RTL-to-GDS flow it runs.
// Two layouts: a wide one for tablet and desktop, and a compact one for phones
// so the labels stay readable. CSS shows one of them.
const TOOLS = ['LibreLane', 'Yosys', 'OpenROAD', 'Magic', 'KLayout'] as const
const FLOW = ['RTL', 'Synth', 'PnR', 'Signoff', 'GDS'] as const

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M16 0H0V16" className="env-grid-line" />
      </pattern>
    </defs>
  )
}

function Wide() {
  const toolX = (i: number) => 24 + i * 88
  const pillX = (i: number) => 48 + i * 80
  return (
    <svg
      className="env-diagram env-wide"
      viewBox="0 0 480 462"
      width="480"
      height="462"
      role="img"
      aria-labelledby="env-title env-desc"
    >
      <title id="env-title">How EDA-Box is put together</title>
      <desc id="env-desc">
        On the host, one EDA-Box container holds LibreLane, Yosys, OpenROAD, Magic and KLayout and runs the RTL to GDS
        flow. PDKs live in the eda-state Docker volume. Your project in ~/Projects/name is mounted at /work.
      </desc>
      <Defs id="env-grid-wide" />

      <rect x="8" y="8" width="464" height="446" rx="12" className="env-host" />
      <rect x="9" y="9" width="462" height="444" rx="11" fill="url(#env-grid-wide)" />
      <text x="24" y="34" className="env-label">
        HOST · LINUX / WSL2 / MACOS
      </text>

      {TOOLS.map((name, i) => {
        const x = toolX(i)
        return (
          <g key={name}>
            <path d={`M${x + 40} 96V150`} className="env-link" />
            <rect x={x} y="52" width="80" height="44" rx="6" className="env-tool" />
            <text x={x + 40} y="79" textAnchor="middle" className="env-tool-text">
              {name}
            </text>
          </g>
        )
      })}

      <rect x="24" y="150" width="432" height="150" rx="10" className="env-container" />
      <text x="48" y="178" className="env-kicker">
        DOCKER CONTAINER
      </text>
      <text x="48" y="206" className="env-title">
        EDA-Box
      </text>
      <text x="48" y="226" className="env-mono">
        eda:librelane · ghcr.io/librelane/librelane
      </text>

      {FLOW.map((step, i) => {
        const x = pillX(i)
        return (
          <g key={step}>
            {i > 0 && <path d={`M${x - 13} 263H${x - 3}`} className="env-flow-arrow" />}
            <rect x={x} y="248" width="64" height="30" rx="4" className="env-pill" />
            <text x={x + 32} y="268" textAnchor="middle" className="env-pill-text">
              {step}
            </text>
          </g>
        )
      })}

      <path d="M130 300V346" className="env-link" />
      <path d="M354 300V346" className="env-link" />
      <text x="138" y="328" className="env-small">
        volume
      </text>
      <text x="362" y="328" className="env-small">
        bind mount
      </text>

      <path d="M24 356v62a106 10 0 0 0 212 0v-62" className="env-store" />
      <ellipse cx="130" cy="356" rx="106" ry="10" className="env-store" />
      <text x="40" y="388" className="env-node-title">
        eda-state
      </text>
      <text x="40" y="406" className="env-mono">
        PDKs · /eda-home/pdk
      </text>
      <text x="40" y="423" className="env-tiny">
        sky130 · ihp-sg13 · gf180mcu
      </text>

      <path d="M252 352a4 4 0 0 1 4-4h62l10 10h124a4 4 0 0 1 4 4v66a4 4 0 0 1-4 4H256a4 4 0 0 1-4-4Z" className="env-store" />
      <text x="270" y="388" className="env-node-title">
        ~/Projects/name
      </text>
      <text x="270" y="406" className="env-mono">
        mounted at /work
      </text>
      <text x="270" y="423" className="env-tiny">
        designs · runs · GDS
      </text>
    </svg>
  )
}

function Compact() {
  // Row 1: LibreLane, Yosys, OpenROAD. Row 2: Magic, KLayout.
  const rows = [
    { y: 44, items: [{ name: 'LibreLane', x: 16 }, { name: 'Yosys', x: 122 }, { name: 'OpenROAD', x: 228 }] },
    { y: 92, items: [{ name: 'Magic', x: 69 }, { name: 'KLayout', x: 175 }] },
  ]
  const pillX = (i: number) => 28 + i * 58
  return (
    <svg
      className="env-diagram env-compact"
      viewBox="0 0 340 500"
      width="340"
      height="500"
      role="img"
      aria-labelledby="env-title-c env-desc-c"
    >
      <title id="env-title-c">How EDA-Box is put together</title>
      <desc id="env-desc-c">
        On the host, one EDA-Box container holds LibreLane, Yosys, OpenROAD, Magic and KLayout and runs the RTL to GDS
        flow. PDKs live in the eda-state Docker volume. Your project in ~/Projects/name is mounted at /work.
      </desc>
      <Defs id="env-grid-compact" />
      <rect x="4" y="4" width="332" height="492" rx="12" className="env-host" />
      <rect x="5" y="5" width="330" height="490" rx="11" fill="url(#env-grid-compact)" />
      <text x="16" y="28" className="env-label">
        HOST · LINUX / WSL2 / MACOS
      </text>

      {/* Links pass between the row-2 boxes and beside them. */}
      {[64, 170, 276].map((x) => (
        <path key={x} d={`M${x} 84V156`} className="env-link" />
      ))}
      {[117, 223].map((x) => (
        <path key={x} d={`M${x} 132V156`} className="env-link" />
      ))}
      {rows.map((row) =>
        row.items.map((t) => (
          <g key={t.name}>
            <rect x={t.x} y={row.y} width="96" height="40" rx="6" className="env-tool" />
            <text x={t.x + 48} y={row.y + 25} textAnchor="middle" className="env-tool-text">
              {t.name}
            </text>
          </g>
        )),
      )}

      <rect x="16" y="156" width="308" height="150" rx="10" className="env-container" />
      <text x="32" y="182" className="env-kicker">
        DOCKER CONTAINER
      </text>
      <text x="32" y="210" className="env-title">
        EDA-Box
      </text>
      <text x="32" y="230" className="env-mono">
        eda:librelane
      </text>
      <text x="32" y="247" className="env-tiny">
        ghcr.io/librelane/librelane
      </text>
      {FLOW.map((step, i) => {
        const x = pillX(i)
        return (
          <g key={step}>
            {i > 0 && <path d={`M${x - 7} 278H${x - 1}`} className="env-flow-arrow" />}
            <rect x={x} y="264" width="52" height="28" rx="4" className="env-pill" />
            <text x={x + 26} y="283" textAnchor="middle" className="env-pill-text env-pill-text-sm">
              {step}
            </text>
          </g>
        )
      })}

      <path d="M90 306V348" className="env-link" />
      <path d="M250 306V348" className="env-link" />
      <text x="98" y="332" className="env-small">
        volume
      </text>
      <text x="258" y="332" className="env-small">
        mount
      </text>

      <path d="M16 358v104a74 9 0 0 0 148 0V358" className="env-store" />
      <ellipse cx="90" cy="358" rx="74" ry="9" className="env-store" />
      <text x="30" y="390" className="env-node-title">
        eda-state
      </text>
      <text x="30" y="408" className="env-small">
        /eda-home/pdk
      </text>
      <text x="30" y="428" className="env-mono">
        sky130
      </text>
      <text x="30" y="445" className="env-mono">
        ihp-sg13
      </text>
      <text x="30" y="462" className="env-mono">
        gf180mcu
      </text>

      <path d="M176 354a4 4 0 0 1 4-4h50l9 9h81a4 4 0 0 1 4 4v104a4 4 0 0 1-4 4H180a4 4 0 0 1-4-4Z" className="env-store" />
      <text x="190" y="390" className="env-node-title">
        ~/Projects/name
      </text>
      <text x="190" y="408" className="env-small">
        mounted at /work
      </text>
      <text x="190" y="428" className="env-mono">
        designs
      </text>
      <text x="190" y="445" className="env-mono">
        runs
      </text>
      <text x="190" y="462" className="env-mono">
        GDS
      </text>
    </svg>
  )
}

export function EnvironmentDiagram() {
  return (
    <div className="env">
      <Wide />
      <Compact />
    </div>
  )
}
