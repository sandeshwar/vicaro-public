import { useEffect, useId, useRef, useState, type KeyboardEvent as KeyPress, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Archive,
  Cpu,
  FolderOpen,
  Globe,
  Info,
  KeyRound,
  LayoutDashboard,
  Plug,
  Smartphone,
  Store,
} from "lucide-react";

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <span
      className="brand-mark"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
        <rect
          x="0.5"
          y="0.5"
          width="31"
          height="31"
          rx="8.5"
          className="brand-mark-tile"
        />
        <path
          d="M9 10.5 16 22.5 23 10.5"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Rich({ html, className }: { html: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.42, delay: Math.min(delay, 0.14), ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  headingHtml,
  headingText,
  intro,
  id,
  dark = false,
}: {
  eyebrow: string;
  headingHtml?: string;
  headingText?: string;
  intro?: string;
  id?: string;
  dark?: boolean;
}) {
  return (
    <Reveal className={`section-header${dark ? " is-dark" : ""}`}>
      <p className="eyebrow-tag">{eyebrow}</p>
      <h2 id={id}>
        {headingHtml ? <Rich html={headingHtml} /> : headingText}
      </h2>
      {intro ? <p className="section-intro">{intro}</p> : null}
    </Reveal>
  );
}

export function SurfaceIcon({ name, size = 18 }: { name: string; size?: number }) {
  switch (name) {
    case "globe":
      return <Globe size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "layout":
      return <LayoutDashboard size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "smartphone":
      return <Smartphone size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "folder":
      return <FolderOpen size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "plug":
      return <Plug size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "cpu":
      return <Cpu size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "store":
      return <Store size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "key":
      return <KeyRound size={size} strokeWidth={1.7} aria-hidden="true" />;
    case "archive":
      return <Archive size={size} strokeWidth={1.7} aria-hidden="true" />;
    default:
      return <Globe size={size} strokeWidth={1.7} aria-hidden="true" />;
  }
}

/** Ties tabs to what they show. Arrow keys, Home and End move between them. */
export function useTabs(active: number, count: number, select: (idx: number) => void) {
  const id = useId();
  const onKeyDown = (event: KeyPress) => {
    const step = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: count - 1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (step + count) % count;
    select(next);
    document.getElementById(`${id}-tab-${next}`)?.focus({ preventScroll: true });
  };
  return {
    tab: (idx: number) => ({
      id: `${id}-tab-${idx}`,
      role: "tab" as const,
      "aria-selected": idx === active,
      "aria-controls": `${id}-panel`,
      tabIndex: idx === active ? 0 : -1,
      onKeyDown,
    }),
    panel: { id: `${id}-panel`, role: "tabpanel" as const, "aria-labelledby": `${id}-tab-${active}` },
  };
}

/** The button in the heading of a cell. All of the cell can be pressed (see .cell-toggle). */
export function CellToggle({
  open,
  controls,
  onToggle,
  children,
}: {
  open: boolean;
  controls: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="cell-toggle" aria-expanded={open} aria-controls={controls} onClick={onToggle}>
      {children}
    </button>
  );
}

export function InfoTip({
  label,
  children,
  tone = "dark",
  align = "left",
}: {
  label: string;
  children: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "right";
}) {
  const [pinned, setPinned] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const tipId = useId();

  /** Moves the text sideways if it would run off the screen. */
  const fit = () => {
    const box = wrapRef.current?.getBoundingClientRect(), tip = tipRef.current;
    if (!box || !tip) return;
    const edge = 12, left = align === "right" ? box.right - tip.offsetWidth : box.left;
    const over = left + tip.offsetWidth - (document.documentElement.clientWidth - edge);
    tip.style.setProperty("--shift", `${Math.max(edge - left, Math.min(0, -over))}px`);
  };

  useEffect(() => {
    if (!pinned) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPinned(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  return (
    <span
      ref={wrapRef}
      className={`info-tip is-${tone} align-${align}${pinned ? " is-open" : ""}`}
      onPointerEnter={fit}
      onFocus={fit}
    >
      <button
        type="button"
        className="info-tip-trigger"
        aria-expanded={pinned}
        aria-describedby={tipId}
        onClick={() => {
          fit();
          setPinned((v) => !v);
        }}
      >
        <Info size={13} strokeWidth={2.1} aria-hidden="true" />
        <span>{label}</span>
      </button>
      <span ref={tipRef} id={tipId} role="tooltip" className="info-tip-popover">
        {children}
      </span>
    </span>
  );
}
