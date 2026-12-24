import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { ChevronDown, Lock, ShieldCheck } from "lucide-react";
import {
  landing,
  type ShiftBridge,
  type ShiftChronograph,
  type ShiftItem,
  type ShiftVault,
} from "../content";
import { InfoTip, Rich, useTabs } from "./ui";

function BridgeCutaway({ item }: { item: ShiftBridge }) {
  return (
    <div className="cutaway-card">
      <div className="cutaway-head">
        <span className="mono-stamp warm">{item.diagram.title}</span>
        <span className="cutaway-badge">{landing.shifts.illustrativeBadge}</span>
      </div>

      <div className="bridge-spine">
        {item.diagram.nodes.map((node, idx) => (
          <div className="bridge-node" key={node.code}>
            <div className="bridge-step-rail">
              <span className="bridge-code">{node.code}</span>
              {idx < item.diagram.nodes.length - 1 ? (
                <span className="bridge-wire" aria-hidden="true" />
              ) : null}
            </div>
            <div className="bridge-info">
              <p className="bridge-label">{node.label}</p>
              <p className="bridge-sub">{node.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChronographCutaway({ item }: { item: ShiftChronograph }) {
  // Precision 24h radial dial: 00:00 at top (-90deg).
  // Sleep gap 01:14 (~18.5deg) to 06:40 (~100deg) rendered explicitly with hatch pattern.
  return (
    <div className="cutaway-card">
      <div className="cutaway-head">
        <span className="mono-stamp warm">{item.diagram.title}</span>
        <span className="cutaway-badge">{landing.shifts.illustrativeBadge}</span>
      </div>

      <div className="chrono-layout">
        <svg className="chrono-svg" viewBox="0 0 260 260" role="img" aria-label={item.diagram.title}>
          <defs>
            <pattern id="sleep-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(232,242,242,0.34)" strokeWidth="1.5" />
            </pattern>
          </defs>

          {/* Outer hairline rings */}
          <circle cx="130" cy="130" r="108" fill="none" stroke="rgba(232,242,242,0.14)" strokeWidth="1" />
          <circle cx="130" cy="130" r="82" fill="none" stroke="rgba(232,242,242,0.08)" strokeWidth="1" />

          {/* 24 hour ticks */}
          {Array.from({ length: 24 }).map((_, h) => {
            const rad = ((h / 24) * 360 - 90) * (Math.PI / 180);
            const major = h % 6 === 0;
            const r1 = 108;
            const r2 = major ? 96 : 102;
            return (
              <line
                key={h}
                x1={130 + Math.cos(rad) * r1}
                y1={130 + Math.sin(rad) * r1}
                x2={130 + Math.cos(rad) * r2}
                y2={130 + Math.sin(rad) * r2}
                stroke={major ? "rgba(232,242,242,0.55)" : "rgba(232,242,242,0.18)"}
                strokeWidth={major ? "1.5" : "1"}
              />
            );
          })}

          {/* Explicit hatched sleep-gap sector (01:14 to 06:40) */}
          <path
            d="M130 130 L164 28 A108 108 0 0 1 236 149 Z"
            fill="url(#sleep-hatch)"
            stroke="rgba(232,242,242,0.35)"
            strokeDasharray="3 3"
            strokeWidth="1"
          />

          {/* Active awake monitoring arc (06:41 around to 01:14) */}
          <path
            d="M211 144 A82 82 0 1 1 156 52"
            fill="none"
            stroke="#59C98E"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Key event markers: 06:41 catch-up (vermilion), 08:00 briefing (emerald), 14:30 shadow (cobalt) */}
          <circle cx="211" cy="144" r="5.5" fill="#2DD4BF" />
          <circle cx="201" cy="171" r="4.5" fill="#59C98E" />
          <circle cx="80" cy="194" r="4.5" fill="#4E8DF0" />

          {/* Center readout */}
          <circle cx="130" cy="130" r="42" fill="#0E1416" stroke="rgba(232,242,242,0.16)" strokeWidth="1" />
          <text x="130" y="126" textAnchor="middle" className="chrono-dur">
            {item.diagram.gapDuration}
          </text>
          <text x="130" y="142" textAnchor="middle" className="chrono-sub">
            {item.diagram.gapLabel}
          </text>

          {/* Cardinal hours */}
          <text x="130" y="14" textAnchor="middle" className="chrono-hour">00</text>
          <text x="250" y="133" textAnchor="middle" className="chrono-hour">06</text>
          <text x="130" y="254" textAnchor="middle" className="chrono-hour">12</text>
          <text x="10" y="133" textAnchor="middle" className="chrono-hour">18</text>
        </svg>

        <ul className="chrono-events">
          {item.diagram.events.map((ev) => (
            <li className={`chrono-row kind-${ev.kind}`} key={ev.time}>
              <span className="chrono-time">{ev.time}</span>
              <span className="chrono-label">{ev.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function VaultCutaway({ item }: { item: ShiftVault }) {
  return (
    <div className="cutaway-card">
      <div className="cutaway-head">
        <span className="mono-stamp warm">{item.diagram.title}</span>
        <span className="cutaway-badge">{landing.shifts.illustrativeBadge}</span>
      </div>

      <div className="vault-chambers">
        {item.diagram.spaces.map((sp) => (
          <div className="vault-chamber" key={sp.name}>
            <span className="vault-name">{sp.name}</span>
            <span className="vault-rule">{sp.rule}</span>
            <span className="vault-wall">
              <Lock size={11} aria-hidden="true" />
              <span>{sp.wall}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="vault-approval">
        <div className="vault-approval-top">
          <ShieldCheck size={14} aria-hidden="true" />
          <code>{item.diagram.approvalTitle}</code>
        </div>
        <p className="vault-approval-meta">{item.diagram.approvalMeta}</p>
      </div>

      <div className="vault-modes">
        {item.diagram.modes.map((m, i) => (
          <span className={`vault-mode${i === 1 ? " is-active" : ""}`} key={m}>
            {m}
          </span>
        ))}
      </div>

      <p className="vault-hash">{item.diagram.hash}</p>
    </div>
  );
}

function RenderCutaway({ item }: { item: ShiftItem }) {
  if (item.id === "bridge") return <BridgeCutaway item={item} />;
  if (item.id === "chronograph") return <ChronographCutaway item={item} />;
  return <VaultCutaway item={item} />;
}

export default function KineticStage() {
  const { shifts } = landing;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      const clamped = Math.min(1, Math.max(0, v));
      setProgress(clamped);
      const next = clamped < 0.34 ? 0 : clamped < 0.67 ? 1 : 2;
      setActive((cur) => (cur === next ? cur : next));
    });
  }, [scrollYProgress]);

  const jumpToShift = (idx: number) => {
    setActive(idx);
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxScroll = Math.max(0, el.offsetHeight - window.innerHeight);
    const targets = [0.02, 0.48, 0.94];
    window.scrollTo({
      top: docTop + maxScroll * targets[idx],
      behavior: "smooth",
    });
  };

  const current = shifts.items[active];
  const tabs = useTabs(active, shifts.items.length, jumpToShift);

  return (
    <section className="shifts-section" id="shifts" aria-label={shifts.eyebrow}>
      <span className="anchor-alias" id="pillars" aria-hidden="true" />
      <span className="anchor-alias" id="demo" aria-hidden="true" />
      <span className="anchor-alias" id="autonomy" aria-hidden="true" />
      <span className="anchor-alias" id="safety" aria-hidden="true" />

      {/* Desktop Pinned Scroll Theater */}
      <div className="theater-track" ref={trackRef}>
        <div className="theater-sticky">
          <div className="wrap theater-inner">
            <div className="theater-top">
              <span className="mono-stamp warm">{shifts.eyebrow}</span>
              <div className="theater-tabs" role="tablist" aria-label={shifts.eyebrow}>
                {shifts.items.map((it, idx) => (
                  <button
                    key={it.id}
                    type="button"
                    {...tabs.tab(idx)}
                    className={`theater-tab${active === idx ? " is-active" : ""}`}
                    onClick={() => jumpToShift(idx)}
                  >
                    <span className="theater-tab-num">{it.num}</span>
                    <span className="theater-tab-tag">{it.tag}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="theater-progress-bar" aria-hidden="true">
              <div className="theater-progress-fill" style={{ width: `${Math.max(4, progress * 100)}%` }} />
            </div>

            <div className="theater-grid" {...tabs.panel}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  className="theater-copy"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="shift-chapter-head">
                    <span className="shift-big-num">{current.num}</span>
                    <span className="mono-stamp">{current.tag}</span>
                  </div>
                  <h2>
                    <Rich html={current.headlineHtml} />
                  </h2>
                  <p className="shift-body">{current.body}</p>
                  <div className="shift-progressive">
                    <details className="shift-details">
                      <summary>
                        <span>{shifts.detailsLabel}</span>
                        <ChevronDown size={14} aria-hidden="true" />
                      </summary>
                      <ul className="shift-bullets">
                        {current.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </details>
                    {"honesty" in current && current.honesty ? (
                      <InfoTip label={shifts.honestyLabel} tone="dark">
                        {current.honesty}
                      </InfoTip>
                    ) : null}
                  </div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${current.id}-viz`}
                  className="theater-visual"
                  initial={{ opacity: 0, scale: 0.985, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.985, y: -10 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                >
                  <RenderCutaway item={current} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Compact Clean Stacked Flow */}
      <div className="shifts-mobile">
        <div className="wrap">
          <p className="mono-stamp warm">{shifts.eyebrow}</p>
          <div className="shifts-mobile-list">
            {shifts.items.map((item) => (
              <article className="shift-mobile-block" key={item.id}>
                <div className="shift-chapter-head">
                  <span className="shift-big-num">{item.num}</span>
                  <span className="mono-stamp">{item.tag}</span>
                </div>
                <h2>
                  <Rich html={item.headlineHtml} />
                </h2>
                <p className="shift-body">{item.body}</p>
                <div className="shift-progressive">
                  <details className="shift-details">
                    <summary>
                      <span>{shifts.detailsLabel}</span>
                      <ChevronDown size={14} aria-hidden="true" />
                    </summary>
                    <ul className="shift-bullets">
                      {item.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </details>
                  {"honesty" in item && item.honesty ? (
                    <InfoTip label={shifts.honestyLabel} tone="dark">
                      {item.honesty}
                    </InfoTip>
                  ) : null}
                </div>
                <RenderCutaway item={item} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
