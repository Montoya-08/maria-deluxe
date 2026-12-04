import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import QuickViewModal from './components/catalog/QuickViewModal';
import LuxuryLoader from './components/ui/LuxuryLoader';
import ToastStack from './components/ui/ToastStack';
import FallingMakeup from './components/effects/FallingMakeup';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/LocalCheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import FavoritesPage from './pages/FavoritesPage';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';
import AppLandingPage from './pages/AppLandingPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const hasCheckedInitialNavigation = useRef(false);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';

    if (!hasCheckedInitialNavigation.current) {
      hasCheckedInitialNavigation.current = true;
      const navigationEntry = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;

      if (navigationEntry?.type === 'reload' && pathname !== '/' && pathname !== '/install' && pathname !== '/app') {
        navigate('/', { replace: true });
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [navigate, pathname]);

  useEffect(() => {
    const handlePageShow = () => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  return null;
}

function ScrollTransitions() {
  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      return;
    }

    const selector = 'main section:not([data-scroll-static]), main [data-scroll-reveal]';
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('scroll-reveal-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );
    const observed = new WeakSet<HTMLElement>();

    const observeBlock = (block: HTMLElement) => {
      if (observed.has(block)) return;
      observed.add(block);
      block.classList.add('scroll-reveal');
      observer.observe(block);
    };

    const observeBlocksWithin = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>(selector).forEach(observeBlock);
    };

    observeBlocksWithin(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(selector)) observeBlock(node);
          observeBlocksWithin(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/producto/:slug" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pedido/:reference" element={<OrderConfirmationPage />} />
          <Route path="/favoritos" element={<FavoritesPage />} />
          <Route path="/cuenta" element={<AccountPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/install" element={<AppLandingPage />} />
          <Route path="/app" element={<AppLandingPage />} />
          <Route path="/salon" element={<Navigate to="/install" replace />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isInstallRoute = pathname === '/install' || pathname === '/app';

  return (
    <>
      <ScrollToTop />
      {!isInstallRoute && <ScrollTransitions />}
      {!isInstallRoute && <FallingMakeup />}
      <div className="relative z-10 flex min-h-screen flex-col text-[#1D181A]">
        {isInstallRoute ? (
          <AnimatedRoutes />
        ) : (
          <>
            <Navbar />
            <div className="flex-1">
              <AnimatedRoutes />
            </div>
            <Footer />
          </>
        )}
      </div>
      {!isInstallRoute && <CartDrawer />}
      {!isInstallRoute && <QuickViewModal />}
      <ToastStack />
    </>
  );
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowLoader(false), 950);
    return () => clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <StoreProvider>
        <LuxuryLoader visible={showLoader} />
        <div className="fixed inset-0 z-0 bg-[#FCF9F5]" aria-hidden="true" />
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}
