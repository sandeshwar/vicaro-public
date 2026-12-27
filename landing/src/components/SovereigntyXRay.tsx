import CompactSection from "./CompactSection";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Lock, Radio, ShieldCheck } from "lucide-react";
import { landing, type LensId } from "../content";
import { BrandMark, CellToggle, InfoTip, Reveal, Rich, SurfaceIcon, useTabs } from "./ui";

export default function SovereigntyXRay() {
  const { xray } = landing;
  const [lensId, setLensId] = useState<LensId>("local");
  const [openSurface, setOpenSurface] = useState<string | null>(null);
  const activeLens = xray.lenses.find((l) => l.id === lensId) ?? xray.lenses[0];
  const tabs = useTabs(xray.lenses.indexOf(activeLens), xray.lenses.length, (idx) => setLensId(xray.lenses[idx].id));
  const cellId = useId();

  const lanActive = lensId === "phone";
  const cloudActive = lensId === "api";

  return (
    <section
      className="section-dark xray-section"
      id="topology"
      aria-labelledby="xray-heading"
    >
      <span className="anchor-alias" id="ecosystem" aria-hidden="true" />
      <span className="anchor-alias" id="models" aria-hidden="true" />

      <div className="wrap">
        <Reveal className="xray-header">
          <p className="mono-stamp warm">{xray.eyebrow}</p>
          <h2 id="xray-heading">
            <Rich html={xray.headingHtml} />
          </h2>
          <p className="dark-intro">{xray.intro}</p>
        </Reveal>

        {/* Interactive Boundary Lens Switcher */}
        <div className="lens-bar" role="tablist" aria-label={xray.eyebrow}>
          {xray.lenses.map((lens, idx) => (
            <button
              key={lens.id}
              type="button"
              {...tabs.tab(idx)}
              className={`lens-btn${lens.id === lensId ? " is-active" : ""}`}
              onClick={() => setLensId(lens.id)}
            >
              <span className="lens-num">{lens.num}</span>
              <span className="lens-meta">
                <strong>{lens.label}</strong>
                <span>{lens.endpoint}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Physical Bulkhead X-Ray Stage */}
        <div className="xray-board" {...tabs.panel}>
          {/* Animated Signal Bus */}
          <div className="xray-wire-wrap" aria-hidden="true">
            <svg viewBox="0 0 900 44" preserveAspectRatio="none">
              {/* Base hairline track */}
              <line x1="80" y1="22" x2="820" y2="22" stroke="rgba(232,242,242,0.12)" strokeWidth="2" strokeDasharray="4 6" />
              {/* Zone A always illuminated */}
              <motion.line
                x1="80"
                y1="22"
                x2="280"
                y2="22"
                stroke="#2DD4BF"
                strokeWidth="3"
                initial={false}
                animate={{ opacity: 1 }}
              />
              {/* Zone A -> Zone B conduit (Phone LAN/Tailscale) */}
              <motion.line
                x1="280"
                y1="22"
                x2="580"
                y2="22"
                stroke={lanActive ? "#4E8DF0" : cloudActive ? "#F59E0B" : "rgba(232,242,242,0.08)"}
                strokeWidth={lanActive || cloudActive ? "3" : "1.5"}
                initial={false}
                animate={{ opacity: lanActive || cloudActive ? 1 : 0.25 }}
                transition={{ duration: 0.3 }}
              />
              {/* Zone B -> Zone C conduit (Direct Hosted API only) */}
              <motion.line
                x1="580"
                y1="22"
                x2="820"
                y2="22"
                stroke={cloudActive ? "#F59E0B" : "rgba(232,242,242,0.08)"}
                strokeWidth={cloudActive ? "3" : "1.5"}
                initial={false}
                animate={{ opacity: cloudActive ? 1 : 0.2 }}
                transition={{ duration: 0.3 }}
              />
              {/* Node anchors */}
              <circle cx="150" cy="22" r="6" fill="#2DD4BF" />
              <circle cx="450" cy="22" r="6" fill={lanActive ? "#4E8DF0" : "#1F292D"} stroke="rgba(232,242,242,0.25)" />
              <circle cx="750" cy="22" r="6" fill={cloudActive ? "#F59E0B" : "#1F292D"} stroke="rgba(232,242,242,0.25)" />
            </svg>
          </div>

          <div className="xray-zones">
            {/* Zone A: Local Machine */}
            <div className="xray-zone is-live">
              <div className="zone-top">
                <BrandMark size={24} />
                <span className="zone-label">{xray.zoneLabels.machine}</span>
              </div>
              <p className="zone-state state-ok">{activeLens.zones.machine}</p>
            </div>

            {/* Zone B: Private Network */}
            <div className={`xray-zone${lanActive ? " is-lan" : " is-sealed"}`}>
              <div className="zone-top">
                {lanActive ? <Radio size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                <span className="zone-label">{xray.zoneLabels.lan}</span>
              </div>
              <p className={`zone-state${lanActive ? " state-lan" : " state-muted"}`}>
                {activeLens.zones.lan}
              </p>
            </div>

            {/* Zone C: External Internet */}
            <div className={`xray-zone${cloudActive ? " is-cloud" : " is-sealed"}`}>
              <div className="zone-top">
                {cloudActive ? <ShieldCheck size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                <span className="zone-label">{xray.zoneLabels.cloud}</span>
              </div>
              <p className={`zone-state${cloudActive ? " state-warn" : " state-muted"}`}>
                {activeLens.zones.cloud}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLens.id}
              className="xray-readout"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
            >
              <div className="xray-readout-copy">
                <h3>{activeLens.headline}</h3>
                <p>{activeLens.detail}</p>
              </div>
              <div className="xray-metrics">
                {activeLens.metrics.map((m) => (
                  <div className="xray-metric" key={m.k}>
                    <span className="xray-metric-k">{m.k}</span>
                    <span className="xray-metric-v">{m.v}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <CompactSection title={xray.surfacesHeading}>
          <div className="surfaces-block">
            <div className="surfaces-head-row">
              <p className="mono-stamp warm surfaces-kicker">{xray.surfacesHeading}</p>
              <InfoTip label={xray.authLabel} tone="dark" align="right">
                {xray.authDisclosure}
              </InfoTip>
            </div>
            <div className="surfaces-matrix">
              {xray.surfaces.map((s, idx) => {
                const isOpen = openSurface === s.title;
                return (
                  <div className={`surface-cell is-interactive${isOpen ? " is-open" : ""}`} key={s.title}>
                    <div className="surface-cell-top">
                      <span className="surface-cell-icon">
                        <SurfaceIcon name={s.icon} size={17} />
                      </span>
                      <span className="surface-cell-meta">
                        <span className="surface-cell-badge">{xray.shippedBadge}</span>
                        <ChevronDown size={13} className="surface-cell-chevron" aria-hidden="true" />
                      </span>
                    </div>
                    <h4>
                      <CellToggle open={isOpen} controls={`${cellId}-${idx}`} onToggle={() => setOpenSurface(isOpen ? null : s.title)}>
                        {s.title}
                      </CellToggle>
                    </h4>
                    <div className="surface-cell-detail" id={`${cellId}-${idx}`}>
                      <p>{s.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CompactSection>
      </div>
    </section>
  );
}
