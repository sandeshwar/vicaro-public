import enJson from "../../lang/en.json";

export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  answerHtml: string;
  sources?: { label: string; href: string }[];
}

export interface InstallStep {
  step: string;
  heading: string;
  body?: string;
  bodyHtml?: string;
  cta?: string;
  note?: string;
  macLabel?: string;
  macCommand?: string;
  windowsLabel?: string;
  windowsCta?: string;
  windowsArmNoteHtml?: string;
  windowsCommand?: string;
  notesHtml?: string[];
  details?: {
    summary: string;
    intro?: string;
    listHtml?: string[];
    foot?: string;
    previewLabel?: string;
    dryRunCommand?: string;
    dryRunCommandWin?: string;
    scriptLinksHtml?: string;
  };
}

export interface FooterData {
  productHeading: string;
  resourcesHeading: string;
  notesHeading: string;
  resourcesLinks: { label: string; href: string }[];
  notesLinksHome: { label: string; href: string }[];
  copyright: string;
}

export interface ShiftBridge {
  id: "bridge";
  num: string;
  tag: string;
  headlineHtml: string;
  body: string;
  bullets: string[];
  diagram: {
    title: string;
    nodes: { code: string; label: string; sub: string }[];
  };
}

export interface ShiftChronograph {
  id: "chronograph";
  num: string;
  tag: string;
  headlineHtml: string;
  body: string;
  bullets: string[];
  honesty: string;
  diagram: {
    title: string;
    gapDuration: string;
    gapLabel: string;
    events: { time: string; kind: "ok" | "info" | "gap" | "warn"; label: string }[];
  };
}

export interface ShiftVault {
  id: "vault";
  num: string;
  tag: string;
  headlineHtml: string;
  body: string;
  bullets: string[];
  honesty: string;
  diagram: {
    title: string;
    spaces: { name: string; rule: string; wall: string }[];
    approvalTitle: string;
    approvalMeta: string;
    modes: string[];
    hash: string;
  };
}

export type ShiftItem = ShiftBridge | ShiftChronograph | ShiftVault;
export type LensId = "local" | "phone" | "api";

export interface ShowcaseItem {
  id: "chats" | "work" | "workspaces" | "settings" | "automation";
  num: string;
  label: string;
  route: string;
  title: string;
  caption: string;
  highlights: string[];
  altDark: string;
  altLight: string;
}

export interface ShowcaseData {
  expand: string;
  previous: string;
  next: string;
  eyebrow: string;
  headingHtml: string;
  intro: string;
  themeDarkLabel: string;
  themeLightLabel: string;
  liveBadge: string;
  items: ShowcaseItem[];
  stats: { value: string; label: string }[];
}

export interface XRayLens {
  id: LensId;
  num: string;
  label: string;
  endpoint: string;
  headline: string;
  detail: string;
  metrics: { k: string; v: string }[];
  zones: { machine: string; lan: string; cloud: string };
}

export interface Landing {
  meta: { title: string; description: string };
  hud: {
    installCta: string;
    docsLabel: string;
    indexLabel: string;
    closeLabel: string;
    overlayKicker: string;
    overlayNote: string;
    chapters: { num: string; label: string; href: string }[];
    docsLink: string;
    supportLabel: string;
    privacyLabel: string;
    releasesLabel: string;
  };
  hero: {
    stamp: string;
    line1: string;
    line2Lead: string;
    line2Accent: string;
    lede: string;
    primaryCta: string;
    cmdLabelMac: string;
    cmdLabelWin: string;
    macCmd: string;
    winCmd: string;
    watchCue: string;
    canvasOrigin: string;
    canvasBoundary: string;
    pillars: string[];
    previews: {
      id: "chats" | "work" | "automation";
      num: string;
      label: string;
      route: string;
      note: string;
    }[];
  };
  examples: { eyebrow: string; heading: string; setup: string; quickstart: string };
  showcase: ShowcaseData;
  shifts: {
    eyebrow: string;
    illustrativeBadge: string;
    detailsLabel: string;
    honestyLabel: string;
    items: ShiftItem[];
  };
  manifesto: {
    eyebrow: string;
    line1: string;
    line2: string;
    indexEyebrow: string;
    indexSub: string;
    requestLabel: string;
    outcomeLabel: string;
    boundaryLabel: string;
    jobs: { num: string; tag: string; title: string; request: string; outcome: string; guardrail: string }[];
  };
  xray: {
    eyebrow: string;
    headingHtml: string;
    intro: string;
    lenses: XRayLens[];
    zoneLabels: { machine: string; lan: string; cloud: string };
    surfacesHeading: string;
    shippedBadge: string;
    authLabel: string;
    surfaces: { icon: string; title: string; body: string }[];
    authDisclosure: string;
  };
  honesty: {
    eyebrow: string;
    headingHtml: string;
    intro: string;
    winsTitle: string;
    wins: { title: string; body: string }[];
    limitsTitle: string;
    limits: { title: string; body: string }[];
    matrixSummary: string;
    columns: string[];
    rows: { label: string; vicaro: string; cloud: string; browsers: string; extensions: string }[];
    roadmapEyebrow: string;
    roadmapHeadingHtml: string;
    roadmapIntro: string;
    roadmapBadge: string;
    roadmap: { num: string; title: string; body: string }[];
  };
  deploy: {
    eyebrow: string;
    headingHtml: string;
    sub: string;
    figure: string;
    unit: string;
    pricingBody: string;
    includedLabel: string;
    signInNoteLabel: string;
    included: string[];
    honestPricing: string;
    verifyNote: string;
    releaseLink: string;
    shareTitle: string;
    sendLabel: string;
    inspectMac: string;
    inspectWin: string;
    downloadX64: string;
    downloadArm: string;
    powerShellAlternative: string;
    step1Heading: string;
    step1Body: string;
    step2Heading: string;
    step2BodyHtml: string;
    step2Note: string;
    step3Heading: string;
    step3Body: string;
    chromeCta: string;
    docsCta: string;
  };
  faq: {
    eyebrow: string;
    topicsLabel: string;
    resetLabel: string;
    helpLink: string;
    topics: { id: string; label: string }[];
  };
  outro: {
    line1: string;
    line2: string;
    primaryCta: string;
    wordmark: string;
    metaLine: string;
    links: { label: string; href: string }[];
    backToTop: string;
    disclaimer: string;
  };
}

