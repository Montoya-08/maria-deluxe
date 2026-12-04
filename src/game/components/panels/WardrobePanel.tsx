import { useState } from 'react';
import { Check, ChevronRight, Coins, Lock, Sparkles } from 'lucide-react';
import {
  WARDROBE_CATEGORIES,
  itemsForCategory,
} from '../../data/catalog';
import { isItemUnlocked } from '../../state/progress';
import type { Look, WardrobeCategory, WardrobeItem } from '../../types';
import WardrobeThumb from './WardrobeThumb';
import type { PanelBaseProps } from './types';

const NONE_LABELS: Partial<Record<WardrobeCategory, string>> = {
  necklace: 'Sin collar',
  earrings: 'Sin pendientes',
  bag: 'Sin bolso',
  crown: 'Sin corona',
};

export default function WardrobePanel({
  session,
  progress,
  level,
  onLook,
  onUnlock,
  onAdvance,
  onNotify,
}: PanelBaseProps) {
  const [category, setCategory] = useState<WardrobeCategory>('dress');
  const look = session.look;
  const items = itemsForCategory(category);
  const selectedId =
    category === 'dress'
      ? look.outfitType === 'dress'
        ? look.dress
        : null
      : category === 'top'
        ? look.outfitType === 'separates'
          ? look.top
          : null
        : category === 'skirt'
          ? look.outfitType === 'separates'
            ? look.skirt
            : null
          : (look[category] as string | null);

  const applyItem = (item: WardrobeItem) => {
    if (item.category === 'dress') {
      onLook({ outfitType: 'dress', dress: item.id });
      return;
    }
    if (item.category === 'top') {
      onLook({
        outfitType: 'separates',
        top: item.id,
        skirt: look.skirt ?? 'skirt-pleated',
      });
      return;
    }
    if (item.category === 'skirt') {
      onLook({
        outfitType: 'separates',
        skirt: item.id,
        top: look.top ?? 'top-silk',
      });
      return;
    }
    onLook({ [item.category]: item.id } as Partial<Look>);
  };

  const selectItem = (item: WardrobeItem) => {
    const unlocked = isItemUnlocked(item, progress, level);
    if (unlocked) {
      applyItem(item);
      return;
    }
    if (item.unlockLevel > level) {
      onNotify(`Completa el nivel ${item.unlockLevel} para desbloquear “${item.name}”.`);
      return;
    }
    if (item.cost) {
      if (progress.coins >= item.cost) {
        onUnlock(item.id, item.cost);
        applyItem(item);
      } else {
        onNotify(`Te faltan ${item.cost - progress.coins} monedas para desbloquear “${item.name}”.`);
      }
      return;
    }
    onNotify(`Completa el nivel ${item.unlockLevel} para desbloquear “${item.name}”.`);
  };

  return (
    <div className="panel-stack">
      <div className="panel-eyebrow">
        <Sparkles size={14} />
        Vestuario &amp; accesorios
        <span className="panel-eyebrow-dot" />
        <span className="coin-inline"><Coins size={12} /> {progress.coins}</span>
      </div>

      <div className="wardrobe-tabs" role="tablist" aria-label="Categorías del armario">
        {WARDROBE_CATEGORIES.map((item) => (
          <button
            type="button"
            key={item.id}
            role="tab"
            aria-selected={category === item.id}
            className={`wardrobe-tab ${category === item.id ? 'is-active' : ''}`}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="wardrobe-grid">
        {NONE_LABELS[category] ? (
          <button
            type="button"
            className={`wardrobe-card none-wardrobe ${selectedId === null ? 'is-selected' : ''}`}
            onClick={() => onLook({ [category]: null } as Partial<Look>)}
          >
            <span className="none-wardrobe-mark">×</span>
            <span className="wardrobe-name">{NONE_LABELS[category]}</span>
            {selectedId === null ? <span className="selected-mark"><Check size={11} /></span> : null}
          </button>
        ) : null}

        {items.map((item) => {
          const unlocked = isItemUnlocked(item, progress, level);
          const selected = selectedId === item.id;
          return (
            <button
              type="button"
              key={item.id}
              className={`wardrobe-card ${selected ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}`}
              onClick={() => selectItem(item)}
              aria-pressed={selected}
            >
              <span className="wardrobe-preview">
                <WardrobeThumb item={item} />
              </span>
              <span className="wardrobe-name">{item.name}</span>
              {selected ? <span className="selected-mark"><Check size={11} /></span> : null}
              {!unlocked ? (
                <span className="lock-badge wardrobe-lock">
                  <Lock size={10} />
                  {item.cost ? item.cost : `Nv. ${item.unlockLevel}`}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="wardrobe-actions">
        <span className="wardrobe-hint">
          {category === 'dress'
            ? 'Los vestidos reemplazan el conjunto de blusa y falda.'
            : category === 'top' || category === 'skirt'
              ? 'Los conjuntos combinan blusa + falda al instante.'
              : 'Toca una pieza para probarla. Puedes cambiarla cuando quieras.'}
        </span>
      </div>

      <button type="button" onClick={onAdvance} className="panel-next is-ready">
        Ver resultado final
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
