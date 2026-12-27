import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LANDING_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(LANDING_DIR, "..");
const DIST_DIR = path.join(LANDING_DIR, "dist");
const SSR_DIR = path.join(LANDING_DIR, ".ssr-tmp");
const ORIGIN = "https://vicaro.tech";
const PUBLISHED_DATE = "2026-12-02";
const UPDATED_DATE = "2026-12-24";
const PRIVACY_DATE = "2026-11-29";
// The date that the policy itself shows.
const PRIVACY_UPDATED = "2026-12-26";
const OG_CACHE_VER = "20261219";

function versionedOg(url) {
  return `${url}?v=${OG_CACHE_VER}`;
}

const en = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "lang", "en.json"), "utf8"));

const GUIDE_TAGS = {
  "track-prices": ["Price Tracking", "Watchers", "Price Alerts"],
  "compare-vendors": ["Vendor Comparison", "Chrome", "Research"],
  "meeting-tasks": ["Meeting Notes", "Capture", "Task Management"],
  overview: ["Self-Hosted AI", "Local AI Assistant", "Rust Hub", "Personal Command Center"],
  quickstart: ["Vicaro Install", "macOS", "Windows", "Local AI Setup"],
  models: ["Ollama", "LM Studio", "mlx", "vLLM", "BYO Model", "QoS Scheduling"],
  workspaces: ["Workspace Isolation", "Encrypted Memory", "Charters", "Local AI"],
  automation: ["AI Watchers", "Daily Briefings", "Task DAG", "Local Automation"],
  governance: ["AI Approvals", "Autonomy Modes", "Connector Reversals", "AI Safety"],
  "phone-access": ["Phone PWA", "Tailscale", "Private Network", "Zero Cloud Relay"],
  "mcp-skills": ["Model Context Protocol", "vicaro-mcp", "ClawHub Skills", "OAuth 2.1"],
  plugins: ["Plugin Marketplace", "Connected Services", "Gmail", "Themes"],
  backups: ["Encrypted Backup", "Google Drive", "S3 Storage", "Recovery Code"],
  observability: ["SHA-256 Audit Ledger", "Causal Traces", "AI Observability"],
  "chrome-surface": ["Chrome Extension", "Browser Automation", "Local AI"],
};

function stripHtml(html = "") {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8209;/g, "-")
    .replace(/\s*\u2014\s*/g, ", ")
    .replace(/\u2013/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function clampSocial(text = "", maxLen = 155) {
  const clean = stripHtml(text);
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastPeriod = cut.lastIndexOf(". ");
  if (lastPeriod >= Math.floor(maxLen * 0.62)) {
    return cut.slice(0, lastPeriod + 1);
  }
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "")}...`;
}

function escAttr(s = "") {
  return s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function jsonLdScript(graph) {
  const payload = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2)
    .replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${payload}\n</script>`;
}

function orgNode() {
  return {
    "@type": "Organization",
    "@id": `${ORIGIN}/#organization`,
    name: "Vicaro",
    url: `${ORIGIN}/`,
    logo: {
      "@type": "ImageObject",
      url: `${ORIGIN}/icon-512.png`,
      width: 512,
      height: 512,
    },
    sameAs: [
      "https://github.com/sandeshwar/vicaro-public",
      "https://x.com/vicaroai",
      "https://x.com/ssandeshwar",
      "https://chromewebstore.google.com/detail/vicaro-beta/inemnoeadlodgmheeijooeknmladelok",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@creativeducks.com",
      contactType: "customer support",
    },
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": `${ORIGIN}/#website`,
    url: `${ORIGIN}/`,
    name: "Vicaro",
    inLanguage: "en",
    dateModified: UPDATED_DATE,
    publisher: { "@id": `${ORIGIN}/#organization` },
  };
}

