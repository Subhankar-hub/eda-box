const base = import.meta.env.BASE_URL

export default function Home() {
  return (
    <>
      <section className="hero">
        <picture>
          <source srcSet={`${base}thumbnail.webp`} type="image/webp" />
          <img
            className="hero-image"
            src={`${base}thumbnail.jpg`}
            width={1600}
            height={900}
            alt="EDA-Box: a one-stop environment for open-source chip design, with LibreLane, Yosys, OpenROAD, Magic, KLayout and the Sky130, IHP SG13G2 and GF180MCU PDKs"
          />
        </picture>
        <h1>EDA BOX</h1>
        <p className="lede">
          One stop for the open-source chip design toolchain. Run LibreLane
          (RTL to GDS), Yosys, OpenROAD, Magic, KLayout and the open PDKs in
          Docker with one command. GUI windows open on your desktop. Nothing is
          installed on the host except a launcher called <code>eda</code>.
        </p>
      </section>

      <section>
        <h2>Install</h2>
        <pre>
          <code>{`git clone https://github.com/Subhankar-hub/eda-box && cd eda-box
./install.sh          # asks for your sudo password once; installs under /opt
eda                   # first run opens a dialog: pick the image and the PDKs`}</code>
        </pre>
        <p>Or one line from a release:</p>
        <pre>
          <code>
            {`curl -fsSL https://github.com/Subhankar-hub/eda-box/releases/download/v1.0.0/bootstrap.sh | sh`}
          </code>
        </pre>
      </section>

      <section>
        <h2>What you get</h2>
        <table>
          <thead>
            <tr>
              <th>Piece</th>
              <th>Where</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Project files</td>
              <td>
                <code>/opt/eda-box</code>
              </td>
            </tr>
            <tr>
              <td>Workspace (mounted at /work)</td>
              <td>
                <code>/opt/eda-work</code>
              </td>
            </tr>
            <tr>
              <td>Config</td>
              <td>
                <code>/etc/eda-box.conf</code>
              </td>
            </tr>
            <tr>
              <td>Command</td>
              <td>
                <code>/usr/local/bin/eda</code>
              </td>
            </tr>
            <tr>
              <td>PDKs, caches, shell state</td>
              <td>
                Docker volume <code>eda-state</code>
              </td>
            </tr>
            <tr>
              <td>Tools</td>
              <td>
                Docker image <code>eda:librelane</code>
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          Nothing is written to your home directory. Put designs in{' '}
          <code>/opt/eda-work</code>.
        </p>
      </section>

      <section>
        <h2>Requirements</h2>
        <table>
          <thead>
            <tr>
              <th>Platform</th>
              <th>Needs</th>
              <th>GUI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Linux (X11, or Wayland via XWayland)</td>
              <td>
                Docker Engine, <code>sudo</code>
              </td>
              <td>works out of the box</td>
            </tr>
            <tr>
              <td>WSL2 (Windows 11 or recent Windows 10)</td>
              <td>Docker Desktop with WSL integration, or Docker Engine in WSL</td>
              <td>WSLg, built in</td>
            </tr>
            <tr>
              <td>macOS</td>
              <td>Docker Desktop</td>
              <td>
                <a
                  href="https://www.xquartz.org"
                  target="_blank"
                  rel="noreferrer"
                >
                  XQuartz
                </a>
                : allow network clients
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          macOS also needs Docker Desktop to share <code>/opt</code>. Native
          Windows outside WSL2 is not supported.
        </p>
      </section>

      <section>
        <h2>Using it</h2>
        <pre>
          <code>{`eda                              # shell at /work
eda librelane config.yaml        # run one command
eda klayout design.gds           # GUI tools open on your desktop
eda --no-gui yosys -V            # skip the display setup
eda --doctor                     # check Docker, display, workspace, images, PDKs
eda --setup                      # re-open the image/PDK dialog
eda --setup --yes                # no prompts: default image + Sky130
eda --examples                   # list examples
eda --copy-example counter       # copy an example into the workspace`}</code>
        </pre>
      </section>

      <section>
        <h2>Images</h2>
        <table>
          <thead>
            <tr>
              <th>Tag</th>
              <th>Source</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>eda:librelane</code>
              </td>
              <td>
                <code>ghcr.io/librelane/librelane:3.1.1</code>
              </td>
              <td>default, stable</td>
            </tr>
            <tr>
              <td>
                <code>eda:librelane-cmos5l</code>
              </td>
              <td>
                <code>ghcr.io/librelane/librelane:3.1.0rc1</code>
              </td>
              <td>
                Tiny Tapeout <code>ihp-sg13cmos5l</code> flow
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>PDKs</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Installs</th>
              <th>Version</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>sky130</code>
              </td>
              <td>sky130A, sky130B</td>
              <td>pinned</td>
            </tr>
            <tr>
              <td>
                <code>ihp-sg13</code>
              </td>
              <td>ihp-sg13g2 and ihp-sg13cmos5l</td>
              <td>pinned</td>
            </tr>
            <tr>
              <td>
                <code>gf180mcu</code>
              </td>
              <td>GF180MCU</td>
              <td>
                newest <code>ciel</code> release
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          PDKs are fetched with <code>ciel</code> into{' '}
          <code>/eda-home/pdk</code> inside the volume (<code>PDK_ROOT</code>).
        </p>
      </section>

      <section>
        <h2>Troubleshooting</h2>
        <p>
          Start with <code>eda --doctor</code>.
        </p>
        <ul>
          <li>
            <strong>Cannot talk to the Docker daemon:</strong> start Docker, or{' '}
            <code>sudo usermod -aG docker $USER</code> and log in again.
          </li>
          <li>
            <strong>No GUI on Linux:</strong> check <code>echo $DISPLAY</code>.
            Under Wayland, XWayland must be running.
          </li>
          <li>
            <strong>No GUI on macOS:</strong> start XQuartz, enable network
            clients, then run <code>xhost +localhost</code>.
          </li>
          <li>
            <strong>No GUI on WSL:</strong>{' '}
            <code>ls /mnt/wslg/.X11-unix</code> must exist. Run{' '}
            <code>wsl --update</code> from Windows.
          </li>
          <li>
            <strong>macOS: Docker cannot mount /opt:</strong> add it under File
            sharing.
          </li>
          <li>
            <strong>A PDK failed to install:</strong> run{' '}
            <code>eda --setup --pdk NAME</code> again. Network access to GitHub
            is required.
          </li>
        </ul>
      </section>
    </>
  )
}
