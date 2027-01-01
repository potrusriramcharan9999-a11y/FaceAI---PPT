import { useEffect, useRef } from 'react';

interface AmbientBackdropProps {
  accentColor: string;
  slideIndex: number;
}

export function AmbientBackdrop({ accentColor, slideIndex }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = 48;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: ((i * 97.3) % 100) / 100 * width,
      y: ((i * 53.7) % 100) / 100 * height,
      vx: (((i * 19) % 11) - 5) * 0.045,
      vy: (((i * 23) % 9) - 4) * 0.04 - 0.02,
      r: 0.9 + (i % 4) * 0.55,
      alpha: 0.14 + (i % 5) * 0.075,
      cyan: i % 3 !== 0,
    }));

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.cyan
          ? `rgba(103, 232, 249, ${p.alpha})`
          : `rgba(167, 139, 250, ${p.alpha * 0.85})`;
        ctx.fill();
      }

      // Faint proximity links for futuristic depth
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14500) {
            const alpha = (1 - d2 / 14500) * 0.075;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const orbX = 20 + ((slideIndex * 19) % 62);
  const orbY = 18 + ((slideIndex * 23) % 52);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-obsidian-stage">
      {/* Dynamic atmospheric accent bloom */}
      <div
        className="absolute w-[62vw] h-[62vw] max-w-[920px] max-h-[920px] rounded-full blur-[130px] opacity-20 transition-all duration-1000 ease-out"
        style={{
          left: `${orbX}%`,
          top: `${orbY}%`,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, ${accentColor} 0%, rgba(37,99,235,0.28) 45%, transparent 72%)`,
        }}
      />

      {/* Secondary violet depth glow */}
      <div
        className="absolute w-[44vw] h-[44vw] max-w-[680px] max-h-[680px] rounded-full blur-[120px] opacity-15 transition-all duration-1000 ease-out"
        style={{
          right: `${12 + (slideIndex % 3) * 10}%`,
          bottom: `${6 + (slideIndex % 2) * 14}%`,
          background: 'radial-gradient(circle, rgba(124,58,237,0.65) 0%, rgba(30,58,138,0.2) 55%, transparent 75%)',
        }}
      />

      {/* Subtle architectural perspective grid */}
      <div
        className="absolute inset-0 tech-grid opacity-35"
        style={{
          maskImage: 'radial-gradient(ellipse 78% 72% at 50% 48%, black 15%, transparent 92%)',
          WebkitMaskImage: 'radial-gradient(ellipse 78% 72% at 50% 48%, black 15%, transparent 92%)',
        }}
      />

      {/* Floor perspective grid accent */}
      <div
        className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[150vw] h-[42vh] tech-grid opacity-25"
        style={{
          transform: 'translateX(-50%) perspective(700px) rotateX(68deg)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 95%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 95%)',
        }}
      />

      {/* Light streak diagonal */}
      <div className="absolute inset-0 overflow-hidden opacity-25">
        <div
          className="absolute top-0 bottom-0 w-1/3 animate-shimmer"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(56,189,248,0.09), transparent)',
          }}
        />
      </div>

      {/* Live ambient particles canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-80" />

      {/* Subtle film grain overlay */}
      <div className="absolute inset-0 film-grain" />

      {/* Vignette edge framing */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 48%, rgba(2,4,9,0.72) 100%)',
        }}
      />
    </div>
  );
}