function softwareNode() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${ORIGIN}/#software`,
    name: "Vicaro",
    applicationCategory: "ProductivityApplication",
    applicationSubCategory: "Self-hosted personal AI assistant and operational command center",
    operatingSystem: "macOS 13.5+ (arm64, x86_64), Windows 10/11 (x86_64, arm64)",
    softwareVersion: "1.6.0",
    datePublished: PUBLISHED_DATE,
    dateModified: UPDATED_DATE,
    description: en.landing.meta.description,
    url: `${ORIGIN}/`,
    downloadUrl: `${ORIGIN}/#install`,
    softwareHelp: `${ORIGIN}/docs/`,
    image: `${ORIGIN}/og.png`,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free to install. Bring your own local model (Ollama, LM Studio, mlx, vLLM), Anthropic Claude API, or OpenAI-compatible API key.",
    },
    featureList: [
      "Self-hosted Rust central intelligence hub (Vicaro Hub 1.6) and live-pushed local Web Command Center at 127.0.0.1:8792 with Light/Dark themes, 7 configurable accent colors, centralized motion toggle, and ⌘K command palette",
      "Chats with collapsible reasoning traces, live tool call outputs, code blocks, markdown tables, drag-and-drop image attachments, Deep Research and Web Search modes",
      "Multi-step Missions with planning, check-ins, metrics, and pause/resume alongside a wide 4-column Kanban Work board, projects, goals, per-agent tool scopes, and one-click delegation",
      "Strictly isolated workspaces with 20+ custom icons and colors, encrypted hybrid memory (graph, FTS5, cosine) with local Model2Vec semantic search, Capture inbox, and Charters",
      "Watchers (monitors) with shadow dry-runs, honest sleep-gap coverage reporting, QoS compute classes (P0 to P3), and opt-in reconciled daily briefings",
      "Five explicit autonomy modes, DOM-bound exact-argument approval cards, Needs You urgency lanes, declared connector reversals, causal traces, and SHA-256 hash-chained JSONL audit ledger",
      "Installable Phone PWA over private Wi-Fi or Tailscale HTTPS via one-use QR code with computer-controlled device approval authority and multi-device coordination",
      "Opt-in folder-scoped local files and shell, two-way MCP (vicaro-mcp for 9 AI IDEs plus external stdio and Streamable HTTP OAuth 2.1 servers), and SHA-256 verified ClawHub skills",
      "Background-first execution that delegates to the optional Chrome extension (75+ live browser tools inside your existing signed-in Chrome profile) only when a live browser session is required",
    ],
    publisher: { "@id": `${ORIGIN}/#organization` },
  };
}

function homeGraph() {
  return [
    orgNode(),
    websiteNode(),
    softwareNode(),
    {
      "@type": "WebPage",
      "@id": `${ORIGIN}/#webpage`,
      url: `${ORIGIN}/`,
      name: en.landing.meta.title,
      description: en.landing.meta.description,
      inLanguage: "en",
      datePublished: PUBLISHED_DATE,
      dateModified: UPDATED_DATE,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${ORIGIN}/#software` },
      mainEntity: { "@id": `${ORIGIN}/#software` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${ORIGIN}/og.png`,
        width: 1200,
        height: 630,
      },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [".hero-headline", ".hero-lede", ".manifesto-display"],
      },
    },
    {
      "@type": "HowTo",
      "@id": `${ORIGIN}/#howto-install`,
      name: "How to install Vicaro on macOS or Windows",
      description: "Install Vicaro Hub (the local Rust hub), open your local Command Center, connect your model, and pair optional surfaces.",
      totalTime: "PT2M",
      tool: [
        { "@type": "HowToTool", name: "macOS 13.5+ or Windows 10/11" },
        { "@type": "HowToTool", name: "Local model (Ollama, LM Studio, mlx, vLLM) or OpenAI-compatible API" },
      ],
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: en.landing.deploy.step1Heading,
          text: `${en.landing.deploy.step1Body} macOS: curl -fsSL https://vicaro.tech/install.sh | sh. Windows PowerShell: irm https://vicaro.tech/install.ps1 | iex.`,
          url: `${ORIGIN}/#install`,
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: en.landing.deploy.step2Heading,
          text: stripHtml(en.landing.deploy.step2BodyHtml),
          url: `${ORIGIN}/#install`,
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: en.landing.deploy.step3Heading,
          text: en.landing.deploy.step3Body,
          url: `${ORIGIN}/docs/quickstart/`,
        },
      ],
    },
  ];
}

function faqGraph() {
  const faqEntities = en.home.faq.items.map((item) => ({
    "@type": "Question",
    name: stripHtml(item.question),
    acceptedAnswer: {
      "@type": "Answer",
      text: stripHtml(item.answerHtml),
    },
  }));

  return [
    orgNode(),
    websiteNode(),
    {
      "@type": "FAQPage",
      "@id": `${ORIGIN}/faq.html#faq`,
      url: `${ORIGIN}/faq.html`,
      name: "FAQ | Vicaro",
      description: en.home.faq.sub,
      inLanguage: "en",
      datePublished: PUBLISHED_DATE,
      dateModified: UPDATED_DATE,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${ORIGIN}/#software` },
      mainEntity: faqEntities,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Vicaro", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "FAQ", item: `${ORIGIN}/faq.html` },
      ],
    },
  ];
}

