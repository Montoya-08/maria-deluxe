import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type EffectKind =
  | 'water'
  | 'foam'
  | 'steam'
  | 'sparkle'
  | 'cream'
  | 'petal'
  | 'pop'
  | 'confetti'
  | 'comb';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: EffectKind;
  rotation: number;
  spin: number;
  gravity: number;
}

export interface EffectHandle {
  emit: (kind: EffectKind, x: number, y: number, count?: number) => void;
  celebrate: () => void;
}

const COLORS = ['#F4A6B8', '#E8C26D', '#C4B0E0', '#FFFFFF', '#F7DCE4', '#A8D8D0'];

export const EffectLayer = forwardRef<EffectHandle, { className?: string }>(function EffectLayer(
  { className = '' },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  const spawn = (kind: EffectKind, nx: number, ny: number, count: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const realCount = kind === 'confetti' ? Math.min(110, count) : Math.min(28, count);
    for (let index = 0; index < realCount; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const spread = kind === 'confetti' ? Math.random() * width : 10 + Math.random() * 34;
      const speed = 18 + Math.random() * 65;
      const life = 0.55 + Math.random() * 0.8;
      particlesRef.current.push({
        x: nx * width + Math.cos(angle) * spread,
        y: ny * height + Math.sin(angle) * spread,
        vx: Math.cos(angle) * speed,
        vy:
          kind === 'water'
            ? 80 + Math.random() * 130
            : kind === 'steam'
              ? -20 - Math.random() * 34
              : kind === 'foam' || kind === 'petal'
                ? -10 - Math.random() * 28
                : kind === 'confetti'
                  ? -140 - Math.random() * 180
                  : Math.sin(angle) * speed,
        life,
        maxLife: life,
        size:
          kind === 'water'
            ? 1.6 + Math.random() * 3.2
            : kind === 'confetti'
              ? 4 + Math.random() * 6
              : kind === 'sparkle'
                ? 3 + Math.random() * 5
                : 2 + Math.random() * 5,
        color:
          kind === 'water'
            ? 'rgba(182, 225, 238, 0.9)'
            : kind === 'foam'
              ? 'rgba(255,255,255,0.95)'
              : kind === 'cream'
                ? 'rgba(244, 210, 208, 0.88)'
                : kind === 'steam'
                  ? 'rgba(255,255,255,0.45)'
                  : COLORS[Math.floor(Math.random() * COLORS.length)],
        kind,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 5,
        gravity: kind === 'confetti' ? 230 : kind === 'water' ? 360 : kind === 'foam' ? -24 : 18,
      });
    }
    if (particlesRef.current.length > 260) {
      particlesRef.current.splice(0, particlesRef.current.length - 260);
    }
    if (frameRef.current === null) {
      lastRef.current = performance.now();
      frameRef.current = requestAnimationFrame(tick);
    }
  };

  const tick = (now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      frameRef.current = null;
      return;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      frameRef.current = null;
      return;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const dt = Math.min(0.05, (now - lastRef.current) / 1000);
    lastRef.current = now;

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    particlesRef.current = particlesRef.current.filter((particle) => {
      particle.life -= dt;
      if (particle.life <= 0) return false;
      particle.vy += particle.gravity * dt;
      particle.vx *= 0.985;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.rotation += particle.spin * dt;

      const alpha = Math.max(0, Math.min(1, particle.life / particle.maxLife));
      context.save();
      context.globalAlpha = alpha;
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);

      if (particle.kind === 'sparkle') {
        context.fillStyle = particle.color;
        const size = particle.size * (0.7 + alpha * 0.5);
        context.beginPath();
        context.moveTo(0, -size);
        context.quadraticCurveTo(0, 0, size, 0);
        context.quadraticCurveTo(0, 0, 0, size);
        context.quadraticCurveTo(0, 0, -size, 0);
        context.quadraticCurveTo(0, 0, 0, -size);
        context.fill();
      } else if (particle.kind === 'confetti') {
        context.fillStyle = particle.color;
        context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.66);
      } else if (particle.kind === 'petal') {
        context.fillStyle = particle.color;
        context.beginPath();
        context.ellipse(0, 0, particle.size, particle.size * 0.52, 0.5, 0, Math.PI * 2);
        context.fill();
      } else if (particle.kind === 'water') {
        context.fillStyle = particle.color;
        context.beginPath();
        context.ellipse(0, 0, particle.size * 0.7, particle.size * 1.25, 0, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(0, 0, particle.size, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
      return true;
    });

    if (particlesRef.current.length > 0) {
      frameRef.current = requestAnimationFrame(tick);
    } else {
      frameRef.current = null;
      context.clearRect(0, 0, width, height);
    }
  };

  useImperativeHandle(ref, () => ({
    emit: (kind, x, y, count = 8) => spawn(kind, x, y, count),
    celebrate: () => {
      spawn('confetti', 0.5, 0.28, 100);
      spawn('sparkle', 0.5, 0.44, 20);
    },
  }));

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, []);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
});
