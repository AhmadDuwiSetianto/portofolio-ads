import { useEffect, useRef } from "react";

export default function SmokeCursor() {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (rm || !isHover) return;

    const canvas = canvasRef.current;
    const dot = dotRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const gCtx = grainCanvas.getContext("2d");
    const gImg = gCtx.createImageData(160, 160);
    for (let i = 0; i < gImg.data.length; i += 4) {
      const grain = Math.random() > 0.42 ? 255 : 0;
      gImg.data[i] = 0;
      gImg.data[i + 1] = 0;
      gImg.data[i + 2] = 0;
      gImg.data[i + 3] = grain * (0.45 + Math.random() * 0.45);
    }
    gCtx.putImageData(gImg, 0, 0);
    const grainPattern = ctx.createPattern(grainCanvas, "repeat");

    let w = 0, h = 0, dpr = 1, rafId = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const puffs = [];
    let lastX = -999, lastY = -999, hue = 225, isEmpty = true;

    const onMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      if (dot) {
        dot.style.opacity = "1";
        dot.style.transform = `translate3d(${x - 5}px, ${y - 5}px, 0)`;
      }
      if (lastX < -500) {
        lastX = x;
        lastY = y;
      }
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(5, Math.max(1, Math.floor(dist / 12)));

      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        hue = (hue + 2.4) % 360;
        puffs.push({
          x: lastX + dx * t + (Math.random() - 0.5) * 8,
          y: lastY + dy * t + (Math.random() - 0.5) * 8,
          vx: dx * 0.035 + (Math.random() - 0.5) * 0.9,
          vy: dy * 0.035 - 0.45 - Math.random() * 0.55,
          r: 18 + Math.random() * 14,
          grow: 0.75 + Math.random() * 0.5,
          hue,
          life: 1,
          decay: 0.018 + Math.random() * 0.008,
        });
      }
      if (puffs.length > 90) puffs.splice(0, puffs.length - 90);
      lastX = x;
      lastY = y;
    };

    const onLeave = () => {
      if (dot) dot.style.opacity = "0";
      lastX = -999;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!puffs.length) {
        if (!isEmpty) {
          ctx.clearRect(0, 0, w, h);
          isEmpty = true;
        }
        return;
      }
      isEmpty = false;
      ctx.clearRect(0, 0, w, h);

      const isDark =
        (document.documentElement.dataset.theme ||
          (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";

      ctx.save();
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
      let minX = w, minY = h, maxX = 0, maxY = 0;

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.98;
        p.r += p.grow;
        p.life -= p.decay;
        if (p.life <= 0) {
          puffs.splice(i, 1);
          continue;
        }
        minX = Math.min(minX, p.x - p.r);
        minY = Math.min(minY, p.y - p.r);
        maxX = Math.max(maxX, p.x + p.r);
        maxY = Math.max(maxY, p.y + p.r);

        const alpha = Math.pow(p.life, 1.5) * (isDark ? 0.34 : 0.28);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, `hsla(${p.hue}, 92%, ${isDark ? 64 : 56}%, ${alpha})`);
        grad.addColorStop(0.5, `hsla(${(p.hue + 48) % 360}, 88%, ${isDark ? 58 : 52}%, ${alpha * 0.55})`);
        grad.addColorStop(1, `hsla(${(p.hue + 48) % 360}, 85%, 50%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (grainPattern && maxX > minX && maxY > minY) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = grainPattern;
        ctx.fillRect(Math.max(0, minX), Math.max(0, minY), Math.min(w, maxX - minX), Math.min(h, maxY - minY));
      }
      ctx.restore();
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <canvas id="smoke-cursor" ref={canvasRef} aria-hidden="true" />
      <div id="cursor-dot" ref={dotRef} aria-hidden="true" />
    </>
  );
}