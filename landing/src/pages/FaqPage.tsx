import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { faqHead, faqItems, landing, skipLabel } from "../content";
import CustomCursor from "../components/CustomCursor";
import HudFrame from "../components/HudFrame";
import SiteFooter from "../components/SiteFooter";
import { Rich } from "../components/ui";

function normalizeFaqHref(href: string): string {
  if (href.startsWith("#") && !href.startsWith("#faq-")) return `/${href}`;
  if (href === "support.html" || href.startsWith("support.html#")) return `/${href}`;
  if (href === "privacy.html" || href.startsWith("privacy.html#")) return `/${href}`;
  return href;
}

export default function FaqPage() {
  const { faq } = landing;
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash.startsWith("faq-")) {
        setTopic("all");
        setQuery("");
        setOpenId(hash);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqItems.filter((it) => {
      if (topic !== "all" && it.topic !== topic) return false;
      if (!q) return true;
      const plain = it.answerHtml.replace(/<[^>]+>/g, " ").toLowerCase();
      const text = `${it.question.toLowerCase()} ${plain}`;
      return q.split(/\s+/).every((term) => text.includes(term));
    });
  }, [query, topic]);

  return (
    <div className="app-monument">
      <CustomCursor />
      <a className="skip-link" href="#main">
        {skipLabel}
      </a>

      <HudFrame isSubpage />

      <main id="main">
        <section className="subpage-hero">
          <div className="wrap faq-heading">
            <div>
              <p className="mono-stamp warm">{faq.eyebrow}</p>
              <h1 className="subpage-title">{faqHead.headingHtml}</h1>
            </div>
            <label className="faq-input-wrap">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={faqHead.searchPlaceholder}
                aria-label={faqHead.searchPlaceholder}
              />
            </label>
          </div>
        </section>

        <section className="section-daylight docs-body-section" id="faq" aria-label={faqHead.headingHtml}>
          <div className="wrap legal-grid">
            <div className="faq-bar">
              <p className="docs-cat-title">{faq.topicsLabel}</p>
              <div className="faq-chip-row" role="group" aria-label={faq.topicsLabel}>
                {faq.topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="docs-nav-btn"
                    aria-pressed={topic === t.id}
                    onClick={() => setTopic(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="docs-article">
              {shown.length === 0 ? (
                <div className="faq-none">
                  <p role="status">{faqHead.noResults}</p>
                  <button type="button" onClick={() => { setTopic("all"); setQuery(""); }}>
                    {faq.resetLabel}
                  </button>
                </div>
              ) : (
                <div className="faq-rows">
                  {shown.map((it) => {
                    const isOpen = openId === it.id;
                    return (
                      <div className={`faq-row${isOpen ? " is-open" : ""}`} key={it.id} id={it.id}>
                        <button
                          type="button"
                          className="faq-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`${it.id}-panel`}
                          onClick={() => setOpenId(isOpen ? null : it.id)}
                        >
                          <span>{it.question}</span>
                          <Plus size={18} className="faq-plus" aria-hidden="true" />
                        </button>
                        <div
                          id={`${it.id}-panel`}
                          className={`faq-panel${isOpen ? " is-open" : ""}`}
                          inert={!isOpen}
                        >
                          <div className="faq-panel-inner">
                            <Rich html={it.answerHtml} />
                            {it.sources && it.sources.length > 0 ? (
                              <div className="faq-src-links">
                                {it.sources.map((s) => (
                                  <a key={`${s.label}-${s.href}`} href={normalizeFaqHref(s.href)}>
                                    {s.label}
                                  </a>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <a className="faq-support" href="/support.html">
                {faq.helpLink}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
