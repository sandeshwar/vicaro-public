import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Keep full sections in the static HTML. On phones, preserve direct links into a chapter.
export default function CompactSection({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const section = ref.current!;
    const compact = window.matchMedia("(max-width: 680px)");
    const sync = () => {
      const target = document.getElementById(location.hash.slice(1));
      section.open = !compact.matches || section.contains(target);
    };
    sync();
    compact.addEventListener("change", sync);
    return () => compact.removeEventListener("change", sync);
  }, []);

  return (
    <details ref={ref} className="compact-section" open>
      <summary>
        <span className="wrap">{title}<ChevronDown size={18} aria-hidden="true" /></span>
      </summary>
      {children}
    </details>
  );
}
