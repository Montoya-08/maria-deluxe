import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  ShieldCheck,
  User,
  X,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Maquillaje', to: '/catalogo?categoria=maquillaje' },
  { label: 'Accesorios', to: '/catalogo?categoria=accesorios' },
  { label: 'Capilares', to: '/catalogo?categoria=capilares' },
  { label: 'Skin Care', to: '/catalogo?categoria=skin-care' },
  { label: 'Corporales', to: '/catalogo?categoria=corporales' },
  { label: 'Bloqueadores', to: '/catalogo?categoria=bloqueadores' },
  { label: 'Uñas', to: '/catalogo?categoria=unas' },
  { label: 'Niños', to: '/catalogo?categoria=ninos' },
];

export default function Navbar() {
  const { cartCount, wishlistIds, setCartOpen, cartPulseKey, user, products } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const isHome = location.pathname === '/';
  const headerClass =
    scrolled || !isHome
      ? 'glass-ivory border-b border-[#C9A465]/20 shadow-[0_6px_30px_-15px_rgba(29,24,26,0.12)]'
      : 'bg-transparent border-b border-transparent';

  const quickResults =
    searchQuery.trim().length >= 2
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.categorySlug.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.brand.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  };

  return (
    <>
      <header className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${headerClass}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Mobile menu button */}
          <div className="flex items-center gap-3 xl:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              className="rounded-full p-2 text-[#1D181A] transition hover:bg-[#F7DCE4]/50"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          {/* Brand Logo */}
          <Link to="/" className="group flex items-center gap-3">
            <img
              src="/assets/md-logo.png"
              alt="MD María Deluxe"
              className="h-10 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
            />
            <div className="hidden sm:block">
              <span className="font-serif-editorial block text-xl leading-none font-semibold tracking-[0.14em] text-[#1D181A] uppercase">
                María Deluxe
              </span>
              <span className="mt-0.5 block text-[9px] tracking-[0.28em] text-[#9C763B] uppercase">
                Belleza · Cuidado · Estilo
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-3 xl:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="relative text-[10px] font-medium tracking-[0.08em] whitespace-nowrap text-[#2D2326] uppercase transition-colors hover:text-[#B56279]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Buscar productos"
              className="rounded-full p-2 text-[#1D181A] transition hover:bg-[#F7DCE4]/60"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <Link
              to="/favoritos"
              aria-label="Favoritos"
              className="relative rounded-full p-2 text-[#1D181A] transition hover:bg-[#F7DCE4]/60"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B56279] px-1 text-[10px] font-semibold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                title="Panel Administrativo"
                className="hidden items-center gap-1 rounded-full border border-[#C9A465]/40 bg-[#F5EDE4] px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#1D181A] uppercase transition hover:bg-[#EBD5C8] sm:flex"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#9C763B]" />
                Admin
              </Link>
            )}

            <Link
              to="/cuenta"
              aria-label="Mi Cuenta"
              className="rounded-full p-2 text-[#1D181A] transition hover:bg-[#F7DCE4]/60"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <motion.button
              key={cartPulseKey}
              initial={cartPulseKey > 0 ? { scale: 1.22 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Abrir carrito"
              className="relative flex items-center gap-1.5 rounded-full bg-[#1D181A] px-3.5 py-2 text-xs font-medium text-[#FCF9F5] shadow-md transition hover:bg-[#352B2F]"
            >
              <ShoppingBag className="h-4 w-4 text-[#E4CBA0]" />
              <span className="hidden sm:inline">Bolsa</span>
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F7DCE4] px-1 text-[10px] font-bold text-[#1D181A]">
                {cartCount}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Animated Search Bar Dropdown */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#C9A465]/20 bg-[#FCF9F5]/95 backdrop-blur-xl"
            >
              <div className="mx-auto max-w-3xl px-4 py-4">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="absolute left-4 h-4 w-4 text-[#9C763B]" />
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar esmaltes, labiales, sérums, bases, combos..."
                    className="w-full rounded-full border border-[#C9A465]/35 bg-white py-2.5 pr-24 pl-11 text-sm text-[#1D181A] outline-none focus:border-[#B56279]"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-full bg-[#1D181A] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#B56279]"
                  >
                    Buscar
                  </button>
                </form>

                {quickResults.length > 0 && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {quickResults.map((p) => (
                      <Link
                        key={p.id}
                        to={`/producto/${p.slug}`}
                        className="flex items-center gap-3 rounded-xl border border-[#EBD5C8] bg-white p-2 transition hover:border-[#C9A465]"
                      >
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-11 w-11 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-serif-editorial truncate text-xs font-semibold text-[#1D181A]">{p.name}</p>
                          <p className="text-[11px] text-[#9C763B]">
                            ${p.priceCop.toLocaleString('es-CO')} COP
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-xs xl:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FCF9F5] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#EBD5C8] pb-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/assets/md-logo.png"
                      alt="MD"
                      className="h-9 w-auto mix-blend-multiply"
                    />
                    <span className="font-serif-editorial text-xl font-semibold tracking-wider">
                      María Deluxe
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full p-1.5 text-[#1D181A] hover:bg-[#F7DCE4]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-6 flex max-h-[calc(100vh-15rem)] flex-col gap-2 overflow-y-auto">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium tracking-wider text-[#1D181A] uppercase transition hover:bg-[#F7DCE4]/60"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="mt-2 flex items-center gap-2 rounded-xl border border-[#C9A465]/40 bg-[#F5EDE4] px-3 py-2.5 text-sm font-semibold text-[#1D181A]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#9C763B]" />
                      Panel Administrativo
                    </Link>
                  )}
                </nav>
              </div>

              <div className="rounded-2xl bg-[#F7DCE4]/60 p-4 text-xs text-[#2D2326]">
                <div className="flex items-center gap-2 font-semibold text-[#1D181A]">
                  <Sparkles className="h-4 w-4 text-[#9C763B]" />
                  Experiencia 3D &amp; Envío Seguro
                </div>
                <p className="mt-1 text-[#6C5D62]">
                  Catálogo y pedidos disponibles.
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