function injectHeadMeta(
  html,
  {
    title,
    socialTitle = title,
    description,
    socialDescription = clampSocial(description, 155),
    canonical,
    ogType = "website",
    ogImage = `${ORIGIN}/og.png`,
    ogImageAlt = "Vicaro: Self-hosted personal AI assistant and local Rust command center",
    updatedDate = UPDATED_DATE,
    publishedDate = PUBLISHED_DATE,
    articleSection,
    articleTags = [],
    slackMeta = [],
    graph,
  },
) {
  const out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escAttr(description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${escAttr(canonical)}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "")
    .replace(/<meta property="og:[^"]+" content="[^"]*">\s*/g, "")
    .replace(/<meta property="article:[^"]+" content="[^"]*">\s*/g, "")
    .replace(/<meta name="twitter:[^"]+" content="[^"]*">\s*/g, "")
    .replace(/<meta name="robots" content="[^"]*">\s*/g, "")
    .replace(/<meta name="author" content="[^"]*">\s*/g, "")
    .replace(/<meta name="application-name" content="[^"]*">\s*/g, "")
    .replace(/<meta name="apple-mobile-web-app-title" content="[^"]*">\s*/g, "")
    .replace(/<meta name="pinterest-rich-pin" content="[^"]*">\s*/g, "")
    .replace(/<link rel="alternate" type="text\/markdown"[^>]*>\s*/g, "");

  const updatedIso = `${updatedDate}T00:00:00Z`;
  const publishedIso = `${publishedDate}T00:00:00Z`;
  const ogImageVersioned = versionedOg(ogImage);

  const headInject = [
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
    `<meta name="author" content="Vicaro">`,
    `<meta name="application-name" content="Vicaro">`,
    `<meta name="apple-mobile-web-app-title" content="Vicaro">`,
    `<meta name="pinterest-rich-pin" content="true">`,
    // OpenGraph (Facebook, LinkedIn, Threads, WhatsApp, iMessage, Discord, Slack, Telegram, Reddit, Bluesky, Pinterest)
    `<meta property="og:title" content="${escAttr(socialTitle)}">`,
    `<meta property="og:description" content="${escAttr(socialDescription)}">`,
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:url" content="${escAttr(canonical)}">`,
    `<meta property="og:site_name" content="Vicaro">`,
    `<meta property="og:updated_time" content="${updatedIso}">`,
    `<meta property="og:image" content="${escAttr(ogImageVersioned)}">`,
    `<meta property="og:image:secure_url" content="${escAttr(ogImageVersioned)}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${escAttr(ogImageAlt)}">`,
  ];

  // Article metadata (LinkedIn, Facebook, Threads, Telegram, Pinterest)
  if (ogType === "article") {
    headInject.push(`<meta property="article:published_time" content="${publishedIso}">`);
    headInject.push(`<meta property="article:modified_time" content="${updatedIso}">`);
    headInject.push(`<meta property="article:author" content="https://x.com/ssandeshwar">`);
    headInject.push(`<meta property="article:publisher" content="${ORIGIN}/">`);
    if (articleSection) {
      headInject.push(`<meta property="article:section" content="${escAttr(articleSection)}">`);
    }
    for (const tag of articleTags) {
      headInject.push(`<meta property="article:tag" content="${escAttr(tag)}">`);
    }
  }

  // X (Twitter) + Slack rich unfurl tags
  headInject.push(
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:site" content="@vicaroai">`,
    `<meta name="twitter:creator" content="@ssandeshwar">`,
    `<meta name="twitter:domain" content="vicaro.tech">`,
    `<meta name="twitter:url" content="${escAttr(canonical)}">`,
    `<meta name="twitter:title" content="${escAttr(socialTitle)}">`,
    `<meta name="twitter:description" content="${escAttr(socialDescription)}">`,
    `<meta name="twitter:image" content="${escAttr(ogImageVersioned)}">`,
    `<meta name="twitter:image:alt" content="${escAttr(ogImageAlt)}">`,
  );

  slackMeta.slice(0, 2).forEach(([label, value], idx) => {
    const n = idx + 1;
    headInject.push(`<meta name="twitter:label${n}" content="${escAttr(label)}">`);
    headInject.push(`<meta name="twitter:data${n}" content="${escAttr(value)}">`);
  });

  headInject.push(
    `<link rel="alternate" type="text/markdown" title="Vicaro LLM Summary" href="${ORIGIN}/llms.txt">`,
    `<link rel="alternate" type="text/markdown" title="Vicaro Complete Documentation for LLMs" href="${ORIGIN}/llms-full.txt">`,
    jsonLdScript(graph),
  );

  return out.replace("</head>", `${headInject.join("\n")}\n</head>`);
}

