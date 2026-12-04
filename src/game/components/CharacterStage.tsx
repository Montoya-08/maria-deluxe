import { useEffect, useRef } from 'react';
import type { GameStage, Look, StageInteraction, TreatmentState } from '../types';
import { BLEMISH_POINTS, CLIENTS, getSkinTone } from '../data/catalog';
import { sound } from '../audio/SoundEngine';
import Character from './Character';
import { EffectLayer, type EffectHandle } from './EffectLayer';

export interface StageAction {
  x: number;
  y: number;
  dt: number;
  distance: number;
  event: 'down' | 'hold' | 'move' | 'up';
}

interface CharacterStageProps {
  clientId: string;
  look: Look;
  treatment: TreatmentState;
  stage: GameStage;
  interaction: StageInteraction;
  activeBlemishes?: string[];
  celebrateSignal?: number;
  onAction: (action: StageAction) => void;
}

const ZONES = {
  hair: { left: 17, top: 6, width: 66, height: 63 },
  face: { left: 31, top: 14, width: 38, height: 26 },
};

const ZOOM: Record<GameStage, { scale: number; origin: string }> = {
  hair: { scale: 1.42, origin: '50% 24%' },
  facial: { scale: 1.82, origin: '50% 25%' },
  makeup: { scale: 1.82, origin: '50% 25%' },
  hairstyle: { scale: 1.28, origin: '50% 28%' },
  wardrobe: { scale: 0.96, origin: '50% 52%' },
};

function isInsideZone(target: 'hair' | 'face', x: number, y: number) {
  const zone = ZONES[target];
  return (
    x >= zone.left / 100 &&
    x <= (zone.left + zone.width) / 100 &&
    y >= zone.top / 100 &&
    y <= (zone.top + zone.height) / 100
  );
}

function SalonBackdrop() {
  return (
    <div className="salon-backdrop" aria-hidden="true">
      <div className="salon-glow salon-glow-one" />
      <div className="salon-glow salon-glow-two" />
      <div className="salon-arch">
        <div className="salon-arch-inner" />
        <div className="salon-arch-shine" />
      </div>
      <div className="salon-sign">
        <span className="salon-sign-small">MAISON</span>
        <span className="salon-sign-big">MARÍA</span>
        <span className="salon-sign-line" />
      </div>
      <div className="salon-shelf salon-shelf-left">
        <span className="bottle bottle-rose" />
        <span className="bottle bottle-gold" />
        <span className="bottle bottle-lilac" />
      </div>
      <div className="salon-shelf salon-shelf-right">
        <span className="jar jar-cream" />
        <span className="bottle bottle-pink" />
        <span className="jar jar-rose" />
      </div>
      <svg className="salon-plant" viewBox="0 0 120 180" fill="none">
        <path d="M60 172 L60 108" stroke="#B98B98" strokeWidth="6" strokeLinecap="round" />
        <path d="M60 136 C47 124 34 124 25 134 C39 147 51 148 60 136Z" fill="#86A785" />
        <path d="M60 124 C70 108 84 104 96 112 C85 127 73 131 60 124Z" fill="#9EB58A" />
        <path d="M60 109 C50 91 50 74 62 63 C73 79 72 96 60 109Z" fill="#B3C6A4" />
        <path d="M60 148 C73 139 86 142 93 153 C80 163 68 161 60 148Z" fill="#78997C" />
        <path d="M39 168 L81 168 L76 180 L44 180Z" fill="#E8D5C8" stroke="#C9A465" strokeWidth="2" />
      </svg>
      <div className="salon-counter" />
      <div className="salon-floor" />
    </div>
  );
}

