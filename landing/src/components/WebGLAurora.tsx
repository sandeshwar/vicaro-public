import { useEffect, useRef } from "react";
import VERT from "../shaders/aurora.vert.glsl?raw";
import FRAG from "../shaders/aurora.frag.glsl?raw";

// Single palette switch for the WebGL hero aurora (rgb normalized 0..1).
export const AURORA_PALETTE = {
  base: [0.035, 0.047, 0.051] as const,
  low: [0.035, 0.19, 0.21] as const,
  mid: [0.08, 0.72, 0.65] as const,
  hi: [0.76, 0.96, 0.94] as const,
};

export default function WebGLAurora() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(prog, "u_res");
    const timeLoc = gl.getUniformLocation(prog, "u_time");
    const mouseLoc = gl.getUniformLocation(prog, "u_mouse");
    gl.uniform3f(gl.getUniformLocation(prog, "u_base"), ...AURORA_PALETTE.base);
    gl.uniform3f(gl.getUniformLocation(prog, "u_low"), ...AURORA_PALETTE.low);
    gl.uniform3f(gl.getUniformLocation(prog, "u_mid"), ...AURORA_PALETTE.mid);
    gl.uniform3f(gl.getUniformLocation(prog, "u_hi"), ...AURORA_PALETTE.hi);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let inView = true;
    let hidden = document.hidden;
    let start = performance.now();
    let tx = 0.7;
    let ty = 0.56;
    let mx = tx;
    let my = ty;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = (now: number) => {
      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - start) * 0.001);
      gl.uniform2f(mouseLoc, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      if (inView && !hidden) render(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      ty = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onVisibility = () => {
      hidden = document.hidden;
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduced) {
      start = performance.now() - 4800;
      render(performance.now());
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      io.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  return <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />;
}