function injectRootHtml(html, rendered) {
  return html.replace('<div id="root"></div>', `<div id="root">${rendered}</div>`);
}

function buildRobotsTxt() {
  const botBlock = (agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /auth/\n`;
  const aiBots = [
    "Googlebot",
    "Google-Extended",
    "Bingbot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "Claude-SearchBot",
    "Claude-User",
    "ClaudeBot",
    "PerplexityBot",
    "Perplexity-User",
    "DuckAssistBot",
    "Applebot",
    "Applebot-Extended",
    "MistralAI-User",
  ];
  const socialBots = [
    "Twitterbot",
    "facebookexternalhit",
    "Facebot",
    "Meta-ExternalAgent",
    "LinkedInBot",
    "Slackbot-LinkExpanding",
    "Discordbot",
    "WhatsApp",
    "TelegramBot",
    "Pinterestbot",
    "Redditbot",
    "Cardyb",
  ];
  return [
    "# Vicaro (https://vicaro.tech)",
    "# Search, AI answer, and social link preview crawlers are welcome across marketing, docs, privacy, and support.",
    "",
    botBlock("*"),
    "# Explicit Search & AI Grounding Crawlers",
    ...aiBots.map(botBlock),
    "# Explicit Social Media Link Preview Crawlers",
    ...socialBots.map(botBlock),
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
}

function buildSitemapXml() {
  const urls = [
    { loc: `${ORIGIN}/`, lastmod: UPDATED_DATE, changefreq: "weekly", priority: "1.0" },
    { loc: `${ORIGIN}/docs/`, lastmod: UPDATED_DATE, changefreq: "weekly", priority: "0.9" },
    ...en.docs.guides.map((g) => ({
      loc: `${ORIGIN}/docs/${g.id}/`,
      lastmod: UPDATED_DATE,
      changefreq: "weekly",
      priority: "0.85",
    })),
    { loc: `${ORIGIN}/faq.html`, lastmod: UPDATED_DATE, changefreq: "monthly", priority: "0.8" },
    { loc: `${ORIGIN}/support.html`, lastmod: UPDATED_DATE, changefreq: "monthly", priority: "0.7" },
    { loc: `${ORIGIN}/privacy.html`, lastmod: PRIVACY_UPDATED, changefreq: "yearly", priority: "0.5" },
    { loc: `${ORIGIN}/meta-data-deletion.html`, lastmod: PRIVACY_UPDATED, changefreq: "yearly", priority: "0.3" },
  ];

  const rows = urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

function buildLlmsTxt() {
  const guideLines = en.docs.guides.map(
    (g) => `- [${g.title}](${ORIGIN}/docs/${g.id}/): ${g.summary}`,
  );
  return [
    "# Vicaro",
    "",
    `> ${en.landing.meta.description}`,
    "",
    "## Core Facts",
    "",
    "- Category: Self-hosted personal AI assistant and operational command center (not just a Chrome extension).",
    "- Architecture: One local Rust hub (Vicaro Hub at 127.0.0.1:8792) owning encrypted SQLite state, isolated workspaces, hybrid memory, watchers, schedules, QoS compute classes, causal traces, and a SHA-256 hash-chained audit ledger.",
    "- Platforms: macOS 13.5+ (arm64, x86_64) and Windows 10/11 (x86_64, arm64). Linux packaging exists in repo; release tarballs pending.",
    "- Pricing: $0 (free to install). Bring your own model (local models via Ollama, LM Studio, mlx, or vLLM run free on your hardware; OpenAI-compatible cloud APIs bill directly through your chosen provider with zero Vicaro markup).",
    "- Licensing: Closed source, self-hosted.",
    "- Data Privacy: Vicaro does not relay pages, files or chats. It collects no telemetry. Configured models and connected tools can receive task data. Firebase Authentication verifies Google or email sign-in. The optional Connect with Vicaro service handles sign-in and token exchange.",
    "- Honest Trade-offs: Runs locally while your computer is awake (does not run while laptop sleeps; logs exact sleep gaps and coalesces catch-up on wake). Uses explicit local policy and DOM-bound approvals rather than a trained vendor prompt-injection classifier.",
    "",
    "## Install",
    "",
    "- macOS (Terminal): `curl -fsSL https://vicaro.tech/install.sh | sh`",
    "- Windows (PowerShell): `irm https://vicaro.tech/install.ps1 | iex`",
    "- Local Web Command Center: `http://127.0.0.1:8792` (opened from the macOS menu bar or Windows system tray).",
    "- Optional Chrome surface: https://chromewebstore.google.com/detail/vicaro-beta/inemnoeadlodgmheeijooeknmladelok",
    "",
    "## Documentation",
    "",
    `- [Documentation Hub](${ORIGIN}/docs/): Full searchable operator manual.`,
    ...guideLines,
    "",
    "## Complete Reference & Support",
    "",
    `- [Full Markdown Corpus for LLMs](${ORIGIN}/llms-full.txt): Single-file complete documentation, trade-offs, and FAQ.`,
    `- [Home](${ORIGIN}/): Product overview, live console showcase, data sovereignty X-ray, comparison, and setup.`,
    `- [FAQ](${ORIGIN}/faq.html): Honest answers on setup, models, privacy, safety, and pricing.`,
    `- [Support](${ORIGIN}/support.html): Troubleshooting Vicaro Hub connection, models, permissions, and uninstall.`,
    `- [Privacy Policy](${ORIGIN}/privacy.html): Exact data flow, permissions, and local storage details.`,
    "- [GitHub Releases](https://github.com/sandeshwar/vicaro-public/releases): Release binaries and SHA-256 checksums.",
    "- Support & security contact: hello@creativeducks.com",
    "",
  ].join("\n");
}

