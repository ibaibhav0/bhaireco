import React, { useEffect, useRef } from 'react';

interface AnimatedBackgroundProps {
  accentPalette?: [string, string, string];
  enabled?: boolean;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  color: string;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  accentPalette = ['#dc2626', '#f97316', '#10b981'],
  enabled = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const paletteRef = useRef(accentPalette);

  useEffect(() => {
    paletteRef.current = accentPalette;
  }, [accentPalette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = Math.min(34, Math.max(18, Math.floor((width * height) / 52000)));
    const colors = ['#ef4444', '#f97316', '#10b981', '#e2e8f0', '#fca5a5', '#6ee7b7'];

    const particles: EmberParticle[] = Array.from({ length: particleCount }, (_, idx) => {
      const speedScale = 0.35 + (idx % 3) * 0.2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18 * speedScale,
        vy: (-0.05 - Math.random() * 0.14) * speedScale,
        radius: 0.9 + (idx % 3) * 0.45,
        alpha: 0.2 + (idx % 4) * 0.08,
        phase: Math.random() * Math.PI * 2,
        color: colors[idx % colors.length],
      };
    });

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.35,
      x: width * 0.5,
      y: height * 0.35,
      active: false,
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let tick = 0;
    let lastTime = 0;

    const drawFluidWave = (
      yRatio: number,
      amp: number,
      freq: number,
      speed: number,
      strokeColor: string,
      opacity: number
    ) => {
      ctx.beginPath();
      const step = Math.max(36, Math.floor(width / 24));
      for (let x = -step; x <= width + step; x += step) {
        const waveA = Math.sin(x * freq + tick * speed) * amp;
        const waveB = Math.cos(x * freq * 0.5 - tick * speed * 0.7) * (amp * 0.4);
        let ripple = 0;
        if (pointer.active) {
          const dx = x - pointer.x;
          const baseY = height * yRatio;
          const dy = baseY - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 58000) {
            const falloff = 1 - dist2 / 58000;
            ripple = Math.sin(tick * 2.0) * 10 * falloff + (dy > 0 ? 14 : -14) * falloff;
          }
        }
        const y = height * yRatio + waveA + waveB + ripple;
        if (x === -step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = opacity;
      ctx.stroke();
    };

    const render = (now: number) => {
      animationId = window.requestAnimationFrame(render);
      if (document.hidden) return;
      if (now - lastTime < 30) return;
      lastTime = now;

      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;

      if (pointer.active && spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${pointer.x - 210}px, ${
          pointer.y - 210
        }px, 0)`;
        spotlightRef.current.style.opacity = '1';
      }

      tick += 0.024;
      ctx.clearRect(0, 0, width, height);

      // Subtle crimson red, ember orange, and emerald green silk waves
      drawFluidWave(0.22, 20, 0.0034, 1.05, '#dc2626', 0.10);
      drawFluidWave(0.54, 24, 0.0029, -0.85, '#10b981', 0.08);
      drawFluidWave(0.80, 18, 0.0040, 1.15, '#f97316', 0.08);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 36 && d2 < 20000) {
            const push = (1 - d2 / 20000) * 0.42;
            p.x += (dx / Math.sqrt(d2)) * push;
            p.y += (dy / Math.sqrt(d2)) * push;
          }
        }

        p.x += p.vx + Math.sin(tick + p.phase) * 0.08;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;

        const twinkle = 0.65 + 0.35 * Math.sin(tick * 1.2 + p.phase);
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [enabled]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070709]"
    >
      {/* Pre-softened Crimson Red, Ember Orange & Emerald ambient orbs */}
      <div
        className="animate-aurora-a absolute -left-48 -top-56 h-[860px] w-[860px] rounded-full opacity-50 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(220, 38, 38, 0.24) 0%, rgba(220, 38, 38, 0.08) 34%, transparent 72%)',
        }}
      />
      <div
        className="animate-aurora-b absolute -right-44 top-[10%] h-[920px] w-[920px] rounded-full opacity-45 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.20) 0%, rgba(249, 115, 22, 0.08) 36%, transparent 72%)',
        }}
      />
      <div
        className="animate-aurora-c absolute bottom-[-28%] left-[20%] h-[820px] w-[860px] rounded-full opacity-40 will-change-transform"
        style={{
          background: `radial-gradient(circle, rgba(249, 115, 22, 0.16) 0%, ${accentPalette[0]}10 38%, transparent 72%)`,
        }}
      />

      {/* Spring-lerped GPU cursor sheen */}
      {enabled && (
        <div
          ref={spotlightRef}
          className="absolute left-0 top-0 h-[420px] w-[420px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(220, 38, 38, 0.12) 0%, rgba(249, 115, 22, 0.06) 44%, transparent 72%)',
          }}
        />
      )}

      {enabled && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, transparent 28%, rgba(7, 7, 9, 0.68) 85%, rgba(4, 4, 6, 0.96) 100%)',
        }}
      />
    </div>
  );
};
