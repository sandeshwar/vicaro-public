import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import {
  brand,
  docsData,
  landing,
  skipLabel,
  type DocGuide,
} from "../content";
import CustomCursor from "../components/CustomCursor";
import HudFrame from "../components/HudFrame";
import SiteFooter from "../components/SiteFooter";
import CodeBlock from "../components/CodeBlock";
import "./docs.css";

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
      ...(s.table ? [...s.table.headers, ...s.table.rows.flat()] : []),
    ]),
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((term) => hay.includes(term));
}

function GuideNavigation({ activeGuide }: { activeGuide: DocGuide }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const results = useMemo(() => {
    const matches = docsData.guides.filter((guide) => guideMatches(guide, search));
    const grouped = new Map<string, DocGuide[]>();
    for (const guide of matches) {
      const list = grouped.get(guide.category) ?? [];
      list.push(guide);
      grouped.set(guide.category, list);
    }
    return grouped;
  }, [search]);

  return (
    <nav className="guide-navigation" aria-label={docsData.guidesHeading}>
      <label className="guide-search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !search || e.nativeEvent.isComposing) return;
            const first = results.values().next().value?.[0];
            if (first) window.location.assign(`/docs/${first.id}/`);
          }}
          placeholder={docsData.searchPlaceholder}
          aria-label={docsData.searchPlaceholder}
        />
      </label>
      <select
        id="docs-select"
        className="guide-picker"
        aria-label={docsData.guidesHeading}
        value=""
        onChange={(e) => window.location.assign(`/docs/${e.target.value}/`)}
      >
        <option value="" disabled>{docsData.guidesHeading}</option>
        {docsData.guides.map((guide) => (
          <option key={guide.id} value={guide.id}>{guide.title}</option>
        ))}
      </select>
      <div className={search ? "guide-list is-filtered" : "guide-list"}>
        {results.size === 0 && <p role="status" className="docs-empty">{docsData.noResults}</p>}
        {Array.from(results, ([category, list]) => (
          <div className="docs-cat-group" key={category}>
            <p className="docs-cat-title">{category}</p>
            <ul>
              {list.map((guide) => (
                <li key={guide.id}>
                  <a
                    href={`/docs/${guide.id}/`}
                    className={guide.id === activeGuide.id ? "docs-nav-btn is-active" : "docs-nav-btn"}
                    aria-current={guide.id === activeGuide.id ? "page" : undefined}
                  >
                    {guide.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

export default function DocsPage({ initialGuideId }: { initialGuideId?: string }) {
  const { guides } = docsData;
  const route = initialGuideId ?? (typeof window !== "undefined" ? window.location.pathname.split("/")[2] : "");
  const guide = guides.find((item) => item.id === route);
  const activeGuide = guide ?? guides[0];
  const index = guides.indexOf(activeGuide);
  const prevGuide = guides[index - 1];
  const nextGuide = guides[index + 1];

  useEffect(() => {
    // The dev server shares one HTML shell. Production has a static page per guide.
    document.title = guide ? `${guide.title} | ${brand.name} ${landing.hud.docsLabel}` : docsData.meta.title;
    if (guide) return;
    const followLegacyLink = () => {
      const id = window.location.hash.slice(1);
      if (!id || document.getElementById(id)) return;
      const target = guides.find((item) => item.id === id);
      if (target) {
        window.location.replace(`/docs/${target.id}/`);
        return;
      }
      // Bookmarks made when Overview was the docs homepage include section fragments.
      const owner = guides.find((item) => item.sections.some((section) => section.id === id));
      if (owner) window.location.replace(`/docs/${owner.id}/${window.location.hash}`);
    };
    followLegacyLink();
    window.addEventListener("hashchange", followLegacyLink);
    return () => window.removeEventListener("hashchange", followLegacyLink);
  }, [guide, guides]);

  return (
    <div className="app-monument">
      <CustomCursor />
      <a className="skip-link" href="#main">{skipLabel}</a>
      <HudFrame isSubpage />

      <main id="main">
        <section className="subpage-hero">
          <div className="wrap">
            <p className="mono-stamp warm">
              {guide ? <a href="/docs/">{docsData.title}</a> : docsData.eyebrow}
            </p>
            <h1 className="subpage-title">{guide?.title ?? docsData.title}</h1>
            <p className="subpage-sub">{guide?.summary ?? docsData.subtitle}</p>
          </div>
        </section>

        <section className="section-daylight docs-body-section">
          <div className="wrap docs-grid">
            <GuideNavigation activeGuide={activeGuide} />
            <article className="docs-article">
              <div className="docs-sections">
                {activeGuide.sections.map((sec) => (
                  <section className="docs-sec" key={sec.id} id={sec.id}>
                    <h2>{sec.heading}</h2>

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
                          <CodeBlock key={cb.label} label={cb.label} code={cb.code} />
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
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
