import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Coins,
  Crown,
  Droplets,
  HelpCircle,
  Scissors,
  Shirt,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import type {
  ClientDefinition,
  FacialStep,
  GameResult,
  GameStage,
  Look,
  SalonProgress,
  Session,
  StageInteraction,
} from '../types';
import {
  BLEMISH_POINTS,
  FACIAL_STEPS,
  FACIAL_STEP_INFO,
  HAIR_STEPS,
  HAIR_STEP_INFO,
} from '../data/catalog';
import {
  getFaceAverage,
  getHairAverage,
  getMissingRequirements,
  isFaceComplete,
  isHairComplete,
  scoreSession,
} from '../logic';
import { sound } from '../audio/SoundEngine';
import CharacterStage, { type StageAction } from './CharacterStage';
import HairPanel from './panels/HairPanel';
import FacialPanel from './panels/FacialPanel';
import MakeupPanel from './panels/MakeupPanel';
import HairStylePanel from './panels/HairStylePanel';
import WardrobePanel from './panels/WardrobePanel';

const STAGES: { id: GameStage; label: string; short: string; icon: typeof Droplets }[] = [
  { id: 'hair', label: 'Cabello', short: 'Cabello', icon: Droplets },
  { id: 'facial', label: 'Facial', short: 'Facial', icon: Sparkles },
  { id: 'makeup', label: 'Maquillaje', short: 'Makeup', icon: Wand2 },
  { id: 'hairstyle', label: 'Peinado', short: 'Peinado', icon: Scissors },
  { id: 'wardrobe', label: 'Vestuario', short: 'Estilo', icon: Shirt },
];

interface GameScreenProps {
  session: Session;
  client: ClientDefinition;
  progress: SalonProgress;
  level: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onSession: (updater: (previous: Session) => Session) => void;
  onFinish: (result: GameResult) => void;
  onExit: () => void;
  onUnlock: (itemId: string, cost: number) => void;
  onNotify: (message: string) => void;
  onHelp: () => void;
}

function faceStepValue(session: Session, step: FacialStep) {
  if (step === 'extract') {
    return Math.min(100, (session.face.removedBlemishes.length / BLEMISH_POINTS.length) * 100);
  }
  return Math.min(100, session.face[step] ?? 0);
}

function isInHair(x: number, y: number) {
  return x >= 0.15 && x <= 0.85 && y >= 0.05 && y <= 0.7;
}

function isInFace(x: number, y: number) {
  return x >= 0.3 && x <= 0.7 && y >= 0.13 && y <= 0.41;
}

