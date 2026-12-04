import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';

const LipstickScrollStage = lazy(() => import('../three/LipstickScrollStage'));

interface LipstickShade {
  name: string;
  hex: string;
  mood: string;
}

const LIPSTICK_SHADES: LipstickShade[] = [
  {
    name: 'Rosa Nude 01',
    hex: '#D68989',
    mood: 'El clásico que nunca falla · acabado satinado',
  },
  {
    name: 'Terracota Suave 02',
    hex: '#B85E54',
    mood: 'Calidez que ilumina · pigmento cremoso',
  },
  {
    name: 'Malva Couture 03',
    hex: '#A6526A',
    mood: 'Elegancia en cada gesto · larga duración',
  },
  {
    name: 'Fucsia Velvet',
    hex: '#D64F84',
    mood: 'Intensidad de pasarela · terciopelo mate',
  },
  {
    name: 'Nude Seda',
    hex: '#E6C2B5',
    mood: 'Tu piel, pero mejor · confort todo el día',
  },
];

const TOTAL = LIPSTICK_SHADES.length;

export default function LipstickScrollSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Suavizado del scrub para que el giro acompañe el scroll sin tirones
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 32,
    mass: 0.35,
  });
  const railScale = useTransform(progress, [0, 1], [0.04, 1]);

  useMotionValueEvent(progress, 'change', (value) => {
    if (reducedMotion) return;
    const next = Math.round(value * (TOTAL - 1));
    const clamped = Math.min(TOTAL - 1, Math.max(0, next));
    setActiveIdx((current) => (current === clamped ? current : clamped));
  });

  const shade = LIPSTICK_SHADES[activeIdx];

  const selectShade = (idx: number) => {
    setActiveIdx(idx);
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;
    const target = idx / (TOTAL - 1);
    const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
    window.scrollTo({
      top: section.offsetTop + distance * target,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      data-scroll-static
      aria-label="Colección de labiales María Deluxe"
      className={`relative bg-[#171214] text-[#FCF9F5] ${
        reducedMotion ? '' : 'h-[240vh] sm:h-[280vh]'
      }`}
    >
      <div
        className={`${
          reducedMotion ? 'relative' : 'sticky top-0 h-[100svh]'
        } overflow-hidden`}
      >
        {/* Ambiente de color del tono activo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-colors duration-700"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${shade.hex}38 0%, transparent 58%), radial-gradient(circle at 15% 20%, rgba(181, 98, 121, 0.16) 0%, transparent 45%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#171214] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#171214] via-[#171214]/70 to-transparent"
        />
        <span
          aria-hidden="true"
          className="font-serif-editorial pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[30vw] leading-none font-semibold text-white/[0.035] select-none"
        >
          MD
        </span>

        <div className="relative mx-auto flex h-full max-w-7xl flex-col px-4 pt-24 pb-5 sm:px-6 sm:pb-7 lg:px-8">
          {/* Encabezado editorial */}
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-[#E4CBA0] uppercase sm:text-[11px]">
                <Sparkles className="h-3.5 w-3.5" />
                Colección Labiales · MD
              </p>
              <h2 className="font-serif-editorial mt-2 text-[2.55rem] leading-[0.95] font-semibold sm:text-6xl lg:text-7xl">
                El arte del <span className="italic text-[#F7DCE4]">labial</span>
              </h2>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-serif-editorial text-3xl leading-none text-[#E4CBA0] sm:text-5xl">
                0{activeIdx + 1}
                <span className="text-base text-white/35 sm:text-xl"> / 0{TOTAL}</span>
              </p>
              {!reducedMotion && (
                <p className="mt-2 hidden items-center justify-end gap-1.5 text-[9px] font-semibold tracking-[0.22em] text-white/45 uppercase sm:flex">
                  Desliza
                  <ChevronDown className="h-3 w-3 animate-bounce" />
                </p>
              )}
            </div>
          </div>

          {/* Escenario 3D */}
          <div className="relative min-h-0 flex-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[62vw] max-h-[62vh] w-[62vw] max-w-[62vh] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] transition-colors duration-700 sm:h-[46vh] sm:w-[46vh]"
              style={{ backgroundColor: `${shade.hex}30` }}
            />
            <div
              className={`relative mx-auto w-full max-w-3xl ${
                reducedMotion ? 'h-[380px] sm:h-[440px]' : 'absolute inset-0'
              }`}
            >
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C9A465] border-t-transparent" />
                  </div>
                }
              >
                <LipstickScrollStage progress={progress} activeColor={shade.hex} />
              </Suspense>
            </div>

            {/* Notas editoriales verticales */}
            <div className="pointer-events-none absolute top-1/2 right-0 hidden -translate-y-1/2 lg:block">
              <p className="text-[9px] font-medium tracking-[0.42em] text-white/30 uppercase [writing-mode:vertical-rl]">
                Pigmento intenso · Confort · Acabado de pasarela
              </p>
            </div>
            <div className="pointer-events-none absolute top-1/2 left-0 hidden -translate-y-1/2 lg:block">
              <p className="text-[9px] font-medium tracking-[0.42em] text-white/30 uppercase [writing-mode:vertical-rl] rotate-180">
                Movimiento 3D sincronizado con tu scroll
              </p>
            </div>
          </div>

          {/* Tono activo + selector */}
          <div className="relative z-10">
            <div className="flex flex-col gap-4 border-t border-white/12 pt-4 sm:gap-5 sm:pt-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-h-[54px] min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={shade.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-serif-editorial text-2xl leading-none font-semibold sm:text-3xl">
                      {shade.name}
                    </p>
                    <p className="mt-1.5 text-[11px] tracking-[0.06em] text-white/55 sm:text-xs">
                      {shade.mood}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  role="group"
                  aria-label="Selecciona un tono de labial"
                  className="flex items-center gap-2 sm:gap-2.5"
                >
                  {LIPSTICK_SHADES.map((lipstickShade, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={lipstickShade.name}
                        type="button"
                        onClick={() => selectShade(idx)}
                        aria-label={`Ver ${lipstickShade.name}`}
                        aria-pressed={isActive}
                        className={`group relative flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                          isActive
                            ? 'scale-110 border-[#E4CBA0]'
                            : 'border-white/20 hover:border-white/60'
                        }`}
                      >
                        <span
                          className="h-[22px] w-[22px] rounded-full transition-transform duration-300 group-hover:scale-110"
                          style={{ backgroundColor: lipstickShade.hex }}
                        />
                        {isActive && (
                          <span className="absolute -inset-1 rounded-full border border-[#C9A465]/50" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/catalogo?categoria=labiales"
                  className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C9A465]/50 px-5 py-3 text-[10px] font-semibold tracking-[0.18em] uppercase transition hover:bg-[#F7DCE4] hover:text-[#1D181A]"
                >
                  Explorar labiales
                  <ArrowRight className="h-3.5 w-3.5 text-[#E4CBA0] transition-transform group-hover:translate-x-1 group-hover:text-[#1D181A]" />
                </Link>
              </div>
            </div>

            {/* Progreso de scroll */}
            <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/12">
              <motion.div
                style={{ scaleX: railScale }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#C9A465] via-[#E4CBA0] to-[#F7DCE4]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
