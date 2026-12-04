import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Coins,
  Crown,
  Lock,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import type {
  ClientDefinition,
  GameResult,
  Look,
  SalonProgress,
  Session,
} from '../types';
import {
  CLIENTS,
  HAIRSTYLES,
  WARDROBE_ITEMS,
  getSkinTone,
} from '../data/catalog';
import { getPlayerLevel } from '../state/progress';
import Character from './Character';

interface ResultScreenProps {
  session: Session;
  client: ClientDefinition;
  result: GameResult;
  progress: SalonProgress;
  onReplay: () => void;
  onNext: (client: ClientDefinition) => void;
  onLobby: () => void;
  onNotify: (message: string) => void;
}

function BEFORE_LOOK(session: Session, client: ClientDefinition): Look {
  return {
    ...session.look,
    skinTone: client.skinTone,
    hairColor: client.hairColor,
    hairstyle: client.hairstyle,
    eyeshadow: null,
    eyeliner: 'none',
    mascara: 'none',
    lipstick: null,
    blush: null,
    faceDetail: 'none',
    outfitType: 'separates',
    dress: null,
    top: null,
    skirt: null,
    shoes: null,
    necklace: null,
    earrings: null,
    bag: null,
    crown: null,
  };
}

const BEFORE_TREATMENT = {
  hair: { wet: 55, shampoo: 0, massage: 0, rinse: 0, condition: 0, dry: 0, comb: 0 },
  face: {
    cleanse: 0,
    scrub: 0,
    extract: 0,
    mask: 0,
    maskRinse: 0,
    moisturize: 0,
    removedBlemishes: [],
    maskId: 'rose',
  },
};