function buildLlmsFullTxt() {
  const out = [
    "# Vicaro: Complete Product Specification & Operator Manual",
    "",
    `Canonical URL: ${ORIGIN}/`,
    `Last updated: ${UPDATED_DATE}`,
    "",
    en.landing.meta.description,
    "",
    "## Pricing & Licensing",
    "",
    `- Price: ${en.landing.deploy.figure} (${en.landing.deploy.unit})`,
    `- Details: ${en.landing.deploy.pricingBody}`,
    `- License note: ${en.landing.deploy.honestPricing}`,
    "",
    "## Connected Surfaces (Shipped Today)",
    "",
    ...en.landing.xray.surfaces.map((s) => `- **${s.title}:** ${s.body}`),
    "",
    "## Three Exact Data Paths",
    "",
    ...en.landing.xray.lenses.map(
      (l) => `- **${l.label} (${l.endpoint}):** ${l.headline} ${l.detail}`,
    ),
    "",
    `Identity disclosure: ${en.landing.xray.authDisclosure}`,
    "",
    "## Where Vicaro Wins vs. Honest Trade-Offs",
    "",
    "### Where Vicaro Wins Decisively",
    ...en.landing.honesty.wins.map((w) => `- **${w.title}:** ${w.body}`),
    "",
    "### Where Cloud Agents Win (Honest Trade-Offs)",
    ...en.landing.honesty.limits.map((l) => `- **${l.title}:** ${l.body}`),
    "",
    "## Explicitly Labeled Roadmap (Not Claimed as Shipped Today)",
    "",
    ...en.landing.honesty.roadmap.map((r) => `- **${r.num} ${r.title}:** ${r.body}`),
    "",
    "## Complete Operator Documentation",
    "",
  ];

  for (const g of en.docs.guides) {
    out.push(`### ${g.title} (${ORIGIN}/docs/${g.id}/)`);
    out.push(`Category: ${g.category} | Status: ${g.status}`);
    out.push("");
    out.push(g.summary);
    out.push("");
    for (const s of g.sections) {
      out.push(`#### ${s.heading}`);
      for (const p of s.paragraphs ?? []) out.push(p);
      for (const b of s.bullets ?? []) out.push(`- ${b}`);
      for (const cb of s.codeBlocks ?? []) {
        out.push(`**${cb.label}:**`);
        out.push("```");
        out.push(cb.code);
        out.push("```");
      }
      if (s.table) {
        out.push(`| ${s.table.headers.join(" | ")} |`);
        out.push(`| ${s.table.headers.map(() => "---").join(" | ")} |`);
        for (const r of s.table.rows) out.push(`| ${r.join(" | ")} |`);
      }
      if (s.callout) out.push(`Note: ${s.callout}`);
      out.push("");
    }
  }

  out.push("## Frequently Asked Questions");
  out.push("");
  for (const item of en.home.faq.items) {
    out.push(`### ${stripHtml(item.question)}`);
    out.push(stripHtml(item.answerHtml));
    out.push("");
  }

  return out.join("\n").replace(/\s*\u2014\s*/g, ", ").replace(/\u2013/g, "-");
}

