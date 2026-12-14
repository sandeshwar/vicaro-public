import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Search } from "lucide-react";
import {
  copiedLabel,
  copyLabel,
  docsData,
  skipLabel,
  type DocGuide,
} from "../content";
import CustomCursor from "../components/CustomCursor";
import HudFrame from "../components/HudFrame";
import SiteFooter from "../components/SiteFooter";

function DocCopyBtn({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard may be unavailable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      className={`plinth-copy${copied ? " is-copied" : ""}`}
      onClick={onCopy}
      aria-live="polite"
    >
      {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

function guideMatches(guide: DocGuide, q: string): boolean {
  if (!q) return true;
  const hay = [
    guide.title,
    guide.category,
    guide.summary,
    ...guide.sections.flatMap((s) => [
      s.heading,
      ...(s.paragraphs ?? []),
      ...(s.bullets ?? []),
      s.callout ?? "",
      ...(s.codeBlocks ?? []).flatMap((c) => [c.label, c.code]),
      ...(s.table ? s.table.rows.flat() : []),
    ]),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function guideFromLocation(guides: DocGuide[], fallbackId?: string): string {
  if (typeof window !== "undefined") {
    const parts = window.location.pathname.split("/").filter(Boolean);
    if (parts[0] === "docs" && parts[1] && guides.some((g) => g.id === parts[1])) {
      return parts[1];
    }
    const hash = window.location.hash.replace("#", "");
    if (guides.some((g) => g.id === hash)) {
      return hash;
    }
  }
  if (fallbackId && guides.some((g) => g.id === fallbackId)) {
    return fallbackId;
  }
  return guides[0].id;
}

export default function DocsPage({ initialGuideId }: { initialGuideId?: string }) {
  const { guides } = docsData;
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>(() =>
    guideFromLocation(guides, initialGuideId),
  );

  useEffect(() => {
    const sync = () => {
      const next = guideFromLocation(guides, initialGuideId);
      setActiveId(next);
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [guides, initialGuideId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => guideMatches(g, q));
  }, [guides, query]);

  const activeGuide =
    filtered.find((g) => g.id === activeId) ?? filtered[0] ?? guides[0];

  const grouped = useMemo(() => {
    const map = new Map<string, DocGuide[]>();
    for (const g of filtered) {
      const list = map.get(g.category) ?? [];
      list.push(g);
      map.set(g.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const activeIdx = guides.findIndex((g) => g.id === activeGuide.id);
  const prevGuide = activeIdx > 0 ? guides[activeIdx - 1] : null;
  const nextGuide = activeIdx < guides.length - 1 ? guides[activeIdx + 1] : null;

  const selectGuide = (id: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setActiveId(id);
    const guide = guides.find((g) => g.id === id);
    if (guide) {
      document.title = `${guide.title} | ${docsData.meta.title}`;
    }
    window.history.pushState(null, "", `/docs/${id}/`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-monument">
      <CustomCursor />
      <a className="skip-link" href="#main">
        {skipLabel}
      </a>

      <HudFrame isSubpage />

      <main id="main">
        {/* Obsidian Docs Masthead */}
        <section className="subpage-hero">
          <div className="wrap">
            <p className="mono-stamp warm">{docsData.eyebrow}</p>
            <h1 className="subpage-title">{docsData.title}</h1>
            <p className="subpage-sub">{docsData.subtitle}</p>

            <label className="docs-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={docsData.searchPlaceholder}
                aria-label={docsData.searchPlaceholder}
              />
            </label>
          </div>
        </section>

        {/* Swiss Daylight 3-Column Documentation Workbench */}
        <section className="section-daylight docs-body-section">
          <div className="wrap">
            {/* Compact Mobile Guide Picker */}
            <div className="docs-mobile-picker">
              <label className="docs-mobile-label" htmlFor="docs-select">
                {docsData.guidesHeading}
              </label>
              <select
                id="docs-select"
                className="docs-select"
                value={activeGuide.id}
                onChange={(e) => selectGuide(e.target.value)}
              >
                {filtered.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.category}: {g.title}
                  </option>
                ))}
              </select>
            </div>

            {filtered.length === 0 ? (
              <p className="docs-empty">{docsData.noResults}</p>
            ) : (
              <div className="docs-grid">
                {/* Left Sidebar Navigation (crawlable real <a> links for SEO/AEO) */}
                <aside className="docs-sidebar" aria-label="Primary">
                  {grouped.map(([cat, list]) => (
                    <div className="docs-cat-group" key={cat}>
                      <p className="docs-cat-title">{cat}</p>
                      <ul>
                        {list.map((g) => (
                          <li key={g.id}>
                            <a
                              href={`/docs/${g.id}/`}
                              className={`docs-nav-btn${g.id === activeGuide.id ? " is-active" : ""}`}
                              aria-current={g.id === activeGuide.id ? "page" : undefined}
                              onClick={(e) => selectGuide(g.id, e)}
                            >
                              <span>{g.title}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </aside>

                {/* Center Editorial Reading Column */}
                <article className="docs-article">
                  <div className="docs-article-head">
                    <span className="mono-stamp accent">{activeGuide.category}</span>
                    <span className="docs-status-pill">{activeGuide.status}</span>
                  </div>

                  <h2 className="docs-h1">{activeGuide.title}</h2>
                  <p className="docs-summary">{activeGuide.summary}</p>

                  <div className="docs-sections">
                    {activeGuide.sections.map((sec) => (
                      <section className="docs-sec" key={sec.id} id={sec.id}>
                        <h3>{sec.heading}</h3>

                        {(sec.paragraphs ?? []).map((p) => (
                          <p className="docs-p" key={p}>
                            {p}
                          </p>
                        ))}

                        {sec.bullets && sec.bullets.length > 0 ? (
                          <ul className="docs-ul">
                            {sec.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        ) : null}

                        {sec.codeBlocks && sec.codeBlocks.length > 0 ? (
                          <div className="docs-codes">
                            {sec.codeBlocks.map((cb) => (
                              <div className="docs-code-card" key={cb.label}>
                                <div className="docs-code-head">
                                  <span>{cb.label}</span>
                                  <DocCopyBtn code={cb.code} />
                                </div>
                                <pre>
                                  <code>{cb.code}</code>
                                </pre>
                              </div>
                            ))}
                          </div>
                        ) : null}

                        {sec.table ? (
                          <div className="docs-table-wrap">
                            <table className="docs-table">
                              <thead>
                                <tr>
                                  {sec.table.headers.map((h) => (
                                    <th scope="col" key={h}>
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {sec.table.rows.map((row, ri) => (
                                  <tr key={ri}>
                                    {row.map((cell, ci) =>
                                      ci === 0 ? (
                                        <th scope="row" key={ci}>
                                          {cell}
                                        </th>
                                      ) : (
                                        <td key={ci}>{cell}</td>
                                      ),
                                    )}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : null}

                        {sec.callout ? (
                          <div className="docs-callout">{sec.callout}</div>
                        ) : null}
                      </section>
                    ))}
                  </div>

                  {/* Prev / Next Guide Pagination */}
                  <div className="docs-pager">
                    {prevGuide ? (
                      <a
                        href={`/docs/${prevGuide.id}/`}
                        className="docs-pager-btn"
                        onClick={(e) => selectGuide(prevGuide.id, e)}
                      >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>{prevGuide.title}</span>
                      </a>
                    ) : (
                      <a className="docs-pager-btn" href="/">
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>{docsData.backHome}</span>
                      </a>
                    )}

                    {nextGuide ? (
                      <a
                        href={`/docs/${nextGuide.id}/`}
                        className="docs-pager-btn is-next"
                        onClick={(e) => selectGuide(nextGuide.id, e)}
                      >
                        <span>{nextGuide.title}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </article>

                {/* Right On-This-Page Outline */}
                <aside className="docs-outline" aria-label={docsData.onThisPage}>
                  <p className="docs-cat-title">{docsData.onThisPage}</p>
                  <ul>
                    {activeGuide.sections.map((sec) => (
                      <li key={sec.id}>
                        <a href={`#${sec.id}`}>{sec.heading}</a>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
