import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, BookOpen, Check, ChevronDown, Copy, FileCode2, Share2 } from "lucide-react";
import {
  brand,
  copiedLabel,
  copyLabel,
  cwsUrl,
  install,
  landing,
  links,
} from "../content";
import { InfoTip, Reveal, Rich } from "./ui";

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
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
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

type Platform = "mac" | "windows";

export default function InstallPlinth() {
  const { deploy } = landing;
  const [platform, setPlatform] = useState<Platform>("mac");

  useEffect(() => {
    if (/Win/i.test(navigator.userAgent)) setPlatform("windows");
  }, []);

  const [extStep, helperStep] = install.steps;
  const activeCmd = platform === "mac"
    ? (helperStep.macCommand ?? "").replace(/\\\n/g, " ")
    : (helperStep.windowsCommand ?? "");
  const activeScriptUrl = platform === "mac" ? links.installMacShell : links.installWindowsPowerShell;
  const activeScriptName = platform === "mac" ? "install.sh" : "install.ps1";

  const onSendToDesktop = async () => {
    const shareText = `Install Vicaro (${platform === "mac" ? "macOS" : "Windows"}):\n${activeCmd}\n\nhttps://vicaro.tech/#install`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Install Vicaro", text: shareText, url: "https://vicaro.tech/#install" });
        return;
      } catch {
        /* user dismissed share sheet or share unavailable; fall back to mailto */
      }
    }
    const subject = encodeURIComponent("Install Vicaro on my computer");
    const body = encodeURIComponent(shareText);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <section
      className="section-dark deploy-section"
      id="install"
      aria-labelledby="deploy-heading"
    >
      <span className="anchor-alias" id="pricing" aria-hidden="true" />
      <div className="wrap">
        {/* Top Monumental $0 + Value Bar */}
        <div className="deploy-hero-row">
          <Reveal className="deploy-head">
            <p className="mono-stamp warm">{deploy.eyebrow}</p>
            <h2 id="deploy-heading">
              <Rich html={deploy.headingHtml} />
            </h2>
            <p className="dark-intro">{deploy.sub}</p>
          </Reveal>

          <Reveal delay={0.08} className="deploy-price-box">
            <div className="deploy-price-top">
              <span className="deploy-figure">{deploy.figure}</span>
              <span className="deploy-unit">{deploy.unit}</span>
            </div>
            <p className="deploy-price-body">{deploy.pricingBody}</p>
            <details className="deploy-included-disclosure">
              <summary>
                <span>{deploy.includedLabel}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <ul className="deploy-included">
                {deploy.included.map((item) => (
                  <li key={item}>
                    <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </details>
            <p className="deploy-honest">{deploy.honestPricing}</p>
          </Reveal>
        </div>

        {/* Hub-First 3-Track Deployment Plinth */}
        <div className="deploy-tracks">
          {/* Track 01: Central Intelligence Hub (Helper) */}
          <div className="deploy-track">
            <div className="track-id">
              <span className="track-num">01</span>
              <h3>{deploy.step1Heading}</h3>
            </div>
            <div className="track-body">
              <p>{deploy.step1Body}</p>

              <div className="os-switch" role="group" aria-label="Platform">
                <button
                  type="button"
                  aria-pressed={platform === "mac"}
                  onClick={() => setPlatform("mac")}
                >
                  macOS
                </button>
                <button
                  type="button"
                  aria-pressed={platform === "windows"}
                  onClick={() => setPlatform("windows")}
                >
                  Windows
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={platform}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="os-pane"
                >
                  {platform === "mac" ? (
                    <>
                      <p className="cmd-caption">{helperStep.macLabel}</p>
                      <div className="term-bar">
                        <code>{helperStep.macCommand}</code>
                        <CopyBtn text={(helperStep.macCommand ?? "").replace(/\\\n/g, " ")} />
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="cmd-caption">{helperStep.windowsLabel}</p>
                      <div className="term-bar">
                        <code>{helperStep.windowsCommand}</code>
                        <CopyBtn text={helperStep.windowsCommand ?? ""} />
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="install-utility-row">
                <a
                  className="install-util-link"
                  href={activeScriptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileCode2 size={14} aria-hidden="true" />
                  <span>Inspect {activeScriptName}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  className="install-util-link"
                  onClick={() => { void onSendToDesktop(); }}
                >
                  <Share2 size={14} aria-hidden="true" />
                  <span>Send to desktop</span>
                </button>
              </div>

              <ol className="install-flow-strip" aria-label="What happens next">
                <li><strong>01</strong> Verifies SHA-256 checksum</li>
                <li><strong>02</strong> Adds menu bar / tray icon</li>
                <li><strong>03</strong> Opens <code>127.0.0.1:8792</code></li>
              </ol>

              {helperStep.details ? (
                <details className="track-details">
                  <summary>{helperStep.details.summary}</summary>
                  <ul>
                    {(helperStep.details.listHtml ?? []).map((x) => (
                      <li key={x}>
                        <Rich html={x} />
                      </li>
                    ))}
                  </ul>
                  {(helperStep.notesHtml ?? []).map((n) => (
                    <p className="track-note" key={n}>
                      <Rich html={n} />
                    </p>
                  ))}
                  {helperStep.details.previewLabel ? (
                    <p className="track-foot">{helperStep.details.previewLabel}</p>
                  ) : null}
                  {platform === "mac" && helperStep.details.dryRunCommand ? (
                    <div className="term-bar compact">
                      <code>{helperStep.details.dryRunCommand}</code>
                      <CopyBtn text={helperStep.details.dryRunCommand} />
                    </div>
                  ) : null}
                  {platform === "windows" && helperStep.details.dryRunCommandWin ? (
                    <div className="term-bar compact">
                      <code>{helperStep.details.dryRunCommandWin}</code>
                      <CopyBtn text={helperStep.details.dryRunCommandWin} />
                    </div>
                  ) : null}
                  {helperStep.details.scriptLinksHtml ? (
                    <p className="track-foot">
                      <Rich html={helperStep.details.scriptLinksHtml} />
                    </p>
                  ) : null}
                </details>
              ) : null}
            </div>
          </div>

          {/* Track 02: Open Web Command Center, Sign In & Pick a Model */}
          <div className="deploy-track">
            <div className="track-id">
              <span className="track-num">02</span>
              <h3>{deploy.step2Heading}</h3>
            </div>
            <div className="track-body">
              <p>
                <Rich html={deploy.step2BodyHtml} />
              </p>
              <div className="track-tip-row">
                <InfoTip label={deploy.signInNoteLabel} tone="dark">
                  {deploy.step2Note}
                </InfoTip>
              </div>
            </div>
          </div>

          {/* Track 03: Connect Modular Surfaces (Optional Chrome, Phone PWA, MCP, Files) */}
          <div className="deploy-track">
            <div className="track-id">
              <span className="track-num">03</span>
              <h3>{deploy.step3Heading}</h3>
            </div>
            <div className="track-body">
              <p>{deploy.step3Body}</p>
              <div className="track-actions">
                <a className="btn-vermilion" href="/docs/quickstart/">
                  <BookOpen size={16} aria-hidden="true" />
                  <span>{deploy.docsCta}</span>
                </a>
                <a
                  className="btn-ghost-dark"
                  href={cwsUrl("install")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{deploy.chromeCta}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              {extStep.details ? (
                <details className="track-details">
                  <summary>{extStep.details.summary}</summary>
                  <p>{extStep.details.intro}</p>
                  <ol>
                    {(extStep.details.listHtml ?? []).map((x) => (
                      <li key={x}>
                        <Rich html={x} />
                      </li>
                    ))}
                  </ol>
                  <p className="track-foot">{extStep.details.foot}</p>
                </details>
              ) : null}
            </div>
          </div>
        </div>

        <div className="deploy-foot-bar">
          <p className="deploy-help">
            <Rich html={install.helpLineHtml} />
          </p>
          <span className="deploy-version">{brand.version}</span>
        </div>
      </div>
    </section>
  );
}
