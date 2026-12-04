import {
  Coins,
  Crown,
  Droplets,
  Heart,
  HelpCircle,
  Lock,
  Play,
  Scissors,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wand2,
  Shirt,
} from 'lucide-react';
import type { ClientDefinition, Look, SalonProgress, Session } from '../types';
import { CLEAN_TREATMENT, CLIENTS, WARDROBE_ITEMS, HAIRSTYLES, getSkinTone } from '../data/catalog';
import { getPlayerLevel, isItemUnlocked } from '../state/progress';
import Character from './Character';

const FEATURED_LOOK: Look = {
  skinTone: 'ivory',
  hairColor: 'caramel',
  hairstyle: 'hollywood',
  eyeshadow: 'champagne',
  eyeliner: 'wing',
  mascara: 'volume',
  lipstick: 'rose',
  lipFinish: 'gloss',
  blush: 'petal',
  faceDetail: 'gems',
  outfitType: 'dress',
  dress: 'dress-rose',
  top: null,
  skirt: null,
  shoes: 'shoes-nude',
  necklace: 'necklace-pearl',
  earrings: 'earrings-drops',
  bag: 'bag-clutch',
  crown: 'crown-tiara',
};

interface LobbyScreenProps {
  progress: SalonProgress;
  session: Session | null;
  soundOn: boolean;
  onToggleSound: () => void;
  onStart: (client: ClientDefinition) => void;
  onResume: () => void;
  onHelp: () => void;
}

function Stars({ count, size = 12 }: { count: number; size?: number }) {
  return (
    <span className="stars-row" aria-label={`${count} de 5 estrellas`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} size={size} className={index < count ? 'is-filled' : ''} />
      ))}
    </span>
  );
}

