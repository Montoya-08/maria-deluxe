import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCop } from '../../utils/format';

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    subtotalCop,
    appliedCoupon,
    discountCop,
    applyCoupon,
    removeCoupon,
    notify,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const navigate = useNavigate();

  const netSubtotal = Math.max(0, subtotalCop - discountCop);
  const freeShippingThreshold = 150000;
  const remainingForFree = Math.max(0, freeShippingThreshold - netSubtotal);
  const progressPct = Math.min(100, Math.round((netSubtotal / freeShippingThreshold) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      setApplyingCoupon(true);
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-xs"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col bg-[#FCF9F5] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EBD5C8] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#9C763B]" />
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#1D181A]">
                  Tu Bolsa MD
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar bolsa"
                className="rounded-full p-2 text-[#6C5D62] transition hover:bg-[#F7DCE4] hover:text-[#1D181A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free shipping progress */}
            <div className="border-b border-[#EBD5C8]/60 bg-[#F5EDE4]/70 px-6 py-3">
              <div className="flex items-center gap-2 text-xs text-[#2D2326]">
                <Truck className="h-4 w-4 shrink-0 text-[#9C763B]" />
                {remainingForFree === 0 ? (
                  <span>
                    ¡Felicidades! Tienes <strong>envío gratis</strong> en todo Colombia.
                  </span>
                ) : (
                  <span>
                    Te faltan <strong>{formatCop(remainingForFree)}</strong> para{' '}
                    <strong>envío gratis</strong>.
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EBD5C8]">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#E8A5B8] to-[#C9A465]"
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7DCE4]/70 text-[#B56279]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="font-serif-editorial mt-4 text-2xl font-semibold text-[#1D181A]">
                    Tu bolsa está vacía
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-[#6C5D62]">
                    Descubre nuestros esmaltes, labiales aterciopelados y rituales de skincare.
                  </p>
                  <Link
                    to="/catalogo"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 rounded-full bg-[#1D181A] px-6 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
                  >
                    Explorar catálogo
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        key={`${item.productId}-${item.variantId || 'default'}`}
                        className="flex gap-4 rounded-2xl border border-[#EBD5C8] bg-white p-3 shadow-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/producto/${item.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="font-serif-editorial block truncate text-sm font-semibold text-[#1D181A] hover:text-[#B56279]"
                              >
                                {item.name}
                              </Link>
                              {item.variantName && (
                                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6C5D62]">
                                  {item.variantHex && (
                                    <span
                                      className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                                      style={{ backgroundColor: item.variantHex }}
                                    />
                                  )}
                                  <span>{item.variantName}</span>
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.variantId)}
                              aria-label="Eliminar producto"
                              className="rounded-full p-1 text-[#A9969D] transition hover:bg-[#F7DCE4]/50 hover:text-[#B56279]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-[#EBD5C8] bg-[#FCF9F5]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(
                                    item.productId,
                                    item.variantId,
                                    item.quantity - 1
                                  )
                                }
                                className="p-1.5 text-[#1D181A] hover:text-[#B56279]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[24px] text-center text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(
                                    item.productId,
                                    item.variantId,
                                    item.quantity + 1
                                  )
                                }
                                className="p-1.5 text-[#1D181A] hover:text-[#B56279]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <p className="text-sm font-semibold text-[#1D181A]">
                              {formatCop(item.unitPriceCop * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer / Totals & Coupon */}
            {cart.length > 0 && (
              <div className="border-t border-[#EBD5C8] bg-white px-6 py-5">
                {appliedCoupon ? (
                  <div className="mb-3 flex items-center justify-between rounded-xl border border-[#C9A465]/35 bg-[#F5EDE4] px-3 py-2 text-xs">
                    <div className="flex items-center gap-2 font-medium text-[#1D181A]">
                      <Tag className="h-3.5 w-3.5 text-[#9C763B]" />
                      <span>
                        Cupón <strong>{appliedCoupon.code}</strong> (-{formatCop(discountCop)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[11px] font-semibold text-[#B56279] hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="mb-3 flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Código de cupón (ej. MARIADELUXE10)"
                      className="flex-1 rounded-full border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2 text-xs outline-none focus:border-[#C9A465]"
                    />
                    <button
                      type="submit"
                      disabled={applyingCoupon}
                      className="rounded-full border border-[#1D181A] px-4 py-2 text-xs font-semibold text-[#1D181A] transition hover:bg-[#1D181A] hover:text-white disabled:opacity-50"
                    >
                      Aplicar
                    </button>
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6C5D62]">
                    <span>Subtotal</span>
                    <span>{formatCop(subtotalCop)} COP</span>
                  </div>
                  {discountCop > 0 && (
                    <div className="flex justify-between text-[#B56279]">
                      <span>Descuento</span>
                      <span>-{formatCop(discountCop)} COP</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#EBD5C8] pt-2 text-base font-semibold text-[#1D181A]">
                    <span>Total estimado</span>
                    <span>{formatCop(netSubtotal)} COP</span>
                  </div>
                  <p className="text-[11px] text-[#6C5D62]">
                    Revisa el costo del envío y el total antes de confirmar tu pedido.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/checkout');
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1D181A] py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase shadow-lg transition hover:bg-[#B56279]"
                >
                  Finalizar Compra Segura
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
