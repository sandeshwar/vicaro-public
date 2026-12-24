import { useId, useState } from "react";
import { AlertTriangle, Check, ChevronDown } from "lucide-react";
import { landing } from "../content";
import { CellToggle, Reveal, Rich } from "./ui";

export default function HonestyAndHorizon() {
  const { honesty } = landing;
  const [col0, col1, col2, col3, col4] = honesty.columns;
  const [openScore, setOpenScore] = useState<string | null>(null);
  const [openHorizon, setOpenHorizon] = useState<string | null>(null);
  const cellId = useId();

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
              {honesty.wins.map((w, idx) => {
                const key = `win:${w.title}`;
                const isOpen = openScore === key;
                return (
                  <li key={w.title}>
                    <div className={`score-row-btn${isOpen ? " is-open" : ""}`}>
                      <span className="score-icon ok" aria-hidden="true">
                        <Check size={15} strokeWidth={2.5} />
                      </span>
                      <div className="score-row-content">
                        <div className="score-row-head">
                          <h3 className="score-row-title">
                            <CellToggle open={isOpen} controls={`${cellId}-win-${idx}`} onToggle={() => setOpenScore(isOpen ? null : key)}>
                              {w.title}
                            </CellToggle>
                          </h3>
                          <ChevronDown size={14} className="score-row-chevron" aria-hidden="true" />
                        </div>
                        <div className="score-row-detail" id={`${cellId}-win-${idx}`}>
                          <p>{w.body}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* Right: Where Cloud Agents Win (Radical Transparency) */}
          <Reveal delay={0.08} className="score-col score-limits">
            <p className="score-kicker accent">{honesty.limitsTitle}</p>
            <ul className="score-list">
              {honesty.limits.map((l, idx) => {
                const key = `limit:${l.title}`;
                const isOpen = openScore === key;
                return (
                  <li key={l.title}>
                    <div className={`score-row-btn${isOpen ? " is-open" : ""}`}>
                      <span className="score-icon warn" aria-hidden="true">
                        <AlertTriangle size={14} strokeWidth={2.2} />
                      </span>
                      <div className="score-row-content">
                        <div className="score-row-head">
                          <h3 className="score-row-title">
                            <CellToggle open={isOpen} controls={`${cellId}-limit-${idx}`} onToggle={() => setOpenScore(isOpen ? null : key)}>
                              {l.title}
                            </CellToggle>
                          </h3>
                          <ChevronDown size={14} className="score-row-chevron" aria-hidden="true" />
                        </div>
                        <div className="score-row-detail" id={`${cellId}-limit-${idx}`}>
                          <p>{l.body}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        {/* Full Category Comparison Matrix (Progressive Disclosure) */}
        <details className="matrix-disclosure">
          <summary>
            <span>{honesty.matrixSummary}</span>
            <ChevronDown size={16} aria-hidden="true" />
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

        {/* The Command Center Horizon (Explicitly Badged Roadmap, Hover/Tap Details) */}
        <div className="horizon-block" id="roadmap">
          <Reveal className="horizon-head">
            <p className="mono-stamp accent">{honesty.roadmapEyebrow}</p>
            <h3>
              <Rich html={honesty.roadmapHeadingHtml} />
            </h3>
            <p className="daylight-intro">{honesty.roadmapIntro}</p>
          </Reveal>

          <div className="horizon-rail">
            {honesty.roadmap.map((r) => {
              const isOpen = openHorizon === r.num;
              return (
                <div className={`horizon-cell is-interactive${isOpen ? " is-open" : ""}`} key={r.num}>
                  <div className="horizon-cell-top">
                    <span className="horizon-num">{r.num}</span>
                    <span className="horizon-meta">
                      <span className="horizon-badge">{honesty.roadmapBadge}</span>
                      <ChevronDown size={13} className="horizon-chevron" aria-hidden="true" />
                    </span>
                  </div>
                  <h4>
                    <CellToggle open={isOpen} controls={`${cellId}-${r.num}`} onToggle={() => setOpenHorizon(isOpen ? null : r.num)}>
                      {r.title}
                    </CellToggle>
                  </h4>
                  <div className="horizon-detail" id={`${cellId}-${r.num}`}>
                    <p>{r.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