export default function GameScreen({
  session,
  client,
  progress,
  level,
  soundOn,
  onToggleSound,
  onSession,
  onFinish,
  onExit,
  onUnlock,
  onNotify,
  onHelp,
}: GameScreenProps) {
  const [celebrateSignal, setCelebrateSignal] = useState(0);
  const lastSoundRef = useRef(0);
  const lastWrongRef = useRef(0);
  const prevHairRef = useRef(session.hair);
  const prevFaceRef = useRef({
    cleanse: session.face.cleanse,
    scrub: session.face.scrub,
    extract: session.face.removedBlemishes.length,
    mask: session.face.mask,
    maskRinse: session.face.maskRinse,
    moisturize: session.face.moisturize,
  });
  const advanceTimerRef = useRef<number | null>(null);

  const hairInfo = HAIR_STEP_INFO[session.activeHairStep];
  const faceInfo = FACIAL_STEP_INFO[session.activeFacialStep];

  const interaction: StageInteraction =
    session.stage === 'hair'
      ? {
          kind: 'hair',
          step: session.activeHairStep,
          mode: hairInfo.mode,
          target: 'hair',
          effect: hairInfo.effect,
          instruction: hairInfo.instruction,
        }
      : session.stage === 'facial'
        ? {
            kind: 'face',
            step: session.activeFacialStep,
            mode: faceInfo.mode,
            target: 'face',
            effect: faceInfo.effect,
            instruction: faceInfo.instruction,
          }
        : null;

  const activeBlemishes = BLEMISH_POINTS.filter(
    (point) => !session.face.removedBlemishes.includes(point.id)
  ).map((point) => point.id);

  useEffect(() => {
    sound.setMuted(!soundOn);
  }, [soundOn]);

  useEffect(() => {
    return () => {
      sound.stopAllLoops();
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  // Celebrate and auto-advance each completed hair step exactly once.
  useEffect(() => {
    const crossed = HAIR_STEPS.filter(
      (step) => session.hair[step] >= 100 && (prevHairRef.current[step] ?? 0) < 100
    );
    prevHairRef.current = session.hair;
    if (crossed.length === 0) return;
    const step = crossed[0];
    sound.play('success');
    setCelebrateSignal((value) => value + 1);
    onNotify(`${HAIR_STEP_INFO[step].label} completado`);
    const next = HAIR_STEPS.find((item) => session.hair[item] < 100);
    if (next) {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        onSession((previous) => ({ ...previous, activeHairStep: next }));
      }, 900);
    } else {
      onNotify('Cabello impecable. Elige peinado cuando quieras.');
    }
  }, [session.hair, onNotify, onSession]);

  // Same feedback for the facial ritual.
  useEffect(() => {
    const current = {
      cleanse: session.face.cleanse,
      scrub: session.face.scrub,
      extract: session.face.removedBlemishes.length,
      mask: session.face.mask,
      maskRinse: session.face.maskRinse,
      moisturize: session.face.moisturize,
    };
    const completed: FacialStep[] = [];
    if (current.cleanse >= 100 && prevFaceRef.current.cleanse < 100) completed.push('cleanse');
    if (current.scrub >= 100 && prevFaceRef.current.scrub < 100) completed.push('scrub');
    if (current.extract >= BLEMISH_POINTS.length && prevFaceRef.current.extract < BLEMISH_POINTS.length) completed.push('extract');
    if (current.mask >= 100 && prevFaceRef.current.mask < 100) completed.push('mask');
    if (current.maskRinse >= 100 && prevFaceRef.current.maskRinse < 100) completed.push('maskRinse');
    if (current.moisturize >= 100 && prevFaceRef.current.moisturize < 100) completed.push('moisturize');
    prevFaceRef.current = current;
    if (completed.length === 0) return;
    const step = completed[0];
    sound.play('success');
    setCelebrateSignal((value) => value + 1);
    onNotify(`${FACIAL_STEP_INFO[step].label} completado`);
    const next = FACIAL_STEPS.find((item) => faceStepValue(session, item) < 100);
    if (next) {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        onSession((previous) => ({ ...previous, activeFacialStep: next }));
      }, 900);
    } else {
      onNotify('Piel luminosa y lista para el maquillaje.');
    }
  }, [session.face, session, onNotify, onSession]);

  const rateSound = (name: Parameters<typeof sound.play>[0], interval = 130) => {
    const now = performance.now();
    if (now - lastSoundRef.current > interval) {
      lastSoundRef.current = now;
      sound.play(name);
    }
  };

  const addHairProgress = (amount: number) => {
    const step = session.activeHairStep;
    if (amount <= 0) return;
    onSession((previous) => ({
      ...previous,
      hair: {
        ...previous.hair,
        [step]: Math.min(100, (previous.hair[step] ?? 0) + amount),
      },
    }));
  };

  const addFaceProgress = (field: Exclude<FacialStep, 'extract'>, amount: number) => {
    if (amount <= 0) return;
    onSession((previous) => ({
      ...previous,
      face: {
        ...previous.face,
        [field]: Math.min(100, previous.face[field] + amount),
      },
    }));
  };

  const removeBlemish = (x: number, y: number) => {
    const closest = activeBlemishes
      .map((id) => {
        const point = BLEMISH_POINTS.find((item) => item.id === id);
        return point
          ? { id, distance: Math.hypot(point.x - x, point.y - y) }
          : { id, distance: 99 };
      })
      .sort((a, b) => a.distance - b.distance)[0];
    if (!closest || closest.distance > 0.045) {
      if (performance.now() - lastWrongRef.current > 1200) {
        lastWrongRef.current = performance.now();
        onNotify('Toca directamente los puntos rosados del rostro.');
        sound.play('error');
      }
      return;
    }
    onSession((previous) => {
      if (previous.face.removedBlemishes.includes(closest.id)) return previous;
      const removed = [...previous.face.removedBlemishes, closest.id];
      return {
        ...previous,
        face: {
          ...previous.face,
          removedBlemishes: removed,
          extract: (removed.length / BLEMISH_POINTS.length) * 100,
        },
      };
    });
    sound.play('pop');
  };

  const handleStageAction = (action: StageAction) => {
    if (session.stage === 'hair') {
      const step = session.activeHairStep;
      const info = HAIR_STEP_INFO[step];
      const inZone = isInHair(action.x, action.y);
      if (action.event === 'down' && !inZone && performance.now() - lastWrongRef.current > 1600) {
        lastWrongRef.current = performance.now();
        onNotify('Acerca la herramienta al cabello para empezar.');
      }
      if (!inZone) return;
      let amount = 0;
      if (info.mode === 'hold' && (action.event === 'hold' || action.event === 'down')) {
        amount = Math.max(0.4, action.dt * 31);
      }
      if (info.mode === 'move' && action.event === 'move') {
        amount = action.distance * 86;
      }
      if (amount > 0) {
        addHairProgress(amount);
        if (info.effect === 'water') rateSound('spray', 150);
        else if (info.effect === 'foam' || info.effect === 'cream') rateSound('bubble', 220);
        else if (info.effect === 'comb') rateSound('comb', 110);
      }
      return;
    }

    if (session.stage !== 'facial') return;
    const step = session.activeFacialStep;
    const info = FACIAL_STEP_INFO[step];
    const inZone = isInFace(action.x, action.y);
    if (step === 'extract') {
      if (action.event === 'down') removeBlemish(action.x, action.y);
      return;
    }
    if (action.event === 'down' && !inZone && performance.now() - lastWrongRef.current > 1600) {
      lastWrongRef.current = performance.now();
      onNotify('Acerca la herramienta al rostro para aplicar el producto.');
    }
    if (!inZone) return;
    let amount = 0;
    if (info.mode === 'hold' && (action.event === 'hold' || action.event === 'down')) {
      amount = Math.max(0.4, action.dt * 32);
    }
    if (info.mode === 'move' && action.event === 'move') {
      amount = action.distance * 88;
    }
    if (info.mode === 'tap' && action.event === 'down') {
      amount = 14;
    }
    if (amount > 0) {
      addFaceProgress(step, amount);
      if (info.effect === 'water') rateSound('spray', 160);
      else if (info.effect === 'foam' || info.effect === 'cream' || info.effect === 'petal') rateSound('bubble', 240);
      else if (info.effect === 'sparkle') rateSound('sparkle', 300);
    }
  };

  const handleAssist = (dt: number) => {
    if (session.stage === 'hair') {
      const info = HAIR_STEP_INFO[session.activeHairStep];
      addHairProgress(dt * (info.mode === 'hold' ? 32 : 34));
      if (info.effect === 'water') rateSound('spray', 160);
      else if (info.effect === 'foam' || info.effect === 'cream') rateSound('bubble', 250);
      return;
    }
    if (session.stage === 'facial') {
      const step = session.activeFacialStep;
      if (step === 'extract') return;
      addFaceProgress(step, dt * (FACIAL_STEP_INFO[step].mode === 'tap' ? 48 : 34));
      rateSound(FACIAL_STEP_INFO[step].effect === 'water' ? 'spray' : 'bubble', 240);
    }
  };

  const handleLook = (patch: Partial<Look>) => {
    sound.play('swatch');
    onSession((previous) => ({ ...previous, look: { ...previous.look, ...patch } }));
  };

  const handleMask = (maskId: string) => {
    sound.play('swatch');
    onSession((previous) => ({ ...previous, face: { ...previous.face, maskId } }));
  };

  const changeStage = (stage: GameStage) => {
    sound.play('click');
    onSession((previous) => ({ ...previous, stage }));
  };

  const handleAdvance = () => {
    if (session.stage === 'hair') {
      if (!isHairComplete(session)) {
        onNotify('Completa los 7 pasos del cabello para continuar.');
        sound.play('error');
        return;
      }
      sound.play('click');
      onSession((previous) => ({
        ...previous,
        stage: 'facial',
        activeFacialStep: FACIAL_STEPS.find((step) => faceStepValue(previous, step) < 100) ?? 'cleanse',
      }));
      return;
    }
    if (session.stage === 'facial') {
      if (!isFaceComplete(session)) {
        onNotify('Termina el tratamiento facial antes de maquillar.');
        sound.play('error');
        return;
      }
      sound.play('click');
      onSession((previous) => ({ ...previous, stage: 'makeup' }));
      return;
    }
    if (session.stage === 'makeup') {
      sound.play('click');
      onSession((previous) => ({ ...previous, stage: 'hairstyle' }));
      return;
    }
    if (session.stage === 'hairstyle') {
      sound.play('click');
      onSession((previous) => ({ ...previous, stage: 'wardrobe' }));
      return;
    }
    handleFinish();
  };

  const handleFinish = () => {
    const missing = getMissingRequirements(session);
    if (missing.length > 0) {
      const first = missing[0];
      sound.play('error');
      onNotify(`Falta: ${first.label}.`);
      onSession((previous) => ({
        ...previous,
        stage: first.stage as GameStage,
        activeHairStep:
          first.stage === 'hair'
            ? HAIR_STEPS.find((step) => previous.hair[step] < 100) ?? previous.activeHairStep
            : previous.activeHairStep,
        activeFacialStep:
          first.stage === 'facial'
            ? FACIAL_STEPS.find((step) => faceStepValue(previous, step) < 100) ?? previous.activeFacialStep
            : previous.activeFacialStep,
      }));
      return;
    }
    const result = scoreSession(session, client, progress);
    const existing = progress.completed[client.id];
    const earned = existing
      ? result.score > existing.bestScore
        ? Math.round((client.reward + result.stars * 15) * 0.5)
        : 25
      : client.reward + result.stars * 15;
    sound.play('success');
    onFinish({ ...result, coins: earned });
  };

  const overall = Math.round(
    (getHairAverage(session) + getFaceAverage(session) + (session.look.lipstick ? 100 : 0)) / 3
  );
  const missing = getMissingRequirements(session);

  return (
    <div className="salon-game-shell">
      <header className="game-topbar">
        <button type="button" onClick={onExit} className="game-back" aria-label="Volver al salón">
          <ArrowLeft size={18} />
          <span>Salón</span>
        </button>
        <div className="game-brand">
          <span className="game-brand-mark">MD</span>
          <div>
            <strong>Maison María</strong>
            <small>Beauty Studio</small>
          </div>
        </div>
        <div className="game-top-actions">
          <span className="coin-pill" title="Monedas disponibles">
            <Coins size={15} />
            {progress.coins}
          </span>
          <button
            type="button"
            className="icon-button"
            onClick={() => {
              sound.unlock();
              onToggleSound();
            }}
            aria-label={soundOn ? 'Silenciar sonido' : 'Activar sonido'}
            title={soundOn ? 'Silenciar sonido' : 'Activar sonido'}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button type="button" className="icon-button" onClick={onHelp} aria-label="Cómo jugar" title="Cómo jugar">
            <HelpCircle size={17} />
          </button>
          <button type="button" className="game-finish-top" onClick={handleFinish}>
            <Trophy size={15} />
            <span>Finalizar</span>
          </button>
        </div>
      </header>

      <nav className="stage-nav" aria-label="Etapas del cambio de imagen">
        {STAGES.map((stage, index) => {
          const Icon = stage.icon;
          const done =
            stage.id === 'hair'
              ? isHairComplete(session)
              : stage.id === 'facial'
                ? isFaceComplete(session)
                : false;
          return (
            <button
              type="button"
              key={stage.id}
              className={`stage-nav-item ${session.stage === stage.id ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
              onClick={() => changeStage(stage.id)}
              aria-current={session.stage === stage.id ? 'step' : undefined}
            >
              <span className="stage-nav-icon">
                {done ? <Check size={14} /> : <Icon size={14} />}
              </span>
              <span className="stage-nav-copy">
                <small>{String(index + 1).padStart(2, '0')}</small>
                <strong>{stage.label}</strong>
              </span>
            </button>
          );
        })}
        <div className="stage-nav-progress" aria-hidden="true">
          <span style={{ width: `${Math.min(100, overall)}%` }} />
        </div>
      </nav>

      <main className="game-main">
        <section className="game-stage-column" aria-label="Vista de la clienta">
          <CharacterStage
            clientId={session.clientId}
            look={session.look}
            treatment={{ hair: session.hair, face: session.face }}
            stage={session.stage}
            interaction={interaction}
            activeBlemishes={activeBlemishes}
            celebrateSignal={celebrateSignal}
            onAction={handleStageAction}
          />
          <div className="stage-overlay-note">
            <span className="stage-overlay-sparkle"><Sparkles size={13} /></span>
            {interaction
              ? interaction.instruction
              : session.stage === 'makeup'
                ? 'Toca los productos del panel: cada elección se aplica al instante.'
                : session.stage === 'hairstyle'
                  ? 'Prueba peinados y colores. El cambio es inmediato.'
                  : session.stage === 'wardrobe'
                    ? 'Combina prendas, zapatos y accesorios. Todo es reversible.'
                    : 'Elige una etapa para seguir transformando el look.'}
          </div>
          <div className="stage-badge">
            <Crown size={13} />
            Nivel {client.level} · {client.title}
          </div>
        </section>

        <aside className="game-panel" aria-label="Panel de herramientas">
          <AnimatePresence mode="wait">
            <motion.div
              key={session.stage}
              className="panel-scroll"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {session.stage === 'hair' ? (
                <HairPanel
                  session={session}
                  client={client}
                  progress={progress}
                  level={level}
                  onLook={handleLook}
                  onUnlock={onUnlock}
                  onHairStep={(step) => {
                    sound.play('click');
                    onSession((previous) => ({ ...previous, activeHairStep: step }));
                  }}
                  onFaceStep={() => undefined}
                  onAssist={handleAssist}
                  onMask={handleMask}
                  onAdvance={handleAdvance}
                  onNotify={onNotify}
                />
              ) : null}
              {session.stage === 'facial' ? (
                <FacialPanel
                  session={session}
                  client={client}
                  progress={progress}
                  level={level}
                  onLook={handleLook}
                  onUnlock={onUnlock}
                  onHairStep={() => undefined}
                  onFaceStep={(step) => {
                    sound.play('click');
                    onSession((previous) => ({ ...previous, activeFacialStep: step }));
                  }}
                  onAssist={handleAssist}
                  onMask={handleMask}
                  onAdvance={handleAdvance}
                  onNotify={onNotify}
                />
              ) : null}
              {session.stage === 'makeup' ? (
                <MakeupPanel
                  session={session}
                  client={client}
                  progress={progress}
                  level={level}
                  onLook={handleLook}
                  onUnlock={onUnlock}
                  onHairStep={() => undefined}
                  onFaceStep={() => undefined}
                  onAssist={() => undefined}
                  onMask={() => undefined}
                  onAdvance={handleAdvance}
                  onNotify={onNotify}
                />
              ) : null}
              {session.stage === 'hairstyle' ? (
                <HairStylePanel
                  session={session}
                  client={client}
                  progress={progress}
                  level={level}
                  onLook={handleLook}
                  onUnlock={onUnlock}
                  onHairStep={() => undefined}
                  onFaceStep={() => undefined}
                  onAssist={() => undefined}
                  onMask={() => undefined}
                  onAdvance={handleAdvance}
                  onNotify={onNotify}
                />
              ) : null}
              {session.stage === 'wardrobe' ? (
                <WardrobePanel
                  session={session}
                  client={client}
                  progress={progress}
                  level={level}
                  onLook={handleLook}
                  onUnlock={onUnlock}
                  onHairStep={() => undefined}
                  onFaceStep={() => undefined}
                  onAssist={() => undefined}
                  onMask={() => undefined}
                  onAdvance={handleAdvance}
                  onNotify={onNotify}
                />
              ) : null}
            </motion.div>
          </AnimatePresence>

          {missing.length > 0 ? (
            <div className="panel-requirement-strip" title={missing.map((item) => item.label).join(' · ')}>
              <span className="requirement-dot" />
              {missing.length === 1 ? missing[0].label : `${missing.length} detalles para finalizar`}
            </div>
          ) : (
            <div className="panel-requirement-strip is-ready">
              <span className="requirement-dot" />
              Todo listo para la gran revelación
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
