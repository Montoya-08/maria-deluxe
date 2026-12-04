import { useState } from 'react';
import { Check, ChevronRight, Droplet, Eye, Palette, Sparkles, Stars, Wand2 } from 'lucide-react';
import {
  BLUSHES,
  EYESHADOWS,
  EYELINERS,
  FACE_DETAILS,
  LIPSTICKS,
  MASCARAS,
  SKIN_TONES,
} from '../../data/catalog';
import type { FaceDetail, Look } from '../../types';
import type { PanelBaseProps } from './types';

type MakeupTab = 'base' | 'blush' | 'eyes' | 'liner' | 'lashes' | 'lips' | 'details';

const TABS: { id: MakeupTab; label: string; icon: typeof Palette }[] = [
  { id: 'base', label: 'Base', icon: Palette },
  { id: 'blush', label: 'Rubor', icon: Droplet },
  { id: 'eyes', label: 'Ojos', icon: Eye },
  { id: 'liner', label: 'Delineado', icon: Wand2 },
  { id: 'lashes', label: 'Pestañas', icon: Sparkles },
  { id: 'lips', label: 'Labios', icon: Stars },
  { id: 'details', label: 'Detalles', icon: Sparkles },
];

function Swatch({
  color,
  name,
  selected,
  onClick,
  size = 'md',
}: {
  color: string;
  name: string;
  selected: boolean;
  onClick: () => void;
  size?: 'sm' | 'md';
}) {
  return (
    <button
      type="button"
      className={`swatch ${selected ? 'is-selected' : ''} swatch-${size}`}
      onClick={onClick}
      title={name}
      aria-label={name}
      aria-pressed={selected}
    >
      <span className="swatch-color" style={{ background: color }}>
        {selected ? <Check size={14} /> : null}
      </span>
      <span className="swatch-name">{name}</span>
    </button>
  );
}

