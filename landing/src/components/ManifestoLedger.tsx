import { useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { landing } from "../content";
import { Reveal } from "./ui";

export default function ManifestoLedger() {
  const { manifesto } = landing;
  const [openIdx, setOpenIdx] = useState<number>(-1);

  return (
    <section className="section-daylight manifesto-section" id="jobs" aria-labelledby="manifesto-heading">
      <div className="wrap">
        <Reveal className="manifesto-wall">
          <p className="mono-stamp accent">{manifesto.eyebrow}</p>
          <h2 id="manifesto-heading" className="manifesto-display">
            <span className="manifesto-muted">{manifesto.line1}</span>{" "}
            <em className="manifesto-strong">{manifesto.line2}</em>
          </h2>
        </Reveal>

        <div className="ledger-block">
          <div className="ledger-header">
            <span className="mono-stamp accent">{manifesto.indexEyebrow}</span>
            <p>{manifesto.indexSub}</p>
          </div>

          <div className="job-ledger">
            {manifesto.jobs.map((job, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div className={`ledger-item${isOpen ? " is-open" : ""}`} key={job.num}>
                  <button
                    type="button"
                    className="ledger-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  >
                    <span className="ledger-idx">{job.num}</span>
                    <span className="ledger-title">{job.title}</span>
                    <span className="ledger-tag">{job.tag}</span>
                    <span className="ledger-plus" aria-hidden="true">
                      <Plus size={18} strokeWidth={2} />
                    </span>
                  </button>

                  {/* Always kept in semantic HTML DOM for crawlers & AI indexing */}
                  <div className={`ledger-drawer${isOpen ? " is-open" : ""}`} aria-hidden={!isOpen}>
                    <div className="ledger-drawer-grid">
                      <div>
                        <span className="drawer-k">{manifesto.requestLabel}</span>
                        <p className="drawer-quote">{job.request}</p>
                      </div>
                      <div>
                        <span className="drawer-k">{manifesto.outcomeLabel}</span>
                        <p className="drawer-outcome">{job.outcome}</p>
                      </div>
                      <div>
                        <span className="drawer-k">{manifesto.boundaryLabel}</span>
                        <p className="drawer-guard">
                          <ShieldCheck size={14} aria-hidden="true" />
                          <span>{job.guardrail}</span>
                        </p>
                      </div>
                    </div>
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
