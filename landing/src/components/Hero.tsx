import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, CirclePlay, Terminal } from "lucide-react";
import CopyButton from "./CopyButton";
import { InstallUtilities, PlatformSwitch, usePlatform } from "./Platform";
import { landing } from "../content";
import { useTabs } from "./ui";

export default function Hero() {
  const { hero, showcase } = landing;
  const { isWin, cmd } = usePlatform();
  const [activeIdx, setActiveIdx] = useState(0);

  const activePreview = hero.previews[activeIdx] ?? hero.previews[0];
  const tabs = useTabs(activeIdx, hero.previews.length, setActiveIdx);
  const showcaseMatch = showcase.items.find((it) => it.id === activePreview.id);
  const previewSrc = `/showcase/${activePreview.id}-dark.webp`;
  const previewAlt = showcaseMatch?.altDark ?? activePreview.label;

  return (
    <section className="hero-stage-section" id="top" aria-labelledby="hero-heading">
      <div className="wrap hero-split">
        {/* Left: Calm Editorial Pitch + Instant 1-Line Install */}
        <div className="hero-copy">
          <div className="hero-badge">
            <span>{hero.stamp}</span>
          </div>

          <h1 id="hero-heading" className="hero-headline">
            <span className="hero-headline-line">{hero.line1}</span>
            <span className="hero-headline-line">
              {hero.line2Lead}
              <em>{hero.line2Accent}</em>
            </span>
          </h1>

          <p className="hero-lede">
            {hero.lede}
          </p>

          <div className="hero-actions">
            <a className="btn-vermilion hero-primary-cta" href="#install">
              <span>{hero.primaryCta}</span>
              <Download size={16} strokeWidth={2.1} aria-hidden="true" />
            </a>
            <a className="hero-secondary-cta" href="#console">
              <CirclePlay size={22} strokeWidth={1.6} aria-hidden="true" />
              <span>{hero.watchCue}</span>
            </a>
          </div>

          {/* Compact Inline Command Card */}
          <div className="hero-cmd-box">
            <div className="hero-cmd-top">
              <span className="hero-cmd-meta">
                <Terminal size={13} aria-hidden="true" />
                <span>{isWin ? hero.cmdLabelWin : hero.cmdLabelMac}</span>
              </span>
              <PlatformSwitch compact />
            </div>

            <div className="hero-cmd-row">
              <code>{cmd}</code>
              <CopyButton key={cmd} text={cmd} />
            </div>
          </div>

          <InstallUtilities />
          <p className="hero-terms">{hero.pillars.join(" · ")}</p>
        </div>

        {/* Right: Elevated Live Vicaro Hub Console Window */}
        <div className="hero-visual">
          <div className="hero-window">
            <div {...tabs.panel}>
              <a className="hero-window-screen" href="#console" aria-label={activePreview.label}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={activePreview.id}
                    src={previewSrc}
                    alt={previewAlt}
                    width={1600}
                    height={956}
                    fetchPriority="high"
                    decoding="async"
                    className="hero-window-img"
                    initial={{ opacity: 0, scale: 0.992 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.996 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  />
                </AnimatePresence>
              </a>
            </div>

            {/* 3 Interactive Surface Tabs */}
            <div className="hero-dock" role="tablist" aria-label={hero.canvasBoundary}>
              {hero.previews.map((item, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    {...tabs.tab(idx)}
                    className={`hero-dock-tab${selected ? " is-active" : ""}`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="hero-dock-top">
                      <span className="hero-dock-num">{item.num}</span>
                      <span className="hero-dock-label">{item.label}</span>
                    </span>
                    <span className="hero-dock-note">{item.note}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