function NoneCard({ selected, onClick }: { selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`none-card ${selected ? 'is-selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span>Sin producto</span>
      {selected ? <Check size={13} /> : null}
    </button>
  );
}

export default function MakeupPanel({ session, onLook, onAdvance }: PanelBaseProps) {
  const [tab, setTab] = useState<MakeupTab>('base');
  const look = session.look;
  const isComplete = Boolean(look.lipstick) && Boolean(look.eyeshadow || look.blush);

  const update = (patch: Partial<Look>) => onLook(patch);

  return (
    <div className="panel-stack">
      <div className="panel-eyebrow">
        <Sparkles size={14} />
        Maquillaje profesional
        <span className="panel-eyebrow-dot" />
        {isComplete ? 'Look listo' : 'Elige tus productos'}
      </div>

      <div className="makeup-tabs" role="tablist" aria-label="Categorías de maquillaje">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`makeup-tab ${tab === item.id ? 'is-active' : ''}`}
            >
              <Icon size={14} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="makeup-workspace">
        {tab === 'base' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Base y tono de piel</h3>
              <p>Unifica el tono del rostro y del cuerpo con un acabado luminoso.</p>
            </div>
            <div className="swatch-grid">
              {SKIN_TONES.map((tone) => (
                <Swatch
                  key={tone.id}
                  color={`linear-gradient(145deg, ${tone.light}, ${tone.hex} 55%, ${tone.shade})`}
                  name={tone.name}
                  selected={look.skinTone === tone.id}
                  onClick={() => update({ skinTone: tone.id })}
                />
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'blush' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Rubor</h3>
              <p>Un toque de color en las mejillas para despertar el rostro.</p>
            </div>
            <NoneCard selected={!look.blush} onClick={() => update({ blush: null })} />
            <div className="swatch-grid">
              {BLUSHES.map((blush) => (
                <Swatch
                  key={blush.id}
                  color={`radial-gradient(circle at 35% 30%, #ffffffaa, ${blush.color})`}
                  name={blush.name}
                  selected={look.blush === blush.id}
                  onClick={() => update({ blush: blush.id })}
                />
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'eyes' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Sombras de ojos</h3>
              <p>Difumina el color sobre el párpado con un acabado de alta costura.</p>
            </div>
            <NoneCard selected={!look.eyeshadow} onClick={() => update({ eyeshadow: null })} />
            <div className="swatch-grid">
              {EYESHADOWS.map((shadow) => (
                <Swatch
                  key={shadow.id}
                  color={`radial-gradient(circle at 35% 30%, #ffffff88, ${shadow.color})`}
                  name={shadow.name}
                  selected={look.eyeshadow === shadow.id}
                  onClick={() => update({ eyeshadow: shadow.id })}
                />
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'liner' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Delineadores</h3>
              <p>Define la mirada con un trazo fino, un wing o un gráfico editorial.</p>
            </div>
            <div className="option-grid">
              {EYELINERS.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={`option-card ${look.eyeliner === option.id ? 'is-selected' : ''}`}
                  onClick={() => update({ eyeliner: option.id })}
                  aria-pressed={look.eyeliner === option.id}
                >
                  <span className={`liner-preview liner-${option.type}`} style={{ color: option.color }}>
                    <i />
                  </span>
                  <span>{option.name}</span>
                  {look.eyeliner === option.id ? <Check size={13} /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'lashes' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Máscara de pestañas</h3>
              <p>Define, eleva y da volumen a la mirada.</p>
            </div>
            <div className="option-grid">
              {MASCARAS.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={`option-card ${look.mascara === option.id ? 'is-selected' : ''}`}
                  onClick={() => update({ mascara: option.id })}
                  aria-pressed={look.mascara === option.id}
                >
                  <span className={`lash-preview lash-${option.type}`}>
                    <i /><i /><i />
                  </span>
                  <span>{option.name}</span>
                  {look.mascara === option.id ? <Check size={13} /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'lips' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Labiales</h3>
              <p>El último gesto del look. Elige tu acabado favorito.</p>
            </div>
            <NoneCard selected={!look.lipstick} onClick={() => update({ lipstick: null })} />
            <div className="swatch-grid">
              {LIPSTICKS.map((lip) => (
                <Swatch
                  key={lip.id}
                  color={`linear-gradient(145deg, #ffffff55, ${lip.color})`}
                  name={lip.name}
                  selected={look.lipstick === lip.id}
                  onClick={() => update({ lipstick: lip.id })}
                />
              ))}
            </div>
            <div className="finish-toggle" role="group" aria-label="Acabado del labial">
              <button
                type="button"
                className={look.lipFinish === 'matte' ? 'is-selected' : ''}
                onClick={() => update({ lipFinish: 'matte' })}
              >
                Mate
              </button>
              <button
                type="button"
                className={look.lipFinish === 'gloss' ? 'is-selected' : ''}
                onClick={() => update({ lipFinish: 'gloss' })}
              >
                Gloss
              </button>
            </div>
          </div>
        ) : null}

        {tab === 'details' ? (
          <div className="makeup-section">
            <div className="section-heading">
              <h3>Detalles faciales</h3>
              <p>Pecas, cristales o un lunar: el detalle que hace único el look.</p>
            </div>
            <div className="detail-grid">
              {FACE_DETAILS.map((detail) => (
                <button
                  type="button"
                  key={detail.id}
                  className={`detail-card ${look.faceDetail === detail.id ? 'is-selected' : ''}`}
                  onClick={() => update({ faceDetail: detail.id as FaceDetail })}
                  aria-pressed={look.faceDetail === detail.id}
                >
                  <span className={`detail-preview detail-${detail.id}`} style={{ color: detail.color }}>
                    <i /><i /><i /><i />
                  </span>
                  <span>{detail.name}</span>
                  {look.faceDetail === detail.id ? <Check size={13} /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="makeup-summary">
        <span>Base {SKIN_TONES.find((tone) => tone.id === look.skinTone)?.name}</span>
        <span>{look.eyeshadow ? 'Sombra aplicada' : 'Sin sombra'}</span>
        <span>{look.lipstick ? 'Labial elegido' : 'Sin labial'}</span>
      </div>

      <button
        type="button"
        onClick={onAdvance}
        className={`panel-next ${isComplete ? 'is-ready' : ''}`}
      >
        {isComplete ? 'Continuar al peinado' : 'Sigue maquillando o continúa'}
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
