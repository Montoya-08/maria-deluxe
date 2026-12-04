import { Check, ChevronRight, Lock, Sparkles } from 'lucide-react';
import { CLEAN_TREATMENT, HAIRSTYLES, HAIR_COLORS } from '../../data/catalog';
import { isItemUnlocked } from '../../state/progress';
import type { Look } from '../../types';
import Character from '../Character';
import type { PanelBaseProps } from './types';

export default function HairStylePanel({
  session,
  progress,
  level,
  onLook,
  onUnlock,
  onAdvance,
  onNotify,
}: PanelBaseProps) {
  const look = session.look;
  const previewLook: Look = {
    ...look,
    dress: null,
    top: null,
    skirt: null,
    shoes: null,
    necklace: null,
    earrings: null,
    bag: null,
    crown: null,
  };

  const selectStyle = (styleId: string, unlockLevel: number, cost?: number) => {
    const unlocked = isItemUnlocked({ id: styleId, unlockLevel, cost }, progress, level);
    if (unlocked) {
      onLook({ hairstyle: styleId });
      return;
    }
    if (unlockLevel > level) {
      onNotify(`Completa el nivel ${unlockLevel} para desbloquear este peinado.`);
      return;
    }
    if (cost) {
      if (progress.coins >= cost) {
        onUnlock(styleId, cost);
        onLook({ hairstyle: styleId });
      } else {
        onNotify(`Necesitas ${cost - progress.coins} monedas más para este peinado.`);
      }
      return;
    }
    onNotify(`Completa el nivel ${unlockLevel} para desbloquear este peinado.`);
  };

  return (
    <div className="panel-stack">
      <div className="panel-eyebrow">
        <Sparkles size={14} />
        Peinados
        <span className="panel-eyebrow-dot" />
        {HAIR_COLORS.find((color) => color.id === look.hairColor)?.name}
      </div>

      <div className="style-grid">
        {HAIRSTYLES.map((style) => {
          const unlocked = isItemUnlocked(style, progress, level);
          const selected = look.hairstyle === style.id;
          return (
            <button
              type="button"
              key={style.id}
              className={`style-card ${selected ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}`}
              onClick={() => selectStyle(style.id, style.unlockLevel, style.cost)}
              aria-pressed={selected}
            >
              <span className="style-preview">
                <Character look={{ ...previewLook, hairstyle: style.id }} treatment={CLEAN_TREATMENT} crop="head" animated={false} />
              </span>
              <span className="style-name">{style.name}</span>
              {selected ? <span className="style-check"><Check size={12} /></span> : null}
              {!unlocked ? (
                <span className="lock-badge">
                  <Lock size={10} />
                  {style.cost ? `${style.cost}` : `Nv. ${style.unlockLevel}`}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="makeup-section hair-color-section">
        <div className="section-heading">
          <h3>Color de cabello</h3>
          <p>Color, brillo y dimensión sobre el peinado elegido.</p>
        </div>
        <div className="color-wheel">
          {HAIR_COLORS.map((color) => (
            <button
              type="button"
              key={color.id}
              className={`hair-color ${look.hairColor === color.id ? 'is-selected' : ''}`}
              style={{ background: `linear-gradient(145deg, ${color.light}, ${color.hex} 46%, ${color.dark})` }}
              onClick={() => onLook({ hairColor: color.id })}
              title={color.name}
              aria-label={color.name}
              aria-pressed={look.hairColor === color.id}
            >
              {look.hairColor === color.id ? <Check size={14} /> : null}
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={onAdvance} className="panel-next is-ready">
        Continuar al vestuario
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
