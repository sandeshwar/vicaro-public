import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Cpu, FolderOpen, Globe, LayoutDashboard, Plug, Smartphone } from "lucide-react";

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
    default:
      return <Globe size={size} strokeWidth={1.7} aria-hidden="true" />;
  }
}
