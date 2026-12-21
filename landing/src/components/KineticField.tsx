import { useEffect, useRef } from "react";
import { landing } from "../content";

const rgba = (r: number, g: number, b: number, a: number) =>
  ["rgba(", r, ",", g, ",", b, ",", a, ")"].join("");

export default function KineticField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const monoFamily = getComputedStyle(document.documentElement)
      .getPropertyValue("--mono")
      .trim() || "monospace";
    const { canvasOrigin, canvasBoundary } = landing.hero;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;
    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (width === 0 || height === 0) return;
      targetX = (e.clientX / width - 0.5) * 38;
      targetY = (e.clientY / height - 0.5) * 28;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      smoothX += (targetX - smoothX) * 0.055;
      smoothY += (targetY - smoothY) * 0.055;

      const isCompact = width < 720;
      const cx = (isCompact ? width * 0.78 : width * 0.7) + smoothX * 0.55;
      const cy = (isCompact ? height * 0.3 : height * 0.44) + smoothY * 0.55;
      const baseR = Math.min(width, height) * (isCompact ? 0.38 : 0.34);

      const step = isCompact ? 56 : 72;
      ctx.strokeStyle = rgba(232, 242, 242, 0.04);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (width % step) * 0.5; x < width; x += step) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, height);
      }
      for (let y = (height % step) * 0.5; y < height; y += step) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(width, Math.round(y) + 0.5);
      }
      ctx.stroke();

      ctx.strokeStyle = rgba(232, 242, 242, 0.08);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();

      const diag = Math.max(width, height) * 0.7;
      ctx.strokeStyle = rgba(232, 242, 242, 0.035);
      ctx.beginPath();
      ctx.moveTo(cx - diag, cy - diag);
      ctx.lineTo(cx + diag, cy + diag);
      ctx.moveTo(cx - diag, cy + diag);
      ctx.lineTo(cx + diag, cy - diag);
      ctx.stroke();

      // Soft breathing telemetry pulse expanding from the local hub origin.
      const pulsePhase = (t * 0.24) % 1;
      const pulseR = baseR * 0.14 + pulsePhase * baseR * 1.18;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(45, 212, 191, (1 - pulsePhase) * 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();

      const radii = [baseR * 0.44, baseR * 0.78, baseR * 1.12, baseR * 1.48];
      radii.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 1
            ? rgba(45, 212, 191, 0.34)
            : idx === 2
              ? rgba(232, 242, 242, 0.12)
              : rgba(232, 242, 242, 0.065);
        ctx.lineWidth = idx === 1 ? 1.25 : 1;
        if (idx === 3) ctx.setLineDash([4, 8]);
        else ctx.setLineDash([]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      const tickR = baseR * 1.12;
      const rot = t * 0.08;
      ctx.strokeStyle = rgba(232, 242, 242, 0.22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 72; i++) {
        const angle = (i / 72) * Math.PI * 2 + rot;
        const major = i % 6 === 0;
        const len = major ? 12 : 5;
        ctx.moveTo(cx + Math.cos(angle) * tickR, cy + Math.sin(angle) * tickR);
        ctx.lineTo(cx + Math.cos(angle) * (tickR + len), cy + Math.sin(angle) * (tickR + len));
      }
      ctx.stroke();

      const arcR = baseR * 0.78;
      const startA = t * 0.34;
      const arcSpan = Math.PI * 0.62;
      const arcGrad = ctx.createConicGradient(startA, cx, cy);
      arcGrad.addColorStop(0, rgba(45, 212, 191, 0));
      arcGrad.addColorStop(arcSpan / (Math.PI * 2), rgba(45, 212, 191, 0.92));
      arcGrad.addColorStop(Math.min(1, arcSpan / (Math.PI * 2) + 0.01), rgba(45, 212, 191, 0));
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, startA, startA + arcSpan);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 2;
      ctx.stroke();

      const innerR = baseR * 0.44;
      const startB = -t * 0.48 + 1.2;
      const spanB = Math.PI * 0.46;
      const innerGrad = ctx.createConicGradient(startB + spanB, cx, cy);
      innerGrad.addColorStop(0, rgba(232, 242, 242, 0.72));
      innerGrad.addColorStop(0.25, rgba(232, 242, 242, 0));
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, startB, startB + spanB);
      ctx.strokeStyle = innerGrad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Secondary counter-orbit beacon on the outer dashed ring.
      const outerR = baseR * 1.12;
      const outerA = -t * 0.16 + 2.4;
      const ox = cx + Math.cos(outerA) * outerR;
      const oy = cy + Math.sin(outerA) * outerR;
      ctx.fillStyle = rgba(232, 242, 242, 0.8);
      ctx.beginPath();
      ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
      ctx.fill();

      const nodeAngle = startA + arcSpan;
      const nx = cx + Math.cos(nodeAngle) * arcR;
      const ny = cy + Math.sin(nodeAngle) * arcR;
      const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 16);
      glow.addColorStop(0, rgba(45, 212, 191, 0.65));
      glow.addColorStop(1, rgba(45, 212, 191, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(nx, ny, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2DD4BF";
      ctx.beginPath();
      ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rgba(45, 212, 191, 0.45);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(nx, ny, 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = rgba(232, 242, 242, 0.7);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.stroke();

      if (!isCompact) {
        ctx.font = `500 10px ${monoFamily}`;
        ctx.fillStyle = rgba(232, 242, 242, 0.42);
        ctx.fillText(canvasOrigin, cx + 14, cy - 10);
        ctx.fillStyle = rgba(45, 212, 191, 0.78);
        ctx.fillText(canvasBoundary, cx + arcR + 12, cy - 6);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      const loop = () => {
        time += 0.014;
        draw(time);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    } else {
      draw(0.4);
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas ref={canvasRef} className="kinetic-canvas" aria-hidden="true" />;
}
