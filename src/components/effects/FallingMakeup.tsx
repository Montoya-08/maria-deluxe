import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vr: number;
  size: number;
  type: FigurineType;
  color: string;
  accent: string;
  opacity: number;
  swayPhase: number;
  swayAmp: number;
}

type FigurineType = 'lipstick' | 'nailPolish' | 'compact' | 'sparkle' | 'heart' | 'brush';

const FIGURINES: FigurineType[] = [
  'lipstick',
  'nailPolish',
  'compact',
  'sparkle',
  'heart',
  'brush',
  'lipstick',
  'nailPolish',
  'sparkle',
];

const PALETTES: Array<{ color: string; accent: string }> = [
  { color: '#E8A5B8', accent: '#C9A465' }, // pink + gold
  { color: '#F7DCE4', accent: '#B56279' }, // soft pink + rose
  { color: '#D68989', accent: '#E4CBA0' }, // rose nude + gold soft
  { color: '#B56279', accent: '#F5EDE4' }, // deep rose + ivory
  { color: '#E4CBA0', accent: '#9C763B' }, // gold soft + gold
  { color: '#D64F84', accent: '#FCF9F5' }, // fucsia + ivory
  { color: '#EBD5C8', accent: '#C9A465' }, // nude + gold
];

const MAX_PARTICLES = 24;

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function drawLipstick(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string
) {
  const w = size * 0.38;
  const h = size;
  // case
  ctx.fillStyle = '#1D181A';
  roundRect(ctx, -w / 2, -h * 0.1, w, h * 0.62, w * 0.12);
  ctx.fill();
  // gold ring
  ctx.fillStyle = accent;
  ctx.fillRect(-w / 2 - 1, -h * 0.12, w + 2, h * 0.07);
  // bullet
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.38, -h * 0.12);
  ctx.lineTo(w * 0.38, -h * 0.12);
  ctx.lineTo(w * 0.28, -h * 0.42);
  ctx.quadraticCurveTo(0, -h * 0.52, -w * 0.28, -h * 0.42);
  ctx.closePath();
  ctx.fill();
  // shine
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = Math.max(1, size * 0.04);
  ctx.beginPath();
  ctx.moveTo(-w * 0.1, -h * 0.16);
  ctx.lineTo(-w * 0.05, -h * 0.36);
  ctx.stroke();
}

function drawNailPolish(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string
) {
  const w = size * 0.55;
  const h = size;
  // cap
  ctx.fillStyle = '#1D181A';
  roundRect(ctx, -w * 0.22, -h * 0.5, w * 0.44, h * 0.32, w * 0.08);
  ctx.fill();
  // neck
  ctx.fillStyle = accent;
  ctx.fillRect(-w * 0.28, -h * 0.2, w * 0.56, h * 0.08);
  // bottle
  ctx.fillStyle = color;
  roundRect(ctx, -w / 2, -h * 0.14, w, h * 0.62, w * 0.14);
  ctx.fill();
  // glass highlight
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, -w * 0.28, -h * 0.05, w * 0.16, h * 0.42, w * 0.06);
  ctx.fill();
}

function drawCompact(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string
) {
  const r = size * 0.42;
  // base
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  // inner powder
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  // highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1, size * 0.04);
  ctx.beginPath();
  ctx.arc(-r * 0.15, -r * 0.15, r * 0.45, Math.PI * 1.1, Math.PI * 1.7);
  ctx.stroke();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string
) {
  const r = size * 0.5;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? r : r * 0.38;
    const x = Math.cos(angle) * len;
    const y = Math.sin(angle) * len;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.globalAlpha *= 0.6;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha /= 0.6;
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  _accent: string
) {
  const s = size * 0.5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(0, s * 0.1, -s, -s * 0.2, -s, s * 0.25);
  ctx.bezierCurveTo(-s, s * 0.65, -s * 0.4, s * 0.85, 0, s);
  ctx.bezierCurveTo(s * 0.4, s * 0.85, s, s * 0.65, s, s * 0.25);
  ctx.bezierCurveTo(s, -s * 0.2, 0, s * 0.1, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.28, s * 0.18, s * 0.18, s * 0.12, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBrush(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string
) {
  const w = size * 0.28;
  const h = size;
  // handle
  ctx.fillStyle = '#1D181A';
  roundRect(ctx, -w / 2, -h * 0.05, w, h * 0.55, w * 0.2);
  ctx.fill();
  // ferrule
  ctx.fillStyle = accent;
  ctx.fillRect(-w * 0.62, -h * 0.18, w * 1.24, h * 0.16);
  // bristles
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.7, -h * 0.18);
  ctx.lineTo(w * 0.7, -h * 0.18);
  ctx.lineTo(w * 0.35, -h * 0.5);
  ctx.quadraticCurveTo(0, -h * 0.56, -w * 0.35, -h * 0.5);
  ctx.closePath();
  ctx.fill();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawFigurine(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = p.opacity;
  switch (p.type) {
    case 'lipstick':
      drawLipstick(ctx, p.size, p.color, p.accent);
      break;
    case 'nailPolish':
      drawNailPolish(ctx, p.size, p.color, p.accent);
      break;
    case 'compact':
      drawCompact(ctx, p.size, p.color, p.accent);
      break;
    case 'sparkle':
      drawSparkle(ctx, p.size, p.color, p.accent);
      break;
    case 'heart':
      drawHeart(ctx, p.size, p.color, p.accent);
      break;
    case 'brush':
      drawBrush(ctx, p.size, p.color, p.accent);
      break;
  }
  ctx.restore();
}

function createParticle(width: number, fromTop = true): Particle {
  const palette = pick(PALETTES);
  return {
    x: rand(0, width),
    y: fromTop ? rand(-120, -20) : rand(-40, window.innerHeight * 0.3),
    vx: rand(-0.35, 0.35),
    vy: rand(0.35, 0.9),
    rotation: rand(0, Math.PI * 2),
    vr: rand(-0.01, 0.01),
    size: rand(14, 24),
    type: pick(FIGURINES),
    color: palette.color,
    accent: palette.accent,
    opacity: rand(0.28, 0.52),
    swayPhase: rand(0, Math.PI * 2),
    swayAmp: rand(0.18, 0.45),
  };
}

export default function FallingMakeup() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let lastScrollY = window.scrollY;
    let scrollEnergy = 0;
    let lastTime = performance.now();

    const particles: Particle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (count: number) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        const p = createParticle(width, true);
        p.y = rand(-180, -30);
        p.x = rand(-20, width + 20);
        particles.push(p);
      }
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      if (delta < 0.5) return;

      scrollEnergy = Math.min(scrollEnergy + delta * 0.08, 24);
      const spawnCount = Math.min(2, Math.max(1, Math.floor(delta / 42)));
      spawn(spawnCount);
    };

    resize();
    spawn(3);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (scrollEnergy > 0.5) {
        scrollEnergy *= 0.94;
        if (Math.random() < scrollEnergy * 0.012 && particles.length < MAX_PARTICLES) {
          spawn(1);
        }
      } else {
        scrollEnergy = 0;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += 0.006 * dt;
        p.vy = Math.min(p.vy, 1.3);
        p.swayPhase += 0.012 * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp * 0.35) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;

        // fade near bottom
        const fadeStart = height * 0.82;
        if (p.y > fadeStart) {
          p.opacity -= 0.012 * dt;
        }

        if (p.y > height + 60 || p.opacity <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        drawFigurine(ctx, p);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
