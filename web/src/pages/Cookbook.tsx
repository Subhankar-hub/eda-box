export default function Cookbook() {
  return (
    <>
      <section className="hero">
        <h1>Cookbook</h1>
        <p className="lede">
          Commands for the tools in the <code>eda:librelane</code> image. Every
          command runs through <code>eda</code>, in the container, at{' '}
          <code>/work</code>, which is your workspace (default{' '}
          <code>/opt/eda-work</code>).
        </p>
      </section>

      <section>
        <h2>Enter the environment</h2>
        <pre>
          <code>{`eda                       # shell
eda yosys -V              # one command
eda --no-gui librelane config.yaml
eda --doctor              # check Docker, display, workspace, images, PDKs
eda --setup               # pick images and PDKs again`}</code>
        </pre>
        <p>
          Leave the shell with <code>exit</code>. The container is removed. The{' '}
          <code>eda-state</code> volume, which holds the PDKs, stays.
        </p>
      </section>

      <section>
        <h2>Tools</h2>
        <table>
          <thead>
            <tr>
              <th>Command</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>librelane</code>
              </td>
              <td>RTL-to-GDS flow</td>
            </tr>
            <tr>
              <td>
                <code>ciel</code>
              </td>
              <td>PDK download and selection</td>
            </tr>
            <tr>
              <td>
                <code>yosys</code>
              </td>
              <td>Synthesis</td>
            </tr>
            <tr>
              <td>
                <code>openroad</code>, <code>sta</code>
              </td>
              <td>Floorplan, placement, clock tree, routing, timing</td>
            </tr>
            <tr>
              <td>
                <code>magic</code>, <code>netgen</code>
              </td>
              <td>Layout, DRC, extraction, LVS</td>
            </tr>
            <tr>
              <td>
                <code>klayout</code>
              </td>
              <td>GDS viewer and DRC</td>
            </tr>
            <tr>
              <td>
                <code>iverilog</code>, <code>vvp</code>, <code>verilator</code>
              </td>
              <td>Simulation and lint</td>
            </tr>
          </tbody>
        </table>
        <p>
          The exact set and versions come from the upstream{' '}
          <code>ghcr.io/librelane/librelane</code> image. Check with{' '}
          <code>eda yosys -V</code>, <code>eda librelane --version</code>.
        </p>
      </section>

      <section>
        <h2>LibreLane</h2>
        <pre>
          <code>{`eda librelane --help
eda librelane --pdk sky130A config.yaml
eda librelane --pdk ihp-sg13g2 config.yaml
eda librelane --pdk gf180mcuD config.yaml`}</code>
        </pre>
        <p>
          <code>PDK_ROOT</code> is already <code>/eda-home/pdk</code> in the
          container. A finished run writes <code>runs/&lt;tag&gt;/final/</code>{' '}
          under the design directory. Run <code>eda librelane --help</code> for
          every option.
        </p>
        <p>
          A minimal <code>config.yaml</code> (see <code>examples/counter</code>
          ):
        </p>
        <pre>
          <code>{`DESIGN_NAME: counter
VERILOG_FILES: dir::src/counter.v
CLOCK_PORT: clk
CLOCK_PERIOD: 10`}</code>
        </pre>
        <p className="note">
          Do not pass <code>--dockerized</code>. You are already inside the
          LibreLane image.
        </p>
      </section>

      <section>
        <h2>PDKs</h2>
        <pre>
          <code>{`eda --setup --pdk sky130
eda --setup --pdk ihp-sg13
eda --setup --pdk gf180mcu
eda ls /eda-home/pdk/ciel          # installed families
eda ciel ls --pdk-family sky130 --pdk-root /eda-home/pdk`}</code>
        </pre>
      </section>

      <section>
        <h2>Yosys</h2>
        <pre>
          <code>{`eda yosys -p 'read_verilog -sv src/counter.v; synth -top counter; stat'
eda yosys -s synth.ys`}</code>
        </pre>
      </section>

      <section>
        <h2>Simulation</h2>
        <pre>
          <code>{`eda iverilog -g2012 -o /tmp/counter.vvp tb/counter_tb.v src/counter.v
eda vvp /tmp/counter.vvp
eda verilator --lint-only -Wall --top-module counter src/counter.v`}</code>
        </pre>
      </section>

      <section>
        <h2>GUI tools</h2>
        <pre>
          <code>{`eda klayout design.gds
eda magic
eda openroad -gui`}</code>
        </pre>
        <p>
          They open on your desktop. If not, run <code>eda --doctor</code>; it
          names the missing piece (X server, XQuartz, WSLg).
        </p>
      </section>

      <section>
        <h2>Examples</h2>
        <pre>
          <code>{`eda --examples
eda --copy-example counter
eda --copy-example tt-ihp-template`}</code>
        </pre>
      </section>
    </>
  )
}
