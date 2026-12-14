import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { faqHead, faqItems, landing } from "../content";
import { Reveal, Rich } from "./ui";
import SiteFooter from "./SiteFooter";

export default function FaqAndOutro() {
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
      return it.question.toLowerCase().includes(q) || plain.includes(q);
    });
  }, [query, topic]);

  return (
    <>
      <section className="section-daylight faq-section" id="faq" aria-labelledby="faq-heading">
        <div className="wrap faq-container">
          <Reveal className="faq-head">
            <p className="mono-stamp accent">{faq.eyebrow}</p>
            <h2 id="faq-heading">
              <Rich html={faqHead.headingHtml} />
            </h2>
            <p className="daylight-intro">{faqHead.sub}</p>
          </Reveal>

          <div className="faq-bar">
            <label className="faq-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={faqHead.searchPlaceholder}
                aria-label={faqHead.searchPlaceholder}
              />
            </label>

            <div className="faq-chip-row" role="group" aria-label="FAQ topics">
              {faq.topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={topic === t.id ? "faq-chip is-active" : "faq-chip"}
                  aria-pressed={topic === t.id}
                  onClick={() => setTopic(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="faq-none">{faqHead.noResults}</p>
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
                    {/* Always in semantic HTML DOM so non-JS search & AI crawlers index every FAQ answer */}
                    <div
                      id={`${it.id}-panel`}
                      className={`faq-panel${isOpen ? " is-open" : ""}`}
                      aria-hidden={!isOpen}
                    >
                      <div className="faq-panel-inner">
                        <Rich html={it.answerHtml} />
                        {it.sources && it.sources.length > 0 ? (
                          <div className="faq-src-links">
                            {it.sources.map((s) => (
                              <a key={`${s.label}-${s.href}`} href={s.href}>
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
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
