import CopyButton from "./CopyButton";
import { InstallUtilities, PlatformSwitch, usePlatform } from "./Platform";
import { ArrowUpRight, BookOpen, Check, ChevronDown } from "lucide-react";
import {
  brand,
  cwsUrl,
  install,
  landing,
  links,
} from "../content";
import { InfoTip, Reveal, Rich } from "./ui";

export default function InstallPlinth() {
  const { deploy } = landing;
  const { platform, isWin, cmd } = usePlatform();
  const [helperStep, , extStep] = install.steps;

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

              <PlatformSwitch />

              {isWin && (
                <div className="windows-downloads">
                  <a className="btn-vermilion" href={links.windowsInstallerX64}>
                    {deploy.downloadX64}
                  </a>
                  <a className="btn-ghost-dark" href={links.windowsInstallerArm64}>
                    {deploy.downloadArm}
                  </a>
                </div>
              )}

              <div className="os-pane">
                <p className="cmd-caption">{isWin ? deploy.powerShellAlternative : helperStep.macLabel}</p>
                <div className="term-bar">
                  <code>{cmd}</code>
                  <CopyButton key={cmd} text={cmd} />
                </div>
              </div>

              <InstallUtilities />

              <p className="install-verification">
                {deploy.verifyNote}{" "}
                <a href={links.githubReleasesLatest} target="_blank" rel="noopener noreferrer">
                  {deploy.releaseLink}
                </a>
              </p>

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
                      <CopyButton text={helperStep.details.dryRunCommand} />
                    </div>
                  ) : null}
                  {platform === "windows" && helperStep.details.dryRunCommandWin ? (
                    <div className="term-bar compact">
                      <code>{helperStep.details.dryRunCommandWin}</code>
                      <CopyButton text={helperStep.details.dryRunCommandWin} />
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
