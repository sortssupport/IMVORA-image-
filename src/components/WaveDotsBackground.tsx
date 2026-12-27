"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

export function WaveDotsBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let visible = false;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spacing = 24;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = prefersReducedMotion ? 0 : (now - startTime) * 0.0026;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;
      const isDark = theme === "dark";

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing;
          const baseY = r * spacing;

          const wave =
            Math.sin(c * 0.28 - t * 1.6 + r * 0.16) * 0.55 +
            Math.cos(r * 0.26 - t * 1.25) * 0.45;

          const x = baseX + Math.cos(c * 0.2 - t * 1.2 + r * 0.15) * 4.5;
          const y = baseY + wave * 15;
          const radius = 1.6 + (wave + 1) * 1.05;
          const alpha = isDark
            ? 0.35 + (wave + 1) * 0.3
            : 0.38 + (wave + 1) * 0.28;

          // Blend across Cyan (#12D9F5) -> Violet (#7828F5) -> Magenta (#E52BEA)
          const ratio = cols > 1 ? c / (cols - 1) : 0;
          let red: number;
          let green: number;
          let blue: number;
          if (ratio < 0.55) {
            const p = ratio / 0.55;
            red = Math.round(18 + (120 - 18) * p);
            green = Math.round(217 + (40 - 217) * p);
            blue = 245;
          } else {
            const p = (ratio - 0.55) / 0.45;
            red = Math.round(120 + (229 - 120) * p);
            green = Math.round(40 + (43 - 40) * p);
            blue = Math.round(245 + (234 - 245) * p);
          }

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${Math.min(0.95, alpha).toFixed(3)})`;
          ctx.fill();
        }
      }

      animId = visible && !prefersReducedMotion ? requestAnimationFrame(draw) : 0;
    };

    // Resizing clears the canvas, so repaint it even when the animation is not running.
    const onResize = () => {
      resize();
      if (!animId) animId = requestAnimationFrame(draw);
    };
    window.addEventListener("resize", onResize);

    // Only animate while the hero is on screen; scrolled past, the loop stops completely.
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !animId) {
        animId = requestAnimationFrame(draw);
      } else if (!visible && animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
