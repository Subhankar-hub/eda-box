import { CopyButton } from '../components/ui/CopyButton'
import { ExternalLink } from '../components/ui/ExternalLink'
import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import { IMAGES, PDKS } from '../content/pdks'

export function Pdks() {
  return (
    <Section
      id="pdks"
      index="05"
      eyebrow="Process design kits"
      title="Choose the process design kit that fits your project."
      lede={
        <>
          PDKs are fetched through <code>ciel</code> and stored in the persistent <code>eda-state</code> Docker volume
          at <code>/eda-home/pdk</code>. Install any mix of families with <code>eda --setup</code>.
        </>
      }
    >
      <ul className="pdk-grid">
        {PDKS.map((pdk) => {
          const cmd = `eda --setup --pdk ${pdk.family}`
          return (
            <li className="pdk-card" key={pdk.family}>
              <div className="pdk-head">
                <span className="pdk-glyph" aria-hidden="true">
                  <Icon name="chip" size={22} />
                </span>
                <div>
                  <h3>{pdk.title}</h3>
                  <p className="pdk-meta">
                    {pdk.vendor} · {pdk.node}
                  </p>
                </div>
              </div>
              <dl className="pdk-facts">
                <div>
                  <dt>Family</dt>
                  <dd>
                    <code>{pdk.family}</code>
                  </dd>
                </div>
                <div>
                  <dt>Variants</dt>
                  <dd className="pdk-variants">
                    {pdk.variants.map((v) => (
                      <span className="chip-tag" key={v}>
                        {v}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>
                    <RichText text={pdk.version} />
                  </dd>
                </div>
              </dl>
              {pdk.note && (
                <p className="pdk-note">
                  <RichText text={pdk.note} />
                </p>
              )}
              <div className="cmd-line">
                <code>
                  <span className="code-prompt" aria-hidden="true">
                    $
                  </span>
                  {cmd}
                </code>
                <CopyButton text={cmd} label={`Copy: ${cmd}`} />
              </div>
              <ExternalLink href={pdk.docsUrl} className="pdk-link">
                {pdk.docsLabel}
              </ExternalLink>
            </li>
          )
        })}
      </ul>

      <div className="images-block">
        <div className="images-intro">
          <h3>Container images are separate from PDKs</h3>
          <p>
            An image holds the tools. A PDK family is data in the <code>eda-state</code> volume. You choose them
            separately in <code>eda --setup</code>.
          </p>
          <p>
            <RichText text="Setup pulls these upstream images with GTKWave added (`ghcr.io/subhankar-hub/eda-box`). If a tag has no such image, it pulls the upstream one and warns that `gtkwave` is missing." />
          </p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Container images">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Image tag</th>
                <th scope="col">Upstream source</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {IMAGES.map((img) => (
                <tr key={img.tag}>
                  <td>
                    <code>{img.tag}</code>
                    {img.isDefault && <span className="badge">default</span>}
                  </td>
                  <td>
                    <code>{img.source}</code>
                  </td>
                  <td>
                    <RichText text={img.use} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  )
}
