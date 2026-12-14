import { ArrowUp } from "lucide-react";
import { brand, landing } from "../content";
import { BrandMark, Reveal } from "./ui";

export default function SiteFooter({ compact = false }: { compact?: boolean }) {
  const { outro } = landing;

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className={`outro-footer${compact ? " is-compact" : ""}`}>
      {!compact ? (
        <div className="outro-stage">
          <div className="wrap outro-center">
            <Reveal>
              <h2 className="outro-title-centered">
                <span className="outro-line-bold">{outro.line1}</span>
                <em className="outro-line-serif">{outro.line2}</em>
              </h2>

              <div className="outro-pill-wrap">
                <a className="outro-pill-cta" href="/#install">
                  {outro.primaryCta}
                </a>
              </div>
            </Reveal>

            <div className="outro-wordmark-wrap" aria-hidden="true">
              <span className="outro-wordmark">{outro.wordmark}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="outro-compact-mark">
          <div className="wrap outro-center">
            <div className="outro-wordmark-wrap is-compact" aria-hidden="true">
              <span className="outro-wordmark">{outro.wordmark}</span>
            </div>
          </div>
        </div>
      )}

      <div className="outro-bar-wrap">
        <div className="wrap">
          <div className="outro-bar">
            <div className="outro-bar-left">
              <a className="hud-brand is-inline" href="/" aria-label={brand.name}>
                <BrandMark size={24} />
                <span className="hud-brand-word">{brand.name}</span>
              </a>
              <span className="outro-bar-meta">{outro.metaLine}</span>
            </div>

            <div className="outro-bar-right">
              <nav className="outro-bar-nav" aria-label="Footer">
                {outro.links.map((item) => (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>

              <button
                type="button"
                className="outro-top-btn"
                onClick={scrollTop}
                aria-label={outro.backToTop}
              >
                <ArrowUp size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
          </div>

          {!compact ? <p className="outro-micro-note">{outro.disclaimer}</p> : null}
        </div>
      </div>
    </footer>
  );
}
