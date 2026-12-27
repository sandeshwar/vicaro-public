import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, FileCode2, Share2 } from "lucide-react";
import { landing, links } from "../content";
import "./install.css";

type Platform = "mac" | "windows";
const PlatformContext = createContext<{
  platform: Platform;
  setPlatform: (platform: Platform) => void;
} | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [platform, setPlatform] = useState<Platform>("mac");
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("platform");
    if (shared === "mac" || shared === "windows") setPlatform(shared);
    else if (/Windows/i.test(navigator.userAgent)) setPlatform("windows");
  }, []);

  return (
    <PlatformContext.Provider value={{ platform, setPlatform }}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) throw new Error("missing platform provider");
  const isWin = context.platform === "windows";
  return { ...context, isWin, cmd: isWin ? landing.hero.winCmd : landing.hero.macCmd };
}

export function PlatformSwitch({ compact = false }: { compact?: boolean }) {
  const { platform, setPlatform } = usePlatform();
  return (
    <div className={compact ? "hero-os-toggle" : "os-switch"} role="group" aria-label="Platform">
      {(["mac", "windows"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={platform === value}
          className={platform === value ? "is-active" : undefined}
          onClick={() => setPlatform(value)}
        >
          {value === "mac" ? "macOS" : "Windows"}
        </button>
      ))}
    </div>
  );
}

export function InstallUtilities() {
  const { isWin, platform } = usePlatform();
  const { deploy } = landing;

  const onSendToDesktop = async () => {
    const url = new URL(links.homePage);
    url.searchParams.set("platform", platform);
    url.hash = "install";
    const title = deploy.shareTitle;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: url.href });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.code === DOMException.ABORT_ERR) return;
      }
    }
    window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url.href)}`;
  };

  return (
    <div className="install-utility-row">
      <a
        className="install-util-link"
        href={isWin ? links.installWindowsPowerShell : links.installMacShell}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FileCode2 size={14} aria-hidden="true" />
        <span>{isWin ? deploy.inspectWin : deploy.inspectMac}</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </a>
      <button type="button" className="install-util-link" onClick={onSendToDesktop}>
        <Share2 size={14} aria-hidden="true" />
        <span>{deploy.sendLabel}</span>
      </button>
    </div>
  );
}
