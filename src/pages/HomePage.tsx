import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Award,
  Gem,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/catalog/ProductCard';
import AppQrCard from '../components/app/AppQrCard';
import Category3DShowcase from '../components/three/Category3DShowcase';
import { CATEGORY_SHOWCASES } from '../components/three/categoryShowcaseModels';
import { formatCop } from '../utils/format';
import { localStore } from '../services/localStore';

const Hero3DCanvas = lazy(() => import('../components/three/Hero3DCanvas'));

const HERO_SHADES = [
  { name: 'Rosa Pastel', hex: '#E88CB4' },
  { name: 'Lila Orquídea', hex: '#B89AD9' },
  { name: 'Nude Seda', hex: '#E6C2B5' },
  { name: 'Fucsia Velvet', hex: '#D64F84' },
];

const TESTIMONIALS = [
  {
    name: 'Camila Restrepo',
    city: 'Medellín',
    product: 'Esmalte Rosa Pastel & Combo Belleza',
    quote:
      'La pigmentación del esmalte es irreal y la experiencia de ver los tonos en 3D antes de pedir me dio total seguridad. Llegó en empaque de lujo.',
  },
  {
    name: 'Valentina Gómez',
    city: 'Bogotá',
    product: 'Labial Velvet Satin MD',
    quote:
      'El tono Rosa Nude 01 hidrata como bálsamo y se ve como pasarela. La textura y el acabado son increíbles.',
  },
  {
    name: 'Sofía Martínez',
    city: 'Cali',
    product: 'Sérum Glow & Hidratante Nube',
    quote:
      'Mi piel cambió por completo en dos semanas. Se siente ligera, luminosa y sin sensación grasosa en clima cálido.',
  },
];