export default function ResultScreen({
  session,
  client,
  result,
  progress,
  onReplay,
  onNext,
  onLobby,
  onNotify,
}: ResultScreenProps) {
  const [reveal, setReveal] = useState(0.5);
  const [dragging, setDragging] = useState(false);
  const level = getPlayerLevel(progress);
  const nextClient = CLIENTS.find(
    (item) => item.level <= level && !progress.completed[item.id] && item.id !== client.id
  );
  const purchasedItems = [
    ...WARDROBE_ITEMS.filter((item) => progress.unlockedItems.includes(item.id)).slice(-3),
    ...HAIRSTYLES.filter((item) => progress.unlockedItems.includes(item.id)).slice(-2),
  ];
  const levelItems =
    result.unlockedCount > 0
      ? [
          ...HAIRSTYLES.filter(
            (item) => item.unlockLevel === result.newLevel && !item.cost
          ).map((item) => item.name),
          ...WARDROBE_ITEMS.filter(
            (item) => item.unlockLevel === result.newLevel && !item.cost
          ).map((item) => item.name),
        ]
      : [];
  const newItems = Array.from(
    new Set([
      ...levelItems,
      ...purchasedItems
        .map((item) => item?.name)
        .filter((name): name is string => Boolean(name)),
    ])
  ).slice(0, 6);
  const skin = getSkinTone(session.look.skinTone);

  const updateReveal = (clientX: number, element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    setReveal(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)));
  };

  const share = async () => {
    const text = `Conseguí ${result.stars} estrellas y ${result.score} puntos transformando a ${client.name} en Maison María ✨`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mi look en Maison María', text });
        return;
      } catch {
        // User dismissed the share sheet.
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        onNotify('Resultado copiado al portapapeles.');
        return;
      } catch {
        // Clipboard may be unavailable in insecure contexts.
      }
    }
    onNotify(text);
  };

  return (
    <div className="salon-result">
      <header className="result-topbar">
        <button type="button" className="game-back" onClick={onLobby}>
          <ArrowLeft size={18} />
          <span>Salón</span>
        </button>
        <div className="game-brand">
          <span className="game-brand-mark">MD</span>
          <div>
            <strong>Gran revelaci&oacute;n</strong>
            <small>{client.name} · {client.title}</small>
          </div>
        </div>
        <span className="coin-pill"><Coins size={15} /> +{result.coins}</span>
      </header>

      <main className="result-main">
        <motion.section
          className="result-hero"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="result-copy">
            <span className="result-eyebrow"><Sparkles size={14} /> Transformaci&oacute;n completada</span>
            <h1>Qued&oacute; <em>espectacular.</em></h1>
            <p>{result.reaction}</p>

            <div className="result-stars" aria-label={`${result.stars} de 5 estrellas`}>
              {Array.from({ length: 5 }).map((_, index) => (
                <motion.span
                  key={index}
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.25 + index * 0.12, type: 'spring', stiffness: 250 }}
                >
                  <Star size={34} className={index < result.stars ? 'is-filled' : ''} />
                </motion.span>
              ))}
            </div>

            <div className="result-score-card">
              <div>
                <span>PUNTUACI&Oacute;N</span>
                <strong>{result.score}<small>/100</small></strong>
              </div>
              <div>
                <span>RECOMPENSA</span>
                <strong className="reward"><Coins size={16} /> +{result.coins}</strong>
              </div>
              <div>
                <span>NIVEL</span>
                <strong>{result.newLevel}</strong>
              </div>
            </div>

            <div className="result-breakdown">
              {[
                ['Ritual de belleza', result.treatmentScore],
                ['Maquillaje', result.makeupScore],
                ['Peinado', result.hairScore],
                ['Vestuario', result.outfitScore],
              ].map(([label, value]) => (
                <div className="breakdown-row" key={label as string}>
                  <span>{label}</span>
                  <span className="breakdown-track"><i style={{ width: `${value as number}%` }} /></span>
                  <strong>{Math.round(value as number)}</strong>
                </div>
              ))}
            </div>

            <div className="result-actions">
              {nextClient ? (
                <button type="button" className="primary-cta" onClick={() => onNext(nextClient)}>
                  <Sparkles size={16} /> Atender a {nextClient.name}
                </button>
              ) : (
                <button type="button" className="primary-cta" onClick={onLobby}>
                  <Trophy size={16} /> Ver el sal&oacute;n
                </button>
              )}
              <button type="button" className="secondary-cta" onClick={onReplay}>
                <RotateCcw size={16} /> Mejorar este look
              </button>
              <button type="button" className="ghost-cta" onClick={share}>
                <Share2 size={16} /> Compartir
              </button>
            </div>

            {newItems.length > 0 ? (
              <div className="unlock-banner">
                <Crown size={17} />
                <div>
                  <strong>&iexcl;Nuevos looks desbloqueados!</strong>
                  <span>{newItems.join(', ')}</span>
                </div>
              </div>
            ) : null}
          </div>

          <div className="result-reveal-wrap">
            <div className="result-reveal-glow" style={{ background: `${skin.light}55` }} />
            <div
              className="before-after"
              onPointerDown={(event) => {
                setDragging(true);
                event.currentTarget.setPointerCapture?.(event.pointerId);
                updateReveal(event.clientX, event.currentTarget);
              }}
              onPointerMove={(event) => {
                if (dragging) updateReveal(event.clientX, event.currentTarget);
              }}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              role="slider"
              tabIndex={0}
              aria-label="Comparar antes y después"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(reveal * 100)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') setReveal((value) => Math.max(0, value - 0.08));
                if (event.key === 'ArrowRight') setReveal((value) => Math.min(1, value + 0.08));
              }}
            >
              <div className="before-layer">
                <Character
                  look={BEFORE_LOOK(session, client)}
                  treatment={BEFORE_TREATMENT}
                  before
                  robeColor={client.robeColor}
                  crop="full"
                  animated={false}
                />
              </div>
              <div className="after-layer" style={{ clipPath: `inset(0 0 0 ${reveal * 100}%)` }}>
                <Character
                  look={session.look}
                  treatment={{ hair: session.hair, face: session.face }}
                  robeColor={client.robeColor}
                  crop="full"
                  animated
                />
              </div>
              <span className="before-label">ANTES</span>
              <span className="after-label">DESPU&Eacute;S</span>
              <div className="wipe-handle" style={{ left: `${reveal * 100}%` }}>
                <span>↔</span>
              </div>
            </div>
            <p className="reveal-hint">Desliza para comparar el antes y el despu&eacute;s</p>
          </div>
        </motion.section>

        <section className="result-footer-note">
          <span><Lock size={13} /> Progreso guardado autom&aacute;ticamente</span>
          <span>Maison María Beauty Studio</span>
        </section>
      </main>
    </div>
  );
}
