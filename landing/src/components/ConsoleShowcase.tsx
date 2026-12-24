import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Moon, Sun } from "lucide-react";
import { landing } from "../content";
import { Reveal, Rich, useTabs } from "./ui";

type ConsoleTheme = "dark" | "light";

export default function ConsoleShowcase() {
  const { showcase } = landing;
  const [activeIdx, setActiveIdx] = useState(0);
  const [theme, setTheme] = useState<ConsoleTheme>("dark");

  const active = showcase.items[activeIdx] ?? showcase.items[0];
  const imgSrc = `/showcase/${active.id}-${theme}.webp`;
  const imgAlt = theme === "dark" ? active.altDark : active.altLight;
  const tabs = useTabs(activeIdx, showcase.items.length, setActiveIdx);

  return (
    <section
      className="section-daylight showcase-section"
      id="console"
      aria-labelledby="showcase-heading"
    >
      <div className="wrap">
        <Reveal className="showcase-head">
          <p className="mono-stamp accent">{showcase.eyebrow}</p>
          <h2 id="showcase-heading">
            <Rich html={showcase.headingHtml} />
          </h2>
          <p className="daylight-intro">{showcase.intro}</p>
        </Reveal>

        <div className="showcase-controls">
          <div className="showcase-tabs" role="tablist" aria-label={showcase.eyebrow}>
            {showcase.items.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  {...tabs.tab(idx)}
                  className={`showcase-tab${selected ? " is-active" : ""}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <span className="showcase-tab-num">{item.num}</span>
                  <span className="showcase-tab-label">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="showcase-theme-switch" role="group" aria-label="Console preview theme">
            <button
              type="button"
              className={theme === "dark" ? "is-active" : undefined}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme("dark")}
            >
              <Moon size={13} aria-hidden="true" />
              <span>{showcase.themeDarkLabel}</span>
            </button>
            <button
              type="button"
              className={theme === "light" ? "is-active" : undefined}
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
            >
              <Sun size={13} aria-hidden="true" />
              <span>{showcase.themeLightLabel}</span>
            </button>
          </div>
        </div>

        <div {...tabs.panel}>
          <Reveal delay={0.06} className={`showcase-frame${theme === "light" ? " is-light" : ""}`}>
            <div className="showcase-chrome">
              <div className="showcase-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <code className="showcase-url">http://127.0.0.1:8792/{active.route}</code>
              <span className="showcase-live-badge">{showcase.liveBadge}</span>
            </div>

            <div className="showcase-stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`${active.id}-${theme}`}
                  src={imgSrc}
                  alt={imgAlt}
                  width={1600}
                  height={956}
                  loading={activeIdx === 0 && theme === "dark" ? "eager" : "lazy"}
                  decoding="async"
                  className="showcase-img"
                  initial={{ opacity: 0, scale: 0.992 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.996 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                />
              </AnimatePresence>
            </div>
          </Reveal>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              className="showcase-caption"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="showcase-caption-copy">
                <h3>{active.title}</h3>
                <p>{active.caption}</p>
              </div>
              <ul className="showcase-highlights">
                {active.highlights.map((h) => (
                  <li key={h}>
                    <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="showcase-stats">
          {showcase.stats.map((st) => (
            <div className="showcase-stat" key={st.label}>
              <span className="showcase-stat-value">{st.value}</span>
              <span className="showcase-stat-label">{st.label}</span>
            </div>
          ))}
        </div>

        {/* Keep semantic descriptions available for non-JS crawlers */}
        <ul className="sr-only" aria-hidden="true">
          {showcase.items.map((item) => (
            <li key={`seo-${item.id}`}>
              {item.title}: {item.caption} {item.highlights.join(". ")}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