export interface DocSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  codeBlocks?: { label: string; code: string }[];
  table?: { headers: string[]; rows: string[][] };
  callout?: string;
}

export interface DocGuide {
  id: string;
  example?: boolean;
  category: string;
  title: string;
  status: string;
  summary: string;
  sections: DocSection[];
}

export interface DocsData {
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  noResults: string;
  onThisPage: string;
  backHome: string;
  guidesHeading: string;
  guides: DocGuide[];
}

export type LegalBlock =
  | { type: "p"; html: string }
  | { type: "summary"; html: string }
  | { type: "callout"; html: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; id?: string; label: string; code: string }
  | { type: "cta"; href: string; label: string }
  | { type: "contactBand"; heading: string; body: string; ctas: { href: string; label: string }[] };

export interface LegalPageData {
  hero: { eyebrow: string; heading: string; lede: string; lastUpdated?: string };
  toc: { anchor: string; label: string }[];
  introSummaryHtml?: string;
  sections: { id: string; heading?: string; blocks: LegalBlock[] }[];
}

interface EnFile {
  landing: Landing;
  docs: DocsData;
  privacy: LegalPageData;
  metaDeletion: LegalPageData;
  support: LegalPageData;
  links: Record<string, string>;
  brand: { name: string; version: string; shortDescription: string };
  global: { footer: FooterData; skipToContent?: string; copyButton?: string; copiedButton?: string; copyFailedButton: string };
  home: {
    install: {
      kicker: string;
      heading: string;
      sub: string;
      steps: InstallStep[];
      helpLineHtml: string;
    };
    faq: {
      kicker: string;
      headingHtml: string;
      sub: string;
      searchPlaceholder: string;
      noResults: string;
      items: FaqItem[];
    };
  };
}

const en = enJson as unknown as EnFile;

export const landing = en.landing;
export const docsData = en.docs;
export const privacyData = en.privacy;
export const metaDeletionData = en.metaDeletion;
export const supportData = en.support;
export const links = en.links;
export const brand = en.brand;
export const footerData = en.global.footer;
export const install = en.home.install;
export const faqItems = en.home.faq.items;
export const faqHead = {
  kicker: en.home.faq.kicker,
  headingHtml: en.home.faq.headingHtml,
  sub: en.home.faq.sub,
  searchPlaceholder: en.home.faq.searchPlaceholder,
  noResults: en.home.faq.noResults,
};
export const copyLabel = en.global.copyButton ?? "Copy";
export const copyFailedLabel = en.global.copyFailedButton;
export const copiedLabel = en.global.copiedButton ?? "Copied";
export const skipLabel = en.global.skipToContent ?? "Skip to content";

export function cwsUrl(placement: string): string {
  return `${links.chromeWebStore}?utm_source=website&utm_medium=${placement}`;
}

export function cleanText(s: string): string {
  return s.replace(/\s*\u2014\s*/g, ", ").replace(/\u2013/g, "-");
}
