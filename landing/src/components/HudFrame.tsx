import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { ArrowDown, ArrowUp, ArrowUpRight, BookOpen, Grid, X } from "lucide-react";
import { brand, landing, links } from "../content";
import { BrandMark } from "./ui";

export default function HudFrame({ isSubpage = false }: { isSubpage?: boolean }) {
  const { hud, outro } = landing;
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  const [scrolled, setScrolled] = useState(isSubpage);
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      setPct(Math.round(Math.min(1, Math.max(0, v)) * 100));
    });
    const onScroll = () => {
      setScrolled(isSubpage || window.scrollY > 36);
      setShowTop(window.scrollY > 520);
    };
    onScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      unsub();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [isSubpage, scrollYProgress]);

  const jumpTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (isSubpage || !href.startsWith("/#")) return;
    const id = href.slice(2);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    window.history.replaceState(null, "", `#${id}`);
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <>
      <header className={`hud-bar${scrolled ? " is-scrolled" : ""}`}>
        <a
          className="hud-brand"
          href={isSubpage ? "/" : "/#top"}
          onClick={(e) => jumpTo(e, "/#top")}
          aria-label={brand.name}
        >
          <BrandMark size={24} />
          <span className="hud-brand-word">{brand.name}</span>
        </a>

        <div className="hud-actions">
          {!isSubpage ? (
            <div className="hud-inline-telemetry" aria-hidden="true">
              <span className="hud-dot" />
              <span className="hud-pct">{String(pct).padStart(2, "0")}%</span>
              <span className="hud-meter">
                <span className="hud-meter-fill" style={{ width: `${pct}%` }} />
              </span>
            </div>
          ) : null}

          <a className="hud-docs-btn" href="/docs/">
            <BookOpen size={14} aria-hidden="true" />
            <span>{hud.docsLabel}</span>
          </a>

          <a
            className="hud-cta"
            href="/#install"
            onClick={(e) => jumpTo(e, "/#install")}
          >
            <span>{hud.installCta}</span>
            {isSubpage ? (
              <ArrowUpRight size={14} aria-hidden="true" />
            ) : (
              <ArrowDown size={14} aria-hidden="true" />
            )}
          </a>

          <button
            type="button"
            className="hud-index-btn"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={15} aria-hidden="true" /> : <Grid size={15} aria-hidden="true" />}
            <span>{open ? hud.closeLabel : hud.indexLabel}</span>
          </button>
        </div>
      </header>

      {/* Full-Screen Solid Swiss Typographic Index Overlay */}
      <AnimatePresence>
        {open ? (
          <motion.div
            className="index-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Primary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="wrap index-inner">
              <div className="index-top">
                <span className="mono-stamp warm">{hud.overlayKicker}</span>
                <button
                  type="button"
                  className="hud-index-btn is-overlay"
                  onClick={() => setOpen(false)}
                >
                  <X size={16} aria-hidden="true" />
                  <span>{hud.closeLabel}</span>
                </button>
              </div>

              <nav className="index-list" aria-label="Primary">
                {hud.chapters.map((ch) => (
                  <a
                    key={ch.href}
                    href={ch.href}
                    className="index-row"
                    onClick={(e) => jumpTo(e, ch.href)}
                  >
                    <span className="index-num">{ch.num}</span>
                    <span className="index-label">{ch.label}</span>
                    <ArrowUpRight size={22} className="index-arrow" aria-hidden="true" />
                  </a>
                ))}
              </nav>

              <div className="index-foot">
                <p className="index-note">{hud.overlayNote}</p>
                <div className="index-ext-links">
                  <a href="/docs/">{hud.docsLink}</a>
                  <a href="/support.html">{hud.supportLabel}</a>
                  <a href="/privacy.html">{hud.privacyLabel}</a>
                  <a href={links.githubReleasesLatest} target="_blank" rel="noopener noreferrer">
                    {hud.releasesLabel}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating bottom-right Back to Top button (appears only after scrolling) */}
      <AnimatePresence>
        {showTop && !open ? (
          <motion.button
            type="button"
            className="floating-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={outro.backToTop}
            title={outro.backToTop}
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}
