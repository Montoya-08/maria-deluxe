import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Coins, Droplets, Heart, Sparkles, X } from 'lucide-react';
import type { ClientDefinition, GameResult, Session } from './types';
import { CLIENTS } from './data/catalog';
import {
  createSession,
  loadSession,
  saveSession,
  useSalonProgress,
} from './state/progress';
import { sound } from './audio/SoundEngine';
import LobbyScreen from './components/LobbyScreen';
import GameScreen from './components/GameScreen';
import ResultScreen from './components/ResultScreen';
import './salon.css';

type View = 'lobby' | 'game' | 'result';

interface Toast {
  id: number;
  message: string;
}

export default function SalonPage() {
  const {
    progress,
    level,
    toggleSound,
    markTutorialSeen,
    unlockItem,
    recordCompletion,
  } = useSalonProgress();
  const [view, setView] = useState<View>('lobby');
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [result, setResult] = useState<GameResult | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const ambientRef = useRef(false);
  const lastResultRef = useRef<GameResult | null>(null);

  const notify = useCallback((message: string) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((previous) => [...previous.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 3400);
  }, []);

  const playSound = (name: Parameters<typeof sound.play>[0]) => {
    if (progress.soundOn) sound.play(name);
  };

  useEffect(() => {
    document.body.classList.add('salon-active');
    return () => document.body.classList.remove('salon-active');
  }, []);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    sound.setMuted(!progress.soundOn);
    if (!progress.soundOn) {
      sound.stopAmbient();
      ambientRef.current = false;
    }
  }, [progress.soundOn]);

  useEffect(() => {
    const unlock = () => {
      sound.setMuted(!progress.soundOn);
      sound.unlock();
      if (progress.soundOn && !ambientRef.current) {
        sound.startAmbient();
        ambientRef.current = true;
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      sound.stopAmbient();
      sound.stopAllLoops();
    };
    // Rebind when the sound setting changes; startAmbient stays idempotent.
  }, [progress.soundOn]);

  useEffect(() => {
    if (progress.tutorialSeen) return;
    const timer = window.setTimeout(() => setHelpOpen(true), 500);
    return () => window.clearTimeout(timer);
  }, [progress.tutorialSeen]);

  const startClient = (client: ClientDefinition) => {
    sound.unlock();
    playSound('swoosh');
    const next = createSession(client);
    setSession(next);
    setResult(null);
    setView('game');
    notify(`${client.name} llega al salón. Empieza por el ritual capilar.`);
  };

  const resumeSession = () => {
    if (!session) return;
    playSound('click');
    setView('game');
  };

  const exitGame = () => {
    playSound('click');
    setView('lobby');
    setResult(null);
  };

  const finishSession = (gameResult: GameResult) => {
    if (!session || session.finished) return;
    const existing = progress.completed[session.clientId];
    const earned = gameResult.coins;
    recordCompletion(session.clientId, gameResult.score, gameResult.stars, earned);
    const updated: Session = {
      ...session,
      finished: true,
      result: { ...gameResult, coins: earned },
    };
    setSession(updated);
    lastResultRef.current = { ...gameResult, coins: earned };
    setResult({ ...gameResult, coins: earned });
    setView('result');
    sound.play('applause');
    window.setTimeout(() => sound.play('coin'), 450);
    if (gameResult.stars >= 4 || !existing) {
      window.setTimeout(() => sound.play('unlock'), 900);
    }
  };

  const replay = () => {
    if (!session) return;
    const client = CLIENTS.find((item) => item.id === session.clientId) ?? CLIENTS[0];
    startClient(client);
  };

  const goLobby = () => {
    playSound('click');
    setView('lobby');
    setResult(null);
  };

  const closeHelp = () => {
    setHelpOpen(false);
    markTutorialSeen();
    playSound('click');
  };

  const sessionClient = useMemo(() => {
    if (!session) return null;
    return CLIENTS.find((client) => client.id === session.clientId) ?? CLIENTS[0];
  }, [session]);

  const resultClient = useMemo(() => {
    if (!session) return null;
    return CLIENTS.find((client) => client.id === session.clientId) ?? CLIENTS[0];
  }, [session]);

  const activeResult = result ?? session?.result ?? lastResultRef.current;

  return (
    <div className="salon-root">
      <AnimatePresence mode="wait">
        {view === 'lobby' || !session || !sessionClient ? (
          <motion.div
            key="lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <LobbyScreen
              progress={progress}
              session={session}
              soundOn={progress.soundOn}
              onToggleSound={() => {
                sound.unlock();
                toggleSound();
              }}
              onStart={startClient}
              onResume={resumeSession}
              onHelp={() => {
                playSound('click');
                setHelpOpen(true);
              }}
            />
          </motion.div>
        ) : null}

        {view === 'game' && session && sessionClient ? (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <GameScreen
              session={session}
              client={sessionClient}
              progress={progress}
              level={level}
              soundOn={progress.soundOn}
              onToggleSound={toggleSound}
              onSession={(updater) => setSession((previous) => (previous ? updater(previous) : previous))}
              onFinish={finishSession}
              onExit={exitGame}
              onUnlock={(itemId, cost) => {
                unlockItem(itemId, cost);
                playSound('unlock');
                notify('¡Pieza desbloqueada y añadida a tu armario!');
              }}
              onNotify={notify}
              onHelp={() => {
                playSound('click');
                setHelpOpen(true);
              }}
            />
          </motion.div>
        ) : null}

        {view === 'result' && session && activeResult && resultClient ? (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ResultScreen
              session={session}
              client={resultClient}
              result={activeResult}
              progress={progress}
              onReplay={replay}
              onNext={startClient}
              onLobby={goLobby}
              onNotify={notify}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {helpOpen ? (
          <motion.div
            className="salon-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeHelp}
          >
            <motion.div
              className="salon-modal"
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: 'spring', damping: 24, stiffness: 240 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="salon-help-title"
            >
              <button type="button" className="modal-close" onClick={closeHelp} aria-label="Cerrar ayuda">
                <X size={18} />
              </button>
              <span className="lobby-eyebrow"><Sparkles size={14} /> Cómo jugar</span>
              <h2 id="salon-help-title">Tu primera cita, paso a paso</h2>
              <div className="help-steps">
                <div className="help-step">
                  <span className="help-icon"><Droplets size={18} /></span>
                  <div>
                    <strong>Ritual capilar</strong>
                    <p>Mantén pulsado o desliza sobre el cabello para mojar, lavar, masajear, aclarar, acondicionar, secar y peinar. El botón de la herramienta también funciona.</p>
                  </div>
                </div>
                <div className="help-step">
                  <span className="help-icon"><Sparkles size={18} /></span>
                  <div>
                    <strong>Tratamiento facial</strong>
                    <p>Desliza sobre el rostro para limpiar y exfoliar. Toca cada punto rosado para extraer impurezas, aplica la mascarilla, aclara e hidrata.</p>
                  </div>
                </div>
                <div className="help-step">
                  <span className="help-icon"><Heart size={18} /></span>
                  <div>
                    <strong>Maquillaje, peinado y vestuario</strong>
                    <p>Cada producto y prenda se aplica al instante sobre la clienta. Puedes cambiarlo tantas veces como quieras antes de finalizar.</p>
                  </div>
                </div>
                <div className="help-step">
                  <span className="help-icon"><Coins size={18} /></span>
                  <div>
                    <strong>Estrellas, monedas y niveles</strong>
                    <p>El resultado depende del cuidado, del maquillaje, del peinado y del outfit. Gana monedas para desbloquear peinados y piezas exclusivas.</p>
                  </div>
                </div>
              </div>
              <div className="help-note">
                <Check size={15} />
                Tu progreso y tu cita en curso se guardan automáticamente en este dispositivo.
              </div>
              <button type="button" className="primary-cta help-cta" onClick={closeHelp}>
                <Sparkles size={16} /> Entendido, ¡a crear!
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="salon-toasts" aria-live="polite">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              className="salon-toast"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Sparkles size={14} />
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
