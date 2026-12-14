import { useEffect, useRef } from "react";

const INTERACTIVE_TAGS = new Set(["a", "button", "summary"]);
const INPUT_TAGS = new Set(["input", "textarea"]);

function findAncestor(
  start: HTMLElement | null,
  test: (node: HTMLElement) => boolean,
): boolean {
  let node: HTMLElement | null = start;
  while (node) {
    if (test(node)) return true;
    node = node.parentElement;
  }
  return false;
}

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let visible = false;
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let rafId = 0;

    const setPos = (el: HTMLDivElement, x: number, y: number) => {
      el.style.setProperty("--cx", `${x}px`);
      el.style.setProperty("--cy", `${y}px`);
    };

    const show = () => {
      if (!visible) {
        visible = true;
        document.documentElement.classList.add("has-custom-cursor");
        dot.classList.add("is-visible");
        ring.classList.add("is-visible");
      }
    };

    const hide = () => {
      visible = false;
      dot.classList.remove("is-visible");
      ring.classList.remove("is-visible");
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        rx = mx;
        ry = my;
        show();
      }
      setPos(dot, mx, my);

      const el = document.elementFromPoint(mx, my) as HTMLElement | null;
      const onText = findAncestor(el, (n) => INPUT_TAGS.has(n.tagName.toLowerCase()));
      const onInteractive =
        !onText &&
        findAncestor(
          el,
          (n) =>
            INTERACTIVE_TAGS.has(n.tagName.toLowerCase()) ||
            n.getAttribute("role") === "tab" ||
            n.getAttribute("role") === "button",
        );
      const onLight =
        findAncestor(el, (n) => n.classList.contains("section-daylight")) &&
        !findAncestor(el, (n) => n.classList.contains("ledger-item") && n.classList.contains("is-open"));

      dot.classList.toggle("is-hidden-for-input", onText);
      ring.classList.toggle("is-hidden-for-input", onText);
      ring.classList.toggle("is-hover", onInteractive);
      dot.classList.toggle("is-hover", onInteractive);
      ring.classList.toggle("on-light", onLight);
    };

    const onDown = () => {
      ring.classList.add("is-down");
      dot.classList.add("is-down");
    };

    const onUp = () => {
      ring.classList.remove("is-down");
      dot.classList.remove("is-down");
    };

    const tick = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      setPos(ring, rx, ry);
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.addEventListener("mouseleave", hide);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", hide);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
