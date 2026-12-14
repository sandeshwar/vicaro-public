import { AlertTriangle, Check, ChevronDown } from "lucide-react";
import { landing } from "../content";
import { Reveal, Rich } from "./ui";

export default function HonestyAndHorizon() {
  const { honesty } = landing;
  const [col0, col1, col2, col3, col4] = honesty.columns;

  return (
    <section className="section-daylight honesty-section" id="compare" aria-labelledby="honesty-heading">
      <div className="wrap">
        <Reveal className="honesty-head">
          <p className="mono-stamp accent">{honesty.eyebrow}</p>
          <h2 id="honesty-heading">
            <Rich html={honesty.headingHtml} />
          </h2>
          <p className="daylight-intro">{honesty.intro}</p>
        </Reveal>

        <div className="scorecard-split">
          {/* Left: Where Vicaro Wins Decisively */}
          <Reveal className="score-col score-wins">
            <p className="score-kicker ok">{honesty.winsTitle}</p>
            <ul className="score-list">
              {honesty.wins.map((w) => (
                <li key={w.title}>
                  <span className="score-icon ok" aria-hidden="true">
                    <Check size={15} strokeWidth={2.5} />
                  </span>
                  <div>
                    <h3>{w.title}</h3>
                    <p>{w.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Right: Where Cloud Agents Win (Radical Transparency) */}
          <Reveal delay={0.08} className="score-col score-limits">
            <p className="score-kicker accent">{honesty.limitsTitle}</p>
            <ul className="score-list">
              {honesty.limits.map((l) => (
                <li key={l.title}>
                  <span className="score-icon warn" aria-hidden="true">
                    <AlertTriangle size={14} strokeWidth={2.2} />
                  </span>
                  <div>
                    <h3>{l.title}</h3>
                    <p>{l.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Optional Full Category Matrix Disclosure */}
        <details className="matrix-disclosure">
          <summary>
            <span>{honesty.matrixSummary}</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className="matrix-scroll">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th scope="col">{col0}</th>
                  <th scope="col" className="col-v">{col1}</th>
                  <th scope="col">{col2}</th>
                  <th scope="col">{col3}</th>
                  <th scope="col">{col4}</th>
                </tr>
              </thead>
              <tbody>
                {honesty.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td className="col-v">{row.vicaro}</td>
                    <td>{row.cloud}</td>
                    <td>{row.browsers}</td>
                    <td>{row.extensions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        {/* The Command Center Horizon (Explicitly Badged Roadmap) */}
        <div className="horizon-block" id="roadmap">
          <Reveal className="horizon-head">
            <p className="mono-stamp accent">{honesty.roadmapEyebrow}</p>
            <h3>
              <Rich html={honesty.roadmapHeadingHtml} />
            </h3>
            <p className="daylight-intro">{honesty.roadmapIntro}</p>
          </Reveal>

          <div className="horizon-rail">
            {honesty.roadmap.map((r) => (
              <div className="horizon-cell" key={r.num}>
                <div className="horizon-cell-top">
                  <span className="horizon-num">{r.num}</span>
                  <span className="horizon-badge">{honesty.roadmapBadge}</span>
                </div>
                <h4>{r.title}</h4>
                <p>{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