export default function LobbyScreen({
  progress,
  session,
  soundOn,
  onToggleSound,
  onStart,
  onResume,
  onHelp,
}: LobbyScreenProps) {
  const level = getPlayerLevel(progress);
  const completedCount = Object.keys(progress.completed).length;
  const totalStars = Object.values(progress.completed).reduce((sum, item) => sum + item.stars, 0);
  const unlockedInventory =
    WARDROBE_ITEMS.filter((item) => isItemUnlocked(item, progress, level)).length +
    HAIRSTYLES.filter((style) => isItemUnlocked(style, progress, level)).length;
  const nextClient = CLIENTS.find((client) => client.level <= level && !progress.completed[client.id])
    ?? CLIENTS.find((client) => client.level <= level)
    ?? CLIENTS[0];
  const sessionClient = session
    ? CLIENTS.find((client) => client.id === session.clientId)
    : null;

  return (
    <div className="salon-lobby">
      <header className="lobby-topbar">
        <div className="lobby-brand">
          <span className="lobby-brand-mark">MD</span>
          <div>
            <strong>Maison María</strong>
            <small>Beauty Studio · Salón de juegos</small>
          </div>
        </div>
        <div className="lobby-top-actions">
          <span className="lobby-stat-pill"><Star size={14} /> {totalStars}</span>
          <span className="lobby-stat-pill"><Coins size={14} /> {progress.coins}</span>
          <button
            type="button"
            className="icon-button"
            onClick={() => {
              onToggleSound();
            }}
            aria-label={soundOn ? 'Silenciar sonido' : 'Activar sonido'}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button type="button" className="icon-button" onClick={onHelp} aria-label="Cómo jugar">
            <HelpCircle size={17} />
          </button>
        </div>
      </header>

      <main className="lobby-main">
        <section className="lobby-hero" data-scroll-static>
          <div className="lobby-hero-copy">
            <span className="lobby-eyebrow"><Sparkles size={14} /> El salón abre sus puertas</span>
            <h1>
              Transforma su look.
              <em> Despierta su magia.</em>
            </h1>
            <p>
              Lava, cuida, maquilla y viste a cada clienta con gestos reales. Cada elección
              cambia el resultado, cada cita cuenta una historia y cada look desbloquea algo nuevo.
            </p>
            <div className="lobby-hero-actions">
              {session && sessionClient && !session.finished ? (
                <button type="button" className="primary-cta" onClick={onResume}>
                  <Play size={16} />
                  Continuar con {sessionClient.name}
                </button>
              ) : (
                <button type="button" className="primary-cta" onClick={() => onStart(nextClient)}>
                  <Play size={16} />
                  Comenzar cita
                </button>
              )}
              <button type="button" className="secondary-cta" onClick={onHelp}>
                <HelpCircle size={16} />
                Cómo jugar
              </button>
            </div>
            <div className="lobby-metrics">
              <div><strong>{completedCount}/4</strong><span>Clientas</span></div>
              <div><strong>{totalStars}/20</strong><span>Estrellas</span></div>
              <div><strong>Nv. {level}</strong><span>Estudio</span></div>
              <div><strong>{unlockedInventory}</strong><span>Piezas</span></div>
            </div>
          </div>
          <div className="lobby-hero-art">
            <div className="hero-art-halo" />
            <div className="hero-art-arch" />
            <div className="hero-art-character">
              <Character
                look={FEATURED_LOOK}
                treatment={CLEAN_TREATMENT}
                robeColor="#F4E7E2"
                crop="full"
                animated
              />
            </div>
            <div className="hero-float-card hero-float-one">
              <Wand2 size={15} />
              <span>Look de gala</span>
            </div>
            <div className="hero-float-card hero-float-two">
              <Shirt size={15} />
              <span>+34 piezas</span>
            </div>
            <div className="hero-art-stars" aria-hidden="true">
              <Sparkles size={18} />
              <Sparkles size={12} />
              <Sparkles size={16} />
            </div>
          </div>
        </section>

        {session && sessionClient && !session.finished ? (
          <section className="resume-banner" data-scroll-static>
            <div className="resume-icon"><Sparkles size={18} /></div>
            <div className="resume-copy">
              <strong>Cita en curso con {sessionClient.name}</strong>
              <span>
                Tu progreso se guarda automáticamente. Estás en la etapa{' '}
                {session.stage === 'hair'
                  ? 'capilar'
                  : session.stage === 'facial'
                    ? 'facial'
                    : session.stage === 'makeup'
                      ? 'de maquillaje'
                      : session.stage === 'hairstyle'
                        ? 'de peinado'
                        : 'de vestuario'}.
              </span>
            </div>
            <button type="button" onClick={onResume} className="resume-button">
              Retomar cita
            </button>
          </section>
        ) : null}

        <section className="clients-section" data-scroll-static>
          <div className="section-title-row">
            <div>
              <span className="lobby-eyebrow"><Heart size={14} /> Agenda del día</span>
              <h2>Elige a tu próxima clienta</h2>
            </div>
            <p>Completa una cita para subir de nivel y desbloquear nuevos peinados, prendas y accesorios.</p>
          </div>

          <div className="clients-grid">
            {CLIENTS.map((client) => {
              const record = progress.completed[client.id];
              const locked = client.level > level;
              const isActive = session?.clientId === client.id && !session.finished;
              const skin = getSkinTone(client.skinTone);
              const initialLook: Look = {
                skinTone: client.skinTone,
                hairColor: client.hairColor,
                hairstyle: client.hairstyle,
                eyeshadow: null,
                eyeliner: 'none',
                mascara: 'none',
                lipstick: null,
                lipFinish: 'matte',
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
              return (
                <article
                  key={client.id}
                  className={`client-card ${locked ? 'is-locked' : ''} ${record ? 'is-complete' : ''} ${isActive ? 'is-active' : ''}`}
                >
                  <div className="client-card-art" style={{ background: `linear-gradient(160deg, ${skin.hex}33, #F8E8ED 55%, #EEE0F5)` }}>
                    <span className="client-level">Nv. {client.level}</span>
                    {record ? (
                      <span className="client-stars"><Stars count={record.stars} /></span>
                    ) : null}
                    <div className="client-portrait">
                      <Character
                        look={initialLook}
                        before
                        treatment={{
                          hair: { wet: 55, shampoo: 0, massage: 0, rinse: 0, condition: 0, dry: 0, comb: 0 },
                          face: { ...CLEAN_TREATMENT.face, cleanse: 0, scrub: 0, extract: 0, mask: 0, maskRinse: 0, moisturize: 0, removedBlemishes: [] },
                        }}
                        robeColor={client.robeColor}
                        crop="bust"
                        animated={false}
                      />
                    </div>
                    {locked ? (
                      <div className="client-lock-overlay">
                        <Lock size={18} />
                        <span>Completa el nivel {client.level - 1}</span>
                      </div>
                    ) : null}
                  </div>
                  <div className="client-card-body">
                    <div className="client-card-heading">
                      <div>
                        <h3>{client.name}</h3>
                        <p>{client.title}</p>
                      </div>
                      {record ? <span className="best-score">{record.bestScore} pts</span> : null}
                    </div>
                    <p className="client-brief">{client.brief}</p>
                    <div className="client-notes">
                      {client.preferences.styleNotes.map((note) => (
                        <span key={note}>{note}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`client-start ${isActive ? 'is-resume' : ''}`}
                      onClick={() => (isActive ? onResume() : onStart(client))}
                      disabled={locked}
                    >
                      {locked ? (
                        <>
                          <Lock size={14} /> Bloqueada
                        </>
                      ) : isActive ? (
                        <>
                          <Play size={14} /> Continuar cita
                        </>
                      ) : record ? (
                        <>
                          <Scissors size={14} /> Repetir y mejorar
                        </>
                      ) : (
                        <>
                          <Play size={14} /> Atender a {client.name}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="lobby-how" data-scroll-static>
          <div className="section-title-row">
            <div>
              <span className="lobby-eyebrow"><Crown size={14} /> Tu estudio</span>
              <h2>Así se juega</h2>
            </div>
          </div>
          <div className="how-grid">
            <div className="how-card">
              <span className="how-icon"><Droplets size={20} /></span>
              <h3>Ritual real</h3>
              <p>Moja, masajea, enjuaga y seca con gestos de arrastre. Cada herramienta responde al tacto.</p>
            </div>
            <div className="how-card">
              <span className="how-icon"><Wand2 size={20} /></span>
              <h3>Tu criterio</h3>
              <p>Elige tonos, sombras, peinados y outfits. El look cambia en tiempo real sobre la clienta.</p>
            </div>
            <div className="how-card">
              <span className="how-icon"><Star size={20} /></span>
              <h3>Progreso</h3>
              <p>Consigue estrellas y monedas, sube de nivel y desbloquea piezas para tu armario.</p>
            </div>
          </div>
        </section>

        <footer className="lobby-footer">
          <span>© Maison María · Una experiencia interactiva original</span>
          <span>Hecho para jugar en celular, tablet y computadora</span>
        </footer>
      </main>
    </div>
  );
}
