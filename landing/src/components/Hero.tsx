import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Check, Copy, Terminal } from "lucide-react";
import { copiedLabel, copyLabel, landing } from "../content";
import { useTabs } from "./ui";

export default function Hero() {
  const { hero, showcase } = landing;
  const [isWin, setIsWin] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (/Win/i.test(navigator.userAgent)) setIsWin(true);
  }, []);

  const cmd = isWin ? hero.winCmd : hero.macCmd;
  const activePreview = hero.previews[activeIdx] ?? hero.previews[0];
  const tabs = useTabs(activeIdx, hero.previews.length, setActiveIdx);
  const showcaseMatch = showcase.items.find((it) => it.id === activePreview.id);
  const previewSrc = `/showcase/${activePreview.id}-dark.webp`;
  const previewAlt = showcaseMatch?.altDark ?? activePreview.label;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      /* clipboard may be unavailable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="hero-stage-section" id="top" aria-labelledby="hero-heading">
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-grid-mesh" />
        <div className="hero-glow hero-glow-primary" />
        <div className="hero-glow hero-glow-secondary" />
      </div>

      <div className="wrap hero-split">
        {/* Left: Calm Editorial Pitch + Instant 1-Line Install */}
        <div className="hero-copy">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="live-dot" aria-hidden="true" />
            <span>{hero.stamp}</span>
          </motion.div>

          <motion.h1
            id="hero-heading"
            className="hero-headline"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="hero-headline-line">{hero.line1}</span>
            <span className="hero-headline-line">
              {hero.line2Lead}
              <em>{hero.line2Accent}</em>
            </span>
          </motion.h1>

          <motion.p
            className="hero-lede"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.09, ease: [0.16, 1, 0.3, 1] }}
          >
            {hero.lede}
          </motion.p>

          {/* Compact Inline Command Card */}
          <motion.div
            className="hero-cmd-box"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero-cmd-top">
              <span className="hero-cmd-meta">
                <Terminal size={13} aria-hidden="true" />
                <span>{isWin ? hero.cmdLabelWin : hero.cmdLabelMac}</span>
              </span>
              <div className="hero-os-toggle" role="group" aria-label="Platform">
                <button
                  type="button"
                  aria-pressed={!isWin}
                  className={!isWin ? "is-active" : undefined}
                  onClick={() => setIsWin(false)}
                >
                  macOS
                </button>
                <button
                  type="button"
                  aria-pressed={isWin}
                  className={isWin ? "is-active" : undefined}
                  onClick={() => setIsWin(true)}
                >
                  Windows
                </button>
              </div>
            </div>

            <div className="hero-cmd-row">
              <code>{cmd}</code>
              <button
                type="button"
                className={`plinth-copy${copied ? " is-copied" : ""}`}
                onClick={onCopy}
                aria-live="polite"
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? copiedLabel : copyLabel}</span>
              </button>
            </div>
          </motion.div>

          {/* Primary + Secondary Actions */}
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <a className="btn-vermilion hero-primary-cta" href="#install">
              <span>{hero.primaryCta}</span>
              <ArrowDown size={16} strokeWidth={2.1} aria-hidden="true" />
            </a>
            <a className="hero-secondary-cta" href="/docs/">
              <span>{hero.docsCue}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </motion.div>

          {/* Quiet Capability Strip */}
          <motion.ul
            className="hero-pillars"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.24 }}
          >
            {hero.pillars.map((pillar) => (
              <li key={pillar}>
                <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                <span>{pillar}</span>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Right: Elevated Live Vicaro Hub Console Window */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero-window">
            <div className="hero-window-bar">
              <div className="showcase-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <code className="hero-window-url">
                http://{hero.canvasOrigin}/{activePreview.route}
              </code>
              <span className="hero-window-pill">
                <span className="live-dot" aria-hidden="true" />
                <span>{hero.canvasBoundary}</span>
              </span>
            </div>

            <div {...tabs.panel}>
              <a className="hero-window-screen" href="#console" aria-label={activePreview.label}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={activePreview.id}
                    src={previewSrc}
                    alt={previewAlt}
                    width={1600}
                    height={956}
                    loading="eager"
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
                    onMouseEnter={() => setActiveIdx(idx)}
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
        </motion.div>
      </div>
    </section>
  );
}
