import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";
import { copiedLabel, copyLabel, landing } from "../content";
import KineticField from "./KineticField";
import WebGLAurora from "./WebGLAurora";

export default function Hero() {
  const { hero } = landing;
  const [isWin, setIsWin] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (/Win/i.test(navigator.userAgent)) setIsWin(true);
  }, []);

  const cmd = isWin ? hero.winCmd : hero.macCmd;
  const cmdLabel = isWin ? hero.cmdLabelWin : hero.cmdLabelMac;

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
    <section className="poster-hero" id="top" aria-labelledby="hero-heading">
      <WebGLAurora />
      <KineticField />

      <div className="wrap poster-stage">
        <div className="poster-main">
          <motion.p
            className="poster-stamp"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="live-dot" aria-hidden="true" />
            <span>{hero.stamp}</span>
          </motion.p>

          <motion.h1
            id="hero-heading"
            className="poster-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="poster-line">{hero.line1}</span>
            <span className="poster-line">
              {hero.line2Lead}
              <em>{hero.line2Accent}</em>
            </span>
          </motion.h1>

          <motion.p
            className="poster-lede"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {hero.lede}
          </motion.p>
        </div>
      </div>

      {/* Edge-to-Edge Hub-First Industrial Plinth Bar */}
      <motion.div
        className="poster-plinth"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="plinth-grid">
          <a className="plinth-cell plinth-cta" href="#install">
            <span className="plinth-cta-text">{hero.primaryCta}</span>
            <ArrowDown size={20} strokeWidth={2} aria-hidden="true" />
          </a>

          <div className="plinth-cell plinth-cmd">
            <span className="plinth-kicker">{cmdLabel}</span>
            <div className="plinth-cmd-row">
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
          </div>

          <a className="plinth-cell plinth-scroll" href="/docs/">
            <span className="plinth-kicker">{hero.specLine}</span>
            <span className="plinth-scroll-cue">
              <span>{hero.docsCue}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
