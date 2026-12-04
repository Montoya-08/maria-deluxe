import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Image as ImageIcon, Minus, Plus, ShoppingBag, Star, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { calcDiscountPercent, formatCop } from '../../utils/format';

const Product3DViewer = lazy(() => import('../three/Product3DViewer'));

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<'image' | '3d'>('3d');

  useEffect(() => {
    setVariantIdx(0);
    setQty(1);
    setViewMode(quickViewProduct?.model3dType ? '3d' : 'image');
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const variant = quickViewProduct.variants[variantIdx] || quickViewProduct.variants[0] || null;
  const discountPct = calcDiscountPercent(
    quickViewProduct.priceCop,
    quickViewProduct.compareAtPriceCop
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 z-[85] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-[#C9A465]/30 bg-[#FCF9F5] shadow-2xl md:grid-cols-2"
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Cerrar vista rápida"
            className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1D181A] shadow-sm transition hover:bg-[#F7DCE4]"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Left Visual / 3D */}
          <div className="relative flex flex-col justify-between bg-[#F5EDE4] p-5">
            <div className="h-80 w-full overflow-hidden rounded-2xl md:h-96">
              {viewMode === '3d' && quickViewProduct.model3dType ? (
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center text-xs text-[#6C5D62]">
                      Cargando experiencia 3D...
                    </div>
                  }
                >
                  <Product3DViewer
                    modelType={quickViewProduct.model3dType}
                    categorySlug={quickViewProduct.categorySlug}
                    hexColor={variant?.hexColor || '#E88CB4'}
                    fallbackImage={quickViewProduct.images[0]}
                    productName={quickViewProduct.name}
                    compact
                  />
                </Suspense>
              ) : (
                <img
                  src={quickViewProduct.images[0] || '/assets/md-logo.png'}
                  alt={`Imagen de ${quickViewProduct.name}`}
                  className="h-full w-full rounded-2xl object-cover"
                />
              )}
            </div>
            {quickViewProduct.model3dType && (
              <div className="mt-3 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    viewMode === '3d'
                      ? 'bg-[#1D181A] text-[#E4CBA0]'
                      : 'bg-white text-[#1D181A] hover:bg-[#F7DCE4]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  Modelo 3D 360°
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('image')}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'image'
                      ? 'bg-[#1D181A] text-[#E4CBA0]'
                      : 'bg-white text-[#1D181A] hover:bg-[#F7DCE4]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Fotografía
                </button>
              </div>
            )}
          </div>

          {/* Right Info */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#9C763B] uppercase">
                <span>{quickViewProduct.brand}</span>
                <span>·</span>
                <span className="flex items-center gap-1 text-[#1D181A]">
                  <Star className="h-3.5 w-3.5 fill-[#C9A465] text-[#C9A465]" />
                  {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.reviewsCount})
                </span>
              </div>

              <h2 className="font-serif-editorial mt-2 text-3xl font-semibold text-[#1D181A]">
                {quickViewProduct.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-[#1D181A]">
                  {formatCop(quickViewProduct.priceCop)} COP
                </span>
                {quickViewProduct.compareAtPriceCop && (
                  <span className="text-sm text-[#A9969D] line-through">
                    {formatCop(quickViewProduct.compareAtPriceCop)}
                  </span>
                )}
                {discountPct && (
                  <span className="rounded-full bg-[#F7DCE4] px-2.5 py-0.5 text-xs font-bold text-[#B56279]">
                    Ahorra {discountPct}%
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#6C5D62]">
                {quickViewProduct.description}
              </p>

              {quickViewProduct.variants.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold tracking-wider text-[#1D181A] uppercase">
                    Tono seleccionado:{' '}
                    <span className="font-normal text-[#6C5D62]">{variant?.name}</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {quickViewProduct.variants.map((v, idx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVariantIdx(idx)}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                          idx === variantIdx
                            ? 'border-[#1D181A] bg-white font-semibold shadow-xs'
                            : 'border-[#EBD5C8] bg-white/60 hover:border-[#C9A465]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: v.hexColor }}
                        />
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-[#EBD5C8] pt-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border border-[#EBD5C8] bg-white px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#1D181A] hover:text-[#B56279]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(quickViewProduct.stock, q + 1))}
                    className="p-2 text-[#1D181A] hover:text-[#B56279]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct, variant, qty);
                    setQuickViewProduct(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D181A] py-3.5 text-xs font-semibold tracking-[0.15em] text-white uppercase shadow-lg transition hover:bg-[#B56279]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#E4CBA0]" />
                  Agregar al carrito
                </button>
              </div>

              <Link
                to={`/producto/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="flex items-center justify-center gap-1 text-xs font-semibold text-[#9C763B] hover:underline"
              >
                Ver ficha completa, ingredientes y reseñas
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