export default function CharacterStage({
  clientId,
  look,
  treatment,
  stage,
  interaction,
  activeBlemishes = [],
  celebrateSignal = 0,
  onAction,
}: CharacterStageProps) {
  const client = CLIENTS.find((item) => item.id === clientId) ?? CLIENTS[0];
  const skin = getSkinTone(look.skinTone);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const effectsRef = useRef<EffectHandle | null>(null);
  const interactionRef = useRef(interaction);
  const actionRef = useRef(onAction);
  const activeRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const moveDistanceRef = useRef(0);
  const lastEmitRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  interactionRef.current = interaction;
  actionRef.current = onAction;

  const stopLoops = () => {
    sound.stopLoop('water');
    sound.stopLoop('dryer');
  };

  const loop = (now: number) => {
    if (!activeRef.current) {
      rafRef.current = null;
      return;
    }
    const current = interactionRef.current;
    const point = lastPointRef.current;
    const elapsed = now - lastEmitRef.current;
    if (current) {
      const valid = isInsideZone(current.target, point.x, point.y) || current.step === 'extract';
      if (current.mode === 'hold' && elapsed >= 65) {
        lastEmitRef.current = now;
        actionRef.current({
          x: point.x,
          y: point.y,
          dt: Math.min(0.12, elapsed / 1000),
          distance: 0,
          event: 'hold',
        });
        if (valid) emitEffect(current.effect, point.x, point.y, 4);
      } else if (current.mode === 'move' && elapsed >= 45 && moveDistanceRef.current > 0.001) {
        lastEmitRef.current = now;
        actionRef.current({
          x: point.x,
          y: point.y,
          dt: Math.min(0.12, elapsed / 1000),
          distance: moveDistanceRef.current,
          event: 'move',
        });
        moveDistanceRef.current = 0;
        if (valid) emitEffect(current.effect, point.x, point.y, 5);
      }
    }
    rafRef.current = requestAnimationFrame(loop);
  };

  const emitEffect = (kind: NonNullable<StageInteraction>['effect'], x: number, y: number, count: number) => {
    effectsRef.current?.emit(kind, x, y, count);
  };

  const getPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return { x: 0.5, y: 0.5 };
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  };

  const handleDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    sound.unlock();
    const point = getPoint(event);
    lastPointRef.current = point;
    moveDistanceRef.current = 0;
    activeRef.current = true;
    pointerIdRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some browsers refuse capture after a synthetic event.
    }
    const current = interactionRef.current;
    if (current) {
      if (current.effect === 'water') sound.startLoop('water');
      if (current.effect === 'steam') sound.startLoop('dryer');
      const valid = isInsideZone(current.target, point.x, point.y) || current.step === 'extract';
      if (valid && current.effect !== 'steam') emitEffect(current.effect, point.x, point.y, current.mode === 'tap' ? 12 : 8);
    }
    lastEmitRef.current = performance.now();
    actionRef.current({ ...point, dt: 0, distance: 0, event: 'down' });
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(loop);
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!activeRef.current || pointerIdRef.current !== event.pointerId) return;
    const point = getPoint(event);
    const dx = point.x - lastPointRef.current.x;
    const dy = point.y - lastPointRef.current.y;
    moveDistanceRef.current += Math.sqrt(dx * dx + dy * dy);
    lastPointRef.current = point;
  };

  const handleUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!activeRef.current) return;
    activeRef.current = false;
    pointerIdRef.current = null;
    stopLoops();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const point = getPoint(event);
    actionRef.current({ ...point, dt: 0, distance: moveDistanceRef.current, event: 'up' });
    moveDistanceRef.current = 0;
  };

  useEffect(() => {
    stopLoops();
    return () => {
      stopLoops();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [interaction?.step, stage]);

  useEffect(() => {
    if (celebrateSignal > 0) effectsRef.current?.celebrate();
  }, [celebrateSignal]);

  const zone = interaction ? ZONES[interaction.target] : null;
  const zoom = ZOOM[stage];

  return (
    <div className="salon-stage">
      <SalonBackdrop />
      <div
        className="character-frame"
        ref={frameRef}
        style={{ transform: `scale(${zoom.scale})`, transformOrigin: zoom.origin }}
      >
        <div className="character-shadow" />
        <Character
          look={look}
          treatment={treatment}
          robeColor={client.robeColor}
          animated
        />
        {interaction ? (
          <div
            className={`stage-target stage-target-${interaction.target}`}
            style={{
              left: `${zone?.left}%`,
              top: `${zone?.top}%`,
              width: `${zone?.width}%`,
              height: `${zone?.height}%`,
            }}
            aria-hidden="true"
          >
            <span className="stage-target-label">
              {interaction.target === 'hair' ? 'Cabello' : 'Rostro'}
            </span>
          </div>
        ) : null}
        {interaction?.step === 'extract'
          ? activeBlemishes.map((id) => {
              const point = BLEMISH_POINTS.find((item) => item.id === id);
              if (!point) return null;
              return (
                <span
                  key={id}
                  className="blemish-target"
                  style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
                  aria-hidden="true"
                />
              );
            })
          : null}
        <EffectLayer ref={effectsRef} />
        <div
          ref={overlayRef}
          className="stage-interaction"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          onContextMenu={(event) => event.preventDefault()}
          role="application"
          aria-label="Área de tratamiento interactiva"
        />
      </div>
      <div className="stage-client-chip">
        <span className="stage-client-avatar" style={{ background: skin.hex }} />
        <div>
          <span className="stage-client-name">{client.name}</span>
          <span className="stage-client-role">{client.title}</span>
        </div>
      </div>
    </div>
  );
}
