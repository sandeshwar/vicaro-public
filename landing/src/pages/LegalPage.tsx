import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  cleanText,
  docsData,
  skipLabel,
  type LegalBlock,
  type LegalPageData,
} from "../content";
import CustomCursor from "../components/CustomCursor";
import HudFrame from "../components/HudFrame";
import SiteFooter from "../components/SiteFooter";
import { Rich } from "../components/ui";
import CodeBlock from "../components/CodeBlock";

function normalizeHref(href: string): string {
  if (href.startsWith("index.html#")) return `/${href.slice("index.html".length)}`;
  if (href === "index.html") return "/";
  if (href === "privacy.html" || href === "support.html") return `/${href}`;
  return href;
}

function fixHtmlLinks(html: string): string {
  const rootPrefix = "index.html";
  return cleanText(html)
    .split(`${rootPrefix}#`)
    .join("/#")
    .split(`"${"privacy.html"}"`)
    .join(`"/${"privacy.html"}"`)
    .split(`"${"support.html"}"`)
    .join(`"/${"support.html"}"`);
}

function RenderBlock({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className="docs-p">
          <Rich html={fixHtmlLinks(block.html)} />
        </p>
      );
    case "summary":
    case "callout":
      return (
        <div className="docs-callout">
          <Rich html={fixHtmlLinks(block.html)} />
        </div>
      );
    case "ul":
      return (
        <ul className="docs-ul">
          {block.items.map((item) => (
            <li key={item}>
              <Rich html={fixHtmlLinks(item)} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="docs-ol">
          {block.items.map((item) => (
            <li key={item}>
              <Rich html={fixHtmlLinks(item)} />
            </li>
          ))}
        </ol>
      );
    case "code":
      return <CodeBlock label={block.label} code={block.code} id={block.id} />;
    case "cta": {
      const href = normalizeHref(block.href);
      const external = href.startsWith("http");
      return (
        <div className="legal-cta-row">
          <a
            className="btn-vermilion"
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
          >
            <span>{cleanText(block.label)}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      );
    }
    case "contactBand":
      return (
        <div className="legal-contact-band">
          <h3>{cleanText(block.heading)}</h3>
          <p>{cleanText(block.body)}</p>
          <div className="legal-contact-ctas">
            {block.ctas.map((c) => {
              const href = normalizeHref(c.href);
              const external = href.startsWith("http");
              return (
                <a
                  key={c.label}
                  className="btn-vermilion"
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  <span>{cleanText(c.label)}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      );
    default:
      return null;
  }
}

function Contents({ items }: { items: LegalPageData["toc"] }) {
  const links = (
    <ul className="legal-toc">
      {items.map((item) => (
        <li key={item.anchor}>
          <a href={`#${item.anchor}`}>{cleanText(item.label)}</a>
        </li>
      ))}
    </ul>
  );

  return (
    <nav className="legal-nav" aria-label={docsData.onThisPage}>
      <div className="docs-sidebar">
        <p className="docs-cat-title">{docsData.onThisPage}</p>
        {links}
      </div>
      <details
        className="legal-picker"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary>{docsData.onThisPage}<ChevronDown size={17} aria-hidden="true" /></summary>
        {links}
      </details>
    </nav>
  );
}

export default function LegalPage({ data }: { data: LegalPageData }) {
  return (
    <div className="app-monument">
      <CustomCursor />
      <a className="skip-link" href="#main">
        {skipLabel}
      </a>

      <HudFrame isSubpage />

      <main id="main">
        <section className="subpage-hero">
          <div className="wrap">
            <p className="mono-stamp warm">{cleanText(data.hero.eyebrow)}</p>
            <h1 className="subpage-title">{cleanText(data.hero.heading)}</h1>
            <p className="subpage-sub">{cleanText(data.hero.lede)}</p>
            {data.hero.lastUpdated ? (
              <p className="subpage-meta">{cleanText(data.hero.lastUpdated)}</p>
            ) : null}
          </div>
        </section>

        <section className="section-daylight docs-body-section">
          <div className="wrap legal-grid">
            <Contents items={data.toc} />

            <article className="docs-article">
              {data.introSummaryHtml ? (
                <div className="docs-callout is-top">
                  <Rich html={fixHtmlLinks(data.introSummaryHtml)} />
                </div>
              ) : null}

              <div className="docs-sections">
                {data.sections.map((sec) => (
                  <section className="docs-sec" tabIndex={-1} key={sec.id} id={sec.id}>
                    {sec.heading ? <h2>{cleanText(sec.heading)}</h2> : null}
                    {sec.blocks.map((block, idx) => (
                      <RenderBlock key={`${sec.id}-${idx}`} block={block} />
                    ))}
                  </section>
                ))}
              </div>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
