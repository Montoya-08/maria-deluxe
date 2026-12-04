import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';

interface HoldButtonProps {
  onHold: (dt: number) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export default function HoldButton({
  onHold,
  label,
  hint,
  disabled = false,
  className = '',
}: HoldButtonProps) {
  const activeRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const holdRef = useRef(onHold);
  holdRef.current = onHold;

  const stop = () => {
    activeRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const tick = (now: number) => {
    if (!activeRef.current) {
      rafRef.current = null;
      return;
    }
    const dt = Math.min(0.08, Math.max(0.016, (now - lastRef.current) / 1000));
    lastRef.current = now;
    holdRef.current(dt);
    rafRef.current = requestAnimationFrame(tick);
  };

  const start = () => {
    if (disabled || activeRef.current) return;
    activeRef.current = true;
    lastRef.current = performance.now();
    holdRef.current(0.016);
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => stop, []);

  return (
    <button
      type="button"
      className={`hold-button ${className}`}
      disabled={disabled}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          start();
        }
      }}
      onKeyUp={stop}
      aria-label={`${label}. Mantén pulsado para aplicar.`}
    >
      <span className="hold-button-icon">
        <Sparkles size={17} />
      </span>
      <span className="hold-button-copy">
        <strong>{label}</strong>
        <small>{hint ?? 'Mantén pulsado para aplicar'}</small>
      </span>
      <span className="hold-button-pulse" aria-hidden="true" />
    </button>
  );
}
