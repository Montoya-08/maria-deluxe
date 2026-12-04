import {
  Check,
  ChevronRight,
  Circle,
  Droplets,
  FlaskConical,
  Heart,
  Sparkles,
  Target,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import {
  BLEMISH_POINTS,
  FACIAL_STEPS,
  FACIAL_STEP_INFO,
  MASKS,
} from '../../data/catalog';
import type { FacialStep } from '../../types';
import HoldButton from '../ui/HoldButton';
import type { PanelBaseProps } from './types';

const ICONS: Record<FacialStep, LucideIcon> = {
  cleanse: Droplets,
  scrub: Sparkles,
  extract: Target,
  mask: FlaskConical,
  maskRinse: Waves,
  moisturize: Heart,
};

function faceStepValue(step: FacialStep, session: PanelBaseProps['session']) {
  if (step === 'extract') {
    return Math.min(100, (session.face.removedBlemishes.length / BLEMISH_POINTS.length) * 100);
  }
  return Math.min(100, session.face[step] ?? 0);
}

export default function FacialPanel({
  session,
  onFaceStep,
  onAssist,
  onMask,
  onAdvance,
}: PanelBaseProps) {
  const active = session.activeFacialStep;
  const info = FACIAL_STEP_INFO[active];
  const Icon = ICONS[active];
  const progress = Math.round(faceStepValue(active, session));
  const complete = FACIAL_STEPS.every((step) => faceStepValue(step, session) >= 100);
  const remaining = BLEMISH_POINTS.length - session.face.removedBlemishes.length;
  const selectedMask = MASKS.find((mask) => mask.id === session.face.maskId) ?? MASKS[0];

  return (
    <div className="panel-stack">
      <div className="panel-eyebrow">
        <Sparkles size={14} />
        Tratamiento facial
        <span className="panel-eyebrow-dot" />
        Piel preparada
      </div>

      <div className="tool-card">
        <div className="tool-card-top">
          <span className="tool-icon"><Icon size={25} /></span>
          <div>
            <p className="tool-kicker">Herramienta activa</p>
            <h3>{info.label}</h3>
          </div>
          <span className="tool-percent">{progress}%</span>
        </div>
        <p className="tool-instruction">{info.instruction}</p>
        <div className="meter">
          <span style={{ width: `${progress}%` }} />
        </div>

        {active === 'extract' ? (
          <div className="extract-status">
            <span className="extract-dots">
              {BLEMISH_POINTS.map((point) => (
                <i
                  key={point.id}
                  className={session.face.removedBlemishes.includes(point.id) ? 'is-clear' : ''}
                />
              ))}
            </span>
            <span>{remaining === 0 ? '¡Piel despejada!' : `${remaining} por tratar`}</span>
          </div>
        ) : null}

        {active === 'mask' ? (
          <div className="mask-picker">
            <p className="mask-picker-title">Elige tu mascarilla</p>
            <div className="mask-grid">
              {MASKS.map((mask) => (
                <button
                  type="button"
                  key={mask.id}
                  onClick={() => onMask(mask.id)}
                  className={`mask-chip ${selectedMask.id === mask.id ? 'is-selected' : ''}`}
                  title={mask.description}
                >
                  <span className="mask-swatch" style={{ background: mask.color }}>
                    <span style={{ background: mask.glow }} />
                  </span>
                  <span>{mask.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {active === 'extract' ? (
          <div className="tool-tip">
            <span className="tool-tip-dot" />
            Toca los puntos rosados del rostro. Cada imperfección desaparece al instante.
          </div>
        ) : active === 'moisturize' ? (
          <div className="tool-tip">
            <span className="tool-tip-dot" />
            Toca suavemente el rostro o usa el botón para sellar la hidratación.
          </div>
        ) : (
          <div className="tool-tip">
            <span className="tool-tip-dot" />
            Desliza sobre el rostro o mantén pulsado el botón para aplicar el producto.
          </div>
        )}

        {active !== 'extract' ? (
          <HoldButton
            label={progress >= 100 ? 'Paso completado' : 'Aplicar sobre el rostro'}
            hint={progress >= 100 ? 'Puedes repetir el gesto' : 'Mantén pulsado para continuar'}
            disabled={progress >= 100}
            onHold={(dt) => onAssist(dt)}
          />
        ) : null}
      </div>

      <div className="step-list" aria-label="Pasos del tratamiento facial">
        {FACIAL_STEPS.map((step, index) => {
          const StepIcon = ICONS[step];
          const value = faceStepValue(step, session);
          const isDone = value >= 100;
          const isActive = active === step;
          return (
            <button
              type="button"
              key={step}
              onClick={() => onFaceStep(step)}
              className={`step-row ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
            >
              <span className="step-index">{isDone ? <Check size={13} /> : index + 1}</span>
              <span className="step-icon"><StepIcon size={15} /></span>
              <span className="step-copy">
                <strong>{FACIAL_STEP_INFO[step].short}</strong>
                <span className="step-mini-meter"><i style={{ width: `${value}%` }} /></span>
              </span>
              <span className="step-state">
                {isDone ? 'Listo' : step === 'extract' ? `${session.face.removedBlemishes.length}/5` : value > 0 ? `${Math.round(value)}%` : <Circle size={8} />}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdvance}
        className={`panel-next ${complete ? 'is-ready' : ''}`}
      >
        {complete ? 'Continuar al maquillaje' : 'Completa el facial para continuar'}
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