async function main() {
  // 1. Build SSR bundle with Vite
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  execFileSync(
    process.execPath,
    [path.join(LANDING_DIR, "node_modules/vite/bin/vite.js"), "build", "--ssr", "src/ssr.tsx", "--outDir", ".ssr-tmp"],
    { cwd: LANDING_DIR, stdio: "inherit" },
  );

  const ssrEntry = fs.readdirSync(SSR_DIR).find((f) => f.startsWith("ssr") && f.endsWith(".js"));
  if (!ssrEntry) throw new Error("SSR output bundle not found");
  const ssr = await import(pathToFileURL(path.join(SSR_DIR, ssrEntry)).href);

  // 2. Prerender Home (dist/index.html)
  const homeTpl = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
  const homeHtml = injectRootHtml(
    injectHeadMeta(homeTpl, {
      title: en.landing.meta.title,
      socialTitle: "Vicaro | Personal AI Command Center on Your Machine",
      description: en.landing.meta.description,
      socialDescription:
        "Self-hosted personal AI hub on macOS & Windows. Isolated workspaces, encrypted memory, Watchers, Phone PWA, two-way MCP, and optional Chrome tools. Free.",
      canonical: `${ORIGIN}/`,
      ogType: "website",
      ogImage: `${ORIGIN}/og.png`,
      ogImageAlt: "Vicaro: Chatbots talk. Vicaro executes. Self-hosted personal AI command center on your machine ($0).",
      slackMeta: [
        ["Price", "$0 (BYO Local or API Model)"],
        ["Platforms", "macOS 13.5+ & Windows 10/11"],
      ],
      graph: homeGraph(),
    }),
    ssr.renderHome(),
  );
  fs.writeFileSync(path.join(DIST_DIR, "index.html"), homeHtml, "utf8");

  // 3. Prerender the docs hub and each guide.
  const docsTpl = fs.readFileSync(path.join(DIST_DIR, "docs", "index.html"), "utf8");
  const docsOgImg = `${ORIGIN}/og/docs.png`;
  const guideImage = (id) => {
    const image = `og/docs-${id}.png`;
    return fs.existsSync(path.join(DIST_DIR, image)) ? `${ORIGIN}/${image}` : docsOgImg;
  };
  const docsHubGraph = [
    orgNode(),
    websiteNode(),
    {
      "@type": "CollectionPage",
      "@id": `${ORIGIN}/docs/#webpage`,
      url: `${ORIGIN}/docs/`,
      name: en.docs.meta.title,
      description: en.docs.meta.description,
      inLanguage: "en",
      datePublished: PUBLISHED_DATE,
      dateModified: UPDATED_DATE,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: docsOgImg,
        width: 1200,
        height: 630,
      },
      hasPart: en.docs.guides.map((g) => ({
        "@type": "TechArticle",
        name: g.title,
        description: g.summary,
        url: `${ORIGIN}/docs/${g.id}/`,
        image: guideImage(g.id),
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Vicaro", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Documentation", item: `${ORIGIN}/docs/` },
      ],
    },
  ];
  fs.writeFileSync(
    path.join(DIST_DIR, "docs", "index.html"),
    injectRootHtml(
      injectHeadMeta(docsTpl, {
        title: en.docs.meta.title,
        socialTitle: "Vicaro Documentation | Self-Hosted AI Operator Manual",
        description: en.docs.meta.description,
        socialDescription:
          "Set up Vicaro Hub, choose a model and try step-by-step guides to tracking prices, comparing vendors and turning notes into tasks.",
        canonical: `${ORIGIN}/docs/`,
        ogType: "website",
        ogImage: docsOgImg,
        ogImageAlt: "Vicaro Operator Manual",
        slackMeta: [
          ["Guides", String(en.docs.guides.length)],
          ["Runtime", "Local Rust Hub (127.0.0.1:8792)"],
        ],
        graph: docsHubGraph,
      }),
      ssr.renderDocs(),
    ),
    "utf8",
  );

  for (const guide of en.docs.guides) {
    const dir = path.join(DIST_DIR, "docs", guide.id);
    fs.mkdirSync(dir, { recursive: true });
    const guideTitle = `${guide.title} | Vicaro Docs`;
    const guideUrl = `${ORIGIN}/docs/${guide.id}/`;
    const guideOgImg = guideImage(guide.id);
    const guideGraph = [
      orgNode(),
      websiteNode(),
      {
        "@type": "TechArticle",
        "@id": `${guideUrl}#article`,
        headline: guide.title,
        description: guide.summary,
        articleSection: guide.category,
        inLanguage: "en",
        datePublished: PUBLISHED_DATE,
        dateModified: UPDATED_DATE,
        url: guideUrl,
        image: {
          "@type": "ImageObject",
          url: guideOgImg,
          width: 1200,
          height: 630,
        },
        author: { "@id": `${ORIGIN}/#organization` },
        publisher: { "@id": `${ORIGIN}/#organization` },
        isPartOf: { "@id": `${ORIGIN}/#website` },
        about: { "@id": `${ORIGIN}/#software` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Vicaro", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Documentation", item: `${ORIGIN}/docs/` },
          { "@type": "ListItem", position: 3, name: guide.title, item: guideUrl },
        ],
      },
    ];
    fs.writeFileSync(
      path.join(dir, "index.html"),
      injectRootHtml(
        injectHeadMeta(docsTpl, {
          title: guideTitle,
          socialTitle: guideTitle,
          description: guide.summary,
          socialDescription: clampSocial(guide.summary, 155),
          canonical: guideUrl,
          ogType: "article",
          ogImage: guideOgImg,
          ogImageAlt: guideOgImg === docsOgImg ? "Vicaro Operator Manual" : `${guide.title} | Vicaro Docs`,
          articleSection: guide.category,
          articleTags: GUIDE_TAGS[guide.id] ?? ["Vicaro", "Self-Hosted AI"],
          slackMeta: [
            ["Section", guide.category],
            guide.example ? ["Feature", guide.status] : ["Status", `${guide.status} (v1.6.0)`],
          ],
          graph: guideGraph,
        }),
        ssr.renderDocs(guide.id),
      ),
      "utf8",
    );
  }

  // 4. Prerender FAQ (dist/faq.html)
  const faqTpl = fs.readFileSync(path.join(DIST_DIR, "faq.html"), "utf8");
  fs.writeFileSync(
    path.join(DIST_DIR, "faq.html"),
    injectRootHtml(
      injectHeadMeta(faqTpl, {
        title: "FAQ | Vicaro",
        socialTitle: "Vicaro FAQ | Setup, models and privacy",
        description: en.home.faq.sub,
        socialDescription: clampSocial(en.home.faq.sub, 155),
        canonical: `${ORIGIN}/faq.html`,
        ogImage: `${ORIGIN}/og/faq.png`,
        ogImageAlt: "Vicaro FAQ: Honest answers about self-hosted setup, local and cloud models, privacy, safety modes, and pricing.",
        slackMeta: [
          ["Answers", `${en.home.faq.items.length} Questions`],
          ["Price", "$0 (BYO Model)"],
        ],
        graph: faqGraph(),
      }),
      ssr.renderFaq(),
    ),
    "utf8",
  );

  // 5. Prerender Privacy (dist/privacy.html)
  const privacyTpl = fs.readFileSync(path.join(DIST_DIR, "privacy.html"), "utf8");
  const privacyOgImg = `${ORIGIN}/og/privacy.png`;
  const privacyDesc = stripHtml(en.privacy.hero.lede);
  const privacyGraph = [
    orgNode(),
    websiteNode(),
    {
      "@type": "WebPage",
      "@id": `${ORIGIN}/privacy.html#webpage`,
      url: `${ORIGIN}/privacy.html`,
      name: "Privacy | Vicaro",
      description: privacyDesc,
      inLanguage: "en",
      datePublished: PRIVACY_DATE,
      dateModified: PRIVACY_UPDATED,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: privacyOgImg,
        width: 1200,
        height: 630,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Vicaro", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Privacy", item: `${ORIGIN}/privacy.html` },
      ],
    },
  ];
  fs.writeFileSync(
    path.join(DIST_DIR, "privacy.html"),
    injectRootHtml(
      injectHeadMeta(privacyTpl, {
        title: "Privacy | Vicaro",
        socialTitle: "Vicaro privacy | Local storage and data sharing",
        description: privacyDesc,
        socialDescription: clampSocial(privacyDesc, 155),
        canonical: `${ORIGIN}/privacy.html`,
        ogImage: privacyOgImg,
        ogImageAlt: "Vicaro privacy policy and data controls",
        updatedDate: PRIVACY_UPDATED,
        publishedDate: PRIVACY_DATE,
        slackMeta: [
          ["Chat storage", "Local"],
          ["Telemetry", "Zero Analytics"],
        ],
        graph: privacyGraph,
      }),
      ssr.renderPrivacy(),
    ),
    "utf8",
  );

  // The page that Meta links to for people who want their data removed.
  const deletionUrl = `${ORIGIN}/meta-data-deletion.html`;
  const deletionTitle = "Remove Facebook and Instagram data | Vicaro";
  const deletionDesc = stripHtml(en.metaDeletion.hero.lede);
  fs.writeFileSync(
    path.join(DIST_DIR, "meta-data-deletion.html"),
    injectRootHtml(
      injectHeadMeta(fs.readFileSync(path.join(DIST_DIR, "meta-data-deletion.html"), "utf8"), {
        title: deletionTitle,
        description: deletionDesc,
        canonical: deletionUrl,
        ogImage: privacyOgImg,
        ogImageAlt: "Vicaro privacy policy and data controls",
        updatedDate: PRIVACY_UPDATED,
        publishedDate: PRIVACY_UPDATED,
        graph: [
          orgNode(),
          websiteNode(),
          {
            "@type": "WebPage",
            "@id": `${deletionUrl}#webpage`,
            url: deletionUrl,
            name: deletionTitle,
            description: deletionDesc,
            inLanguage: "en",
            datePublished: PRIVACY_UPDATED,
            dateModified: PRIVACY_UPDATED,
            isPartOf: { "@id": `${ORIGIN}/#website` },
          },
        ],
      }),
      ssr.renderMetaDeletion(),
    ),
    "utf8",
  );

  // 6. Prerender Support (dist/support.html)
  const supportTpl = fs.readFileSync(path.join(DIST_DIR, "support.html"), "utf8");
  const supportOgImg = `${ORIGIN}/og/support.png`;
  const supportDesc = stripHtml(en.support.hero.lede);
  const supportGraph = [
    orgNode(),
    websiteNode(),
    {
      "@type": "WebPage",
      "@id": `${ORIGIN}/support.html#webpage`,
      url: `${ORIGIN}/support.html`,
      name: "Support | Vicaro",
      description: supportDesc,
      inLanguage: "en",
      datePublished: PUBLISHED_DATE,
      dateModified: UPDATED_DATE,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: supportOgImg,
        width: 1200,
        height: 630,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Vicaro", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Support", item: `${ORIGIN}/support.html` },
      ],
    },
  ];
  fs.writeFileSync(
    path.join(DIST_DIR, "support.html"),
    injectRootHtml(
      injectHeadMeta(supportTpl, {
        title: "Support | Vicaro",
        socialTitle: "Vicaro Support | Vicaro Hub, Models & Troubleshooting",
        description: supportDesc,
        socialDescription: clampSocial(supportDesc, 155),
        canonical: `${ORIGIN}/support.html`,
        ogImage: supportOgImg,
        ogImageAlt: "Vicaro Support: Troubleshooting guide for Vicaro Hub, model endpoints, permissions, and uninstall.",
        slackMeta: [
          ["Local Hub", "127.0.0.1:8792"],
          ["Contact", "hello@creativeducks.com"],
        ],
        graph: supportGraph,
      }),
      ssr.renderSupport(),
    ),
    "utf8",
  );

  // 7. Generate SEO/AEO/GEO/Social discovery artifacts into dist/ AND repo root
  const robotsTxt = buildRobotsTxt();
  const sitemapXml = buildSitemapXml();
  const llmsTxt = buildLlmsTxt();
  const llmsFullTxt = buildLlmsFullTxt();

  for (const [filename, content] of [
    ["robots.txt", robotsTxt],
    ["sitemap.xml", sitemapXml],
    ["llms.txt", llmsTxt],
    ["llms-full.txt", llmsFullTxt],
  ]) {
    fs.writeFileSync(path.join(DIST_DIR, filename), content, "utf8");
    fs.writeFileSync(path.join(REPO_ROOT, filename), content, "utf8");
  }

  // Cleanup temp SSR directory
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  console.log(
    `SSG prerendered ${en.docs.guides.length + 6} HTML routes + bespoke OG metadata + robots.txt, sitemap.xml, llms.txt, llms-full.txt (${(llmsFullTxt.length / 1024).toFixed(1)} KB).`,
  );
}

main().catch((err) => {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
