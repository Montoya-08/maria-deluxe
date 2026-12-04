import {
  Brush,
  Check,
  ChevronRight,
  Circle,
  Droplets,
  FlaskConical,
  Hand,
  ShowerHead,
  Sparkles,
  Waves,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import { HAIR_STEPS, HAIR_STEP_INFO, getHairColor } from '../../data/catalog';
import type { HairStep } from '../../types';
import HoldButton from '../ui/HoldButton';
import type { PanelBaseProps } from './types';

const ICONS: Record<HairStep, LucideIcon> = {
  wet: Droplets,
  shampoo: FlaskConical,
  massage: Hand,
  rinse: ShowerHead,
  condition: Waves,
  dry: Wind,
  comb: Brush,
};

export default function HairPanel({
  session,
  onHairStep,
  onAssist,
  onAdvance,
}: PanelBaseProps) {
  const active = session.activeHairStep;
  const info = HAIR_STEP_INFO[active];
  const Icon = ICONS[active];
  const progress = Math.round(session.hair[active] ?? 0);
  const complete = HAIR_STEPS.every((step) => (session.hair[step] ?? 0) >= 100);
  const hairColor = getHairColor(session.look.hairColor);

  return (
    <div className="panel-stack">
      <div className="panel-eyebrow">
        <Sparkles size={14} />
        Ritual capilar
        <span className="panel-eyebrow-dot" />
        {hairColor.name}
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
          <span style={{ width: `${Math.min(100, progress)}%` }} />
        </div>
        <div className="tool-tip">
          <span className="tool-tip-dot" />
          También puedes usar esta herramienta directamente sobre el cabello.
        </div>
        <HoldButton
          label={progress >= 100 ? 'Tratamiento aplicado' : 'Aplicar con la herramienta'}
          hint={progress >= 100 ? 'Puedes repetirlo si quieres' : 'Mantén pulsado o desliza sobre el cabello'}
          disabled={progress >= 100}
          onHold={(dt) => onAssist(dt)}
        />
      </div>

      <div className="step-list" aria-label="Pasos del ritual capilar">
        {HAIR_STEPS.map((step, index) => {
          const StepIcon = ICONS[step];
          const value = Math.min(100, session.hair[step] ?? 0);
          const isDone = value >= 100;
          const isActive = active === step;
          return (
            <button
              type="button"
              key={step}
              onClick={() => onHairStep(step)}
              className={`step-row ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
            >
              <span className="step-index">{isDone ? <Check size={13} /> : index + 1}</span>
              <span className="step-icon"><StepIcon size={15} /></span>
              <span className="step-copy">
                <strong>{HAIR_STEP_INFO[step].short}</strong>
                <span className="step-mini-meter"><i style={{ width: `${value}%` }} /></span>
              </span>
              <span className="step-state">
                {isDone ? 'Listo' : value > 0 ? `${Math.round(value)}%` : <Circle size={8} />}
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
        {complete ? 'Continuar al tratamiento facial' : 'Sigue el ritual para desbloquear'}
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