export default function HomePage() {
  const { products, addToCart, notify } = useStore();
  const [heroShadeIdx, setHeroShadeIdx] = useState(0);
  const [category3DReady, setCategory3DReady] = useState(false);
  const [flippedCategory, setFlippedCategory] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const productCarouselRef = useRef<HTMLDivElement>(null);
  const categoryLinkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScrollValue = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const parallaxTextY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const [scrollVal, setScrollVal] = useState(0);

  // Sync motion value cleanly into Three.js camera/rotation
  heroScrollValue.on('change', (v) => setScrollVal(v));

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 8);
  const bestsellerProducts = products
    .filter((product) => product.isBestseller)
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, 4);
  const comboProducts = products.filter((p) => p.isCombo).slice(0, 3);
  const monthLabel = new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      setSubscribing(true);
      const res = await localStore.subscribeNewsletter(newsletterEmail);
      notify(res.message);
      setNewsletterEmail('');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* ==================== 1. HERO INMERSIVO 3D ==================== */}
      <section
        ref={heroRef}
        className="luxury-gradient-bg relative min-h-[92vh] pt-28 pb-16 sm:pt-32 lg:flex lg:items-center"
      >
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Editorial Copy */}
          <motion.div
            style={{ y: parallaxTextY }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A465]/40 bg-white/75 px-4 py-1.5 text-[11px] font-semibold tracking-[0.25em] text-[#9C763B] uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#C9A465]" />
              Nueva Colección · Belleza · Cuidado · Estilo
            </span>

            <h1 className="font-serif-editorial mt-6 text-5xl leading-[1.03] font-semibold text-[#1D181A] sm:text-6xl lg:text-7xl">
              Belleza que{' '}
              <span className="italic font-normal text-[#B56279]">resalta</span>{' '}
              tu esencia
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C4E53] sm:text-lg">
              Descubre fórmulas de alta cosmética en maquillaje, esmaltes de larga duración,
              cuidado capilar y skincare luminoso. Explora nuestros frascos en{' '}
              <strong className="font-semibold text-[#1D181A]">3D interactivo</strong> y elige tu
              tono ideal.
            </p>

            {/* Interactive Hero 3D Shade Selector */}
            <div className="mt-7 rounded-2xl border border-[#EBD5C8] bg-white/75 p-4 backdrop-blur-md sm:inline-block">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#6C5D62] uppercase">
                Prueba el tono del esmalte 3D en vivo:{' '}
                <span className="text-[#1D181A]">{HERO_SHADES[heroShadeIdx].name}</span>
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {HERO_SHADES.map((shade, idx) => (
                  <button
                    key={shade.name}
                    type="button"
                    onClick={() => setHeroShadeIdx(idx)}
                    title={shade.name}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                      heroShadeIdx === idx
                        ? 'scale-110 border-[#1D181A] ring-2 ring-[#C9A465]/60'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: shade.hex }}
                  >
                    {heroShadeIdx === idx && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/catalogo"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#1D181A] px-8 py-4 text-xs font-semibold tracking-[0.2em] text-white uppercase shadow-[0_16px_35px_-12px_rgba(29,24,26,0.45)] transition hover:-translate-y-0.5 hover:bg-[#B56279]"
              >
                Comprar ahora
                <ArrowRight className="h-4 w-4 text-[#E4CBA0] transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/catalogo?categoria=combos"
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A465]/60 bg-white/75 px-7 py-4 text-xs font-semibold tracking-[0.18em] text-[#1D181A] uppercase backdrop-blur-md transition hover:bg-white"
              >
                Ver Combos Especiales
              </Link>
            </div>
          </motion.div>

          {/* 3D Interactive Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[440px] sm:h-[520px] lg:col-span-6 lg:h-[580px]"
          >
            <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#F7DCE4]/70 via-[#EBD5C8]/45 to-[#E4CBA0]/40 blur-3xl" />

            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9A465] border-t-transparent" />
                </div>
              }
            >
              <Hero3DCanvas
                activeColor={HERO_SHADES[heroShadeIdx].hex}
                scrollProgress={scrollVal}
              />
            </Suspense>

            {/* Floating Editorial Tag */}
            <div className="animate-float-slow pointer-events-none absolute right-4 bottom-6 rounded-2xl border border-[#C9A465]/35 bg-white/85 px-4 py-3 shadow-xl backdrop-blur-md">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9C763B] uppercase">
                Modelo 3D Interactivo
              </p>
              <p className="font-serif-editorial text-lg font-semibold text-[#1D181A]">
                Esmalte MD
              </p>
              <p className="text-[11px] text-[#6C5D62]">Mueve el cursor para rotar</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================== 2. PILARES DE MARCA ==================== */}
      <section className="border-y border-[#EBD5C8] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: Gem, title: 'Alta Calidad', desc: 'Fórmulas veganas & 10-Free' },
            { icon: ShieldCheck, title: 'Experiencia María Deluxe', desc: 'Belleza pensada para ti' },
            { icon: Truck, title: 'Envíos Nacionales', desc: 'Gratis desde $150.000 COP' },
            { icon: Award, title: 'Cuida · Resalta · Brilla', desc: 'Belleza integral en un lugar' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F7DCE4]/65 text-[#B56279]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1D181A]">{title}</p>
                <p className="text-xs text-[#6C5D62]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 3. CATEGORÍAS PRINCIPALES ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
            Colecciones Curadas
          </p>
          <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
            Nuestras categorías
          </h2>
        </div>

        <div className="relative mt-10">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {CATEGORY_SHOWCASES.map((category, idx) => (
              <motion.div
                key={category.name}
                onHoverStart={() => setFlippedCategory(category.name)}
                onHoverEnd={() => {
                  setFlippedCategory((current) =>
                    current === category.name ? null : current
                  );
                }}
                onBlur={(event) => {
                  const nextTarget = event.relatedTarget;
                  if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
                    return;
                  }
                  setFlippedCategory((current) =>
                    current === category.name ? null : current
                  );
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ delay: idx * 0.06, duration: 0.45 }}
                className="relative aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-[#EBD5C8] bg-white text-left shadow-sm"
                style={{ perspective: 1000 }}
              >
                <div
                  className="relative h-full w-full transition-transform duration-700 ease-in-out motion-reduce:transition-none"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform:
                      flippedCategory === category.name ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  <div
                    aria-hidden={flippedCategory === category.name}
                    className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] bg-white"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <button
                      type="button"
                      aria-label={`Ver información de ${category.name}`}
                      aria-expanded={flippedCategory === category.name}
                      tabIndex={flippedCategory === category.name ? -1 : 0}
                      onClick={() => {
                        setFlippedCategory(category.name);
                        window.requestAnimationFrame(() =>
                          categoryLinkRefs.current.get(category.name)?.focus()
                        );
                      }}
                      className={`absolute inset-0 z-10 rounded-[26px] bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A465] ${
                        flippedCategory === category.name ? 'pointer-events-none' : ''
                      }`}
                    />
                    <div
                      data-category-preview={category.name}
                      className="relative min-h-0 flex-1 overflow-hidden bg-[#F5EDE4]"
                    >
                      {!category3DReady && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <img
                            src="/assets/md-logo.png"
                            alt=""
                            className="h-10 w-auto opacity-45"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white px-4 py-4">
                      <h3 className="font-serif-editorial text-lg font-semibold text-[#1D181A] sm:text-xl">
                        {category.name}
                      </h3>
                      <span className="shrink-0 rounded-full border border-[#C9A465]/35 px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] text-[#9C763B] uppercase">
                        3D MD
                      </span>
                    </div>
                  </div>
                  <div
                    aria-hidden={flippedCategory !== category.name}
                    className={`absolute inset-0 flex flex-col items-center justify-center rounded-[26px] bg-[#1D181A] px-5 py-7 text-center text-white ${
                      flippedCategory === category.name ? '' : 'pointer-events-none'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <span className="mb-3 text-[10px] font-semibold tracking-[0.22em] text-[#E4CBA0] uppercase">
                      Descubre
                    </span>
                    <h3 className="font-serif-editorial text-2xl font-semibold">
                      {category.name}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-white/80">
                      {category.description}
                    </p>
                    <Link
                      ref={(element) => {
                        if (element) categoryLinkRefs.current.set(category.name, element);
                        else categoryLinkRefs.current.delete(category.name);
                      }}
                      to={`/catalogo?categoria=${category.catalogCategory}`}
                      tabIndex={flippedCategory === category.name ? 0 : -1}
                      className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E4CBA0] px-4 py-2 text-sm font-semibold text-[#E4CBA0] transition-colors hover:bg-[#E4CBA0] hover:text-[#1D181A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4CBA0]"
                    >
                      Ver más <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <Category3DShowcase
            categories={CATEGORY_SHOWCASES}
            hiddenCategory={flippedCategory}
            onReady={setCategory3DReady}
          />
        </div>
      </section>

      {/* ==================== 4. CARRUSEL DE PRODUCTOS ==================== */}
      <section className="border-y border-[#EBD5C8] bg-[#F5EDE4]/65 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
                Colección María Deluxe
              </p>
              <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
                Descubre nuestros productos
              </h2>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                aria-label="Ver productos anteriores"
                onClick={() => {
                  const carousel = productCarouselRef.current;
                  carousel?.scrollBy({ left: -(carousel.clientWidth), behavior: 'smooth' });
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A465]/45 bg-white text-[#1D181A] transition hover:bg-[#1D181A] hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Ver más productos"
                onClick={() => {
                  const carousel = productCarouselRef.current;
                  carousel?.scrollBy({ left: carousel.clientWidth, behavior: 'smooth' });
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A465]/45 bg-white text-[#1D181A] transition hover:bg-[#1D181A] hover:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            ref={productCarouselRef}
            aria-label="Carrusel de productos"
            className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-72px)/4)]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 5. PRODUCTOS DESTACADOS ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
              Selección Editorial
            </p>
            <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
              Productos destacados
            </h2>
          </div>
          <Link
            to="/catalogo"
            className="rounded-full border border-[#1D181A] px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#1D181A] uppercase transition hover:bg-[#1D181A] hover:text-white"
          >
            Ver todo el catálogo
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ==================== 6. OFERTAS Y COMBOS ESPECIALES ==================== */}
      <section className="relative overflow-hidden bg-[#1D181A] py-20 text-[#FCF9F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A465]/40 bg-white/5 px-4 py-1 text-[11px] font-semibold tracking-[0.24em] text-[#E4CBA0] uppercase">
                Ofertas &amp; Promociones
              </span>
              <h2 className="font-serif-editorial mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
                Combos Especiales <span className="italic text-[#F7DCE4]">María Deluxe</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D3C4C9]">
                Rituales curados del catálogo MD para combinar maquillaje, uñas, cabello y skincare
                ahorrando hasta un 36%.
              </p>

              <div className="mt-8">
                <AppQrCard />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {comboProducts.map((combo, idx) => (
                <motion.div
                  key={combo.id}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex flex-col justify-between gap-5 rounded-[26px] border border-white/12 bg-white/5 p-5 backdrop-blur-md transition hover:border-[#C9A465]/50 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={combo.images[0]}
                      alt={combo.name}
                      className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                    />
                    <div>
                      <span className="rounded-full bg-[#F7DCE4] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#1D181A] uppercase">
                        Combo Exclusivo
                      </span>
                      <Link to={`/producto/${combo.slug}`}>
                        <h3 className="font-serif-editorial mt-1.5 text-2xl font-semibold text-white hover:text-[#F7DCE4]">
                          {combo.name}
                        </h3>
                      </Link>
                      <p className="mt-1 text-xs text-[#D3C4C9]">{combo.shortDescription}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="text-right">
                      <p className="text-xl font-bold text-[#E4CBA0]">
                        {formatCop(combo.priceCop)}
                      </p>
                      {combo.compareAtPriceCop && (
                        <p className="text-xs text-[#A9969D] line-through">
                          {formatCop(combo.compareAtPriceCop)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(combo, combo.variants[0], 1)}
                      className="rounded-full bg-[#F7DCE4] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:bg-[#E4CBA0]"
                    >
                      Lo quiero
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 7. MÁS VENDIDOS DEL MES ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
            Favoritos del mes · {monthLabel}
          </p>
          <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
            Los más vendidos del mes
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestsellerProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ==================== 8. TESTIMONIOS ==================== */}
      <section className="border-t border-[#EBD5C8] bg-[#F7DCE4]/35 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
              Reseñas Verificadas
            </p>
            <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A]">
              Lo que dicen nuestras clientas
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-[26px] border border-[#EBD5C8] bg-white p-7 shadow-xs"
              >
                <div>
                  <div className="flex gap-1 text-[#C9A465]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="font-serif-editorial mt-4 text-xl leading-relaxed italic text-[#1D181A]">
                    “{t.quote}”
                  </p>
                </div>
                <div className="mt-6 border-t border-[#F5EDE4] pt-4">
                  <p className="text-sm font-semibold text-[#1D181A]">
                    {t.name} · <span className="font-normal text-[#6C5D62]">{t.city}</span>
                  </p>
                  <p className="text-xs text-[#9C763B]">{t.product}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 9. NEWSLETTER ==================== */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-[34px] border border-[#C9A465]/35 bg-gradient-to-br from-[#F5EDE4] via-[#FCF9F5] to-[#F7DCE4]/70 px-6 py-12 shadow-sm sm:px-12">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
            Club Privado MD
          </p>
          <h2 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A]">
            Recibe lanzamientos y beneficios exclusivos
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#6C5D62]">
            Únete al círculo María Deluxe y entérate antes que nadie de nuevos tonos, combos y
            cupones privados.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="flex-1 rounded-full border border-[#C9A465]/40 bg-white px-5 py-3.5 text-sm outline-none focus:border-[#B56279]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="rounded-full bg-[#1D181A] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-[#B56279] disabled:opacity-50"
            >
              {subscribing ? 'Enviando...' : 'Suscribirme'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
