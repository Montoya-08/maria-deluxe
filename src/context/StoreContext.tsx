import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Category, Coupon, Product, ProductVariant, UserProfile } from '../types';
import { localStore } from '../services/localStore';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  loadingCatalog: boolean;
  refreshCatalog: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  subtotalCop: number;
  appliedCoupon: Coupon | null;
  discountCop: number;
  isCartOpen: boolean;
  cartPulseKey: number;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variant?: ProductVariant | null, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  user: UserProfile | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (data: { email: string; password: string; fullName: string; phone?: string }) => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<void>;

  toasts: ToastMessage[];
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const CART_STORAGE_KEY = 'md_cart_v4';
const WISHLIST_STORAGE_KEY = 'md_wishlist_v1';
const COUPON_STORAGE_KEY = 'md_coupon_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Coupon) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setCartOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      setLoadingCatalog(true);
      const [catRes, prodRes] = await Promise.all([
        localStore.getCategories(),
        localStore.getProducts(),
      ]);
      setCategories(catRes.categories);
      setProducts(prodRes.products);
    } catch (err) {
      notify((err as Error).message || 'Error cargando el catálogo', 'error');
    } finally {
      setLoadingCatalog(false);
    }
  }, [notify]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await localStore.getMe();
      setUser(res.user);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
    void refreshUser();
  }, [refreshCatalog, refreshUser]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    if (appliedCoupon) localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
    else localStorage.removeItem(COUPON_STORAGE_KEY);
  }, [appliedCoupon]);

  const addToCart = useCallback(
    (product: Product, variant?: ProductVariant | null, quantity = 1) => {
      const selected = variant || product.variants[0] || null;
      const unitPrice = selected?.priceOverrideCop ?? product.priceCop;
      const maxStock = selected?.stock ?? product.stock;

      if (maxStock <= 0) {
        notify('Este producto se encuentra temporalmente agotado.', 'error');
        return;
      }

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantId === selected?.id
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(maxStock, updated[idx].quantity + quantity),
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            image: product.images[0] || '/assets/md-logo.png',
            unitPriceCop: unitPrice,
            variantId: selected?.id,
            variantName: selected?.name,
            variantHex: selected?.hexColor,
            quantity: Math.min(maxStock, quantity),
            maxStock,
          },
        ];
      });

      setCartPulseKey((k) => k + 1);
      notify(`${product.name} agregado a tu bolsa.`);
    },
    [notify]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: Math.min(i.maxStock, quantity) }
            : i
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId?: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const subtotalCop = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceCop * item.quantity, 0),
    [cart]
  );

  const discountCop = useMemo(() => {
    if (!appliedCoupon || subtotalCop < appliedCoupon.minPurchaseCop) return 0;
    return appliedCoupon.discountType === 'percentage'
      ? Math.round((subtotalCop * appliedCoupon.discountValue) / 100)
      : Math.min(subtotalCop, appliedCoupon.discountValue);
  }, [appliedCoupon, subtotalCop]);

  const applyCoupon = useCallback(
    async (code: string) => {
      const res = await localStore.validateCoupon(code, subtotalCop);
      setAppliedCoupon(res.coupon);
      notify(`Cupón ${res.coupon.code} aplicado.`);
    },
    [subtotalCop, notify]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        notify(exists ? 'Eliminado de favoritos.' : 'Guardado en tus favoritos.', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [notify]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await localStore.login(email, password);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (data: { email: string; password: string; fullName: string; phone?: string }) => {
      const res = await localStore.register(data);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(() => {
    localStore.logout();
    setUser(null);
    notify('Has cerrado sesión.', 'info');
  }, [notify]);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        loadingCatalog,
        refreshCatalog,
        cart,
        cartCount,
        subtotalCop,
        appliedCoupon,
        discountCop,
        isCartOpen,
        cartPulseKey,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        quickViewProduct,
        setQuickViewProduct,
        user,
        authLoading,
        login,
        register,
        logout,
        refreshUser,
        toasts,
        notify,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
