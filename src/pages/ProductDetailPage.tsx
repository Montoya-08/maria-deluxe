import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { localStore } from '../services/localStore';
import { useStore } from '../context/StoreContext';
import type { Product, ProductReview } from '../types';
import { calcDiscountPercent, formatCop } from '../utils/format';
import ProductCard from '../components/catalog/ProductCard';

const Product3DViewer = lazy(() => import('../components/three/Product3DViewer'));

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, notify, user } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [show3D, setShow3D] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const [reviewAuthor, setReviewAuthor] = useState(user?.fullName || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    localStore
      .getProductBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews);
        setRelated(res.related);
        setSelectedVariantIdx(0);
        setSelectedImageIdx(0);
        setShow3D(Boolean(res.product.model3dType));
        setQuantity(1);
      })
      .catch((err) => {
        notify((err as Error).message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, notify]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-36 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="h-[480px] animate-pulse rounded-[28px] bg-[#F5EDE4]" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#F5EDE4]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#F5EDE4]" />
            <div className="h-32 w-full animate-pulse rounded bg-[#F5EDE4]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-40 pb-24 text-center">
        <h1 className="font-serif-editorial text-4xl font-semibold">Producto no encontrado</h1>
        <Link
          to="/catalogo"
          className="mt-6 inline-block rounded-full bg-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants[selectedVariantIdx] || product.variants[0] || null;
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;
  const effectivePrice = selectedVariant?.priceOverrideCop ?? product.priceCop;
  const discountPct = calcDiscountPercent(effectivePrice, product.compareAtPriceCop);
  const liked = isInWishlist(product.id);

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    try {
      setSubmittingReview(true);
      const res = await localStore.createReview(product.id, {
        authorName: reviewAuthor.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [res.review, ...prev]);
      setReviewComment('');
      notify('¡Gracias por compartir tu reseña!');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="mb-8 flex items-center gap-2 text-xs text-[#6C5D62]">
          <Link to="/" className="hover:text-[#1D181A]">
            Inicio
          </Link>
          <span>/</span>
          <Link to={`/catalogo?categoria=${product.categorySlug}`} className="hover:text-[#1D181A]">
            Catálogo
          </Link>
          <span>/</span>
          <span className="font-serif-editorial font-medium text-[#1D181A]">{product.name}</span>
        </nav>

        {/* Main Grid */}
        <div data-scroll-reveal className="grid gap-10 lg:grid-cols-12">
          {/* Left Gallery + 3D Stage */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[30px] border border-[#EBD5C8] bg-white p-3 shadow-sm">
              {show3D && product.model3dType ? (
                <Suspense
                  fallback={
                    <div className="flex h-[460px] items-center justify-center bg-[#F5EDE4]">
                      Cargando visor 3D...
                    </div>
                  }
                >
                  <Product3DViewer
                    modelType={product.model3dType}
                    categorySlug={product.categorySlug}
                    hexColor={selectedVariant?.hexColor || '#E88CB4'}
                    fallbackImage={product.images[0]}
                    productName={product.name}
                  />
                </Suspense>
              ) : (
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F5EDE4]">
                  <img
                    src={product.images[selectedImageIdx] || product.images[0]}
                    alt={`Imagen de ${product.name}`}
                    className="h-full w-full object-cover"
                  />
                  {product.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Foto anterior"
                        onClick={() =>
                          setSelectedImageIdx(
                            (selectedImageIdx - 1 + product.images.length) % product.images.length,
                          )
                        }
                        className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D181A] shadow-md transition hover:bg-white"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Foto siguiente"
                        onClick={() =>
                          setSelectedImageIdx((selectedImageIdx + 1) % product.images.length)
                        }
                        className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D181A] shadow-md transition hover:bg-white"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            {/* Gallery mode switcher */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {product.model3dType && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShow3D(true)}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      show3D
                        ? 'bg-[#1D181A] text-[#E4CBA0] shadow-sm'
                        : 'border border-[#EBD5C8] bg-white text-[#1D181A]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    Modelo 3D 360°
                  </button>
                  <button
                    type="button"
                    onClick={() => setShow3D(false)}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      !show3D
                        ? 'bg-[#1D181A] text-[#E4CBA0] shadow-sm'
                        : 'border border-[#EBD5C8] bg-white text-[#1D181A]'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Galería
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Product Details */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between">
              {product.brandLogo ? (
                <img
                  src={product.brandLogo}
                  alt={product.brand}
                  title={product.brand}
                  className="h-8 max-w-[12rem] w-auto object-contain object-left"
                  loading="lazy"
                />
              ) : (
                <span className="text-xs font-semibold tracking-[0.25em] text-[#9C763B] uppercase">
                  {product.brand}
                </span>
              )}
              <div className="flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-[#C9A465] text-[#C9A465]" />
                <span className="font-semibold">{product.rating.toFixed(1)}</span>
                <span className="text-xs text-[#6C5D62]">({reviews.length} reseñas)</span>
              </div>
            </div>

            <h1 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-[#1D181A]">
                {formatCop(effectivePrice)} COP
              </span>
              {product.compareAtPriceCop && product.compareAtPriceCop > effectivePrice && (
                <>
                  <span className="text-lg text-[#A9969D] line-through">
                    {formatCop(product.compareAtPriceCop)}
                  </span>
                  <span className="rounded-full bg-[#B56279] px-3 py-1 text-xs font-bold text-white">
                    -{discountPct}% DTO
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-base leading-relaxed text-[#5C4E53]">{product.description}</p>

            {/* Variants / Shades */}
            {product.variants.length > 0 && (
              <div className="mt-7 border-t border-[#EBD5C8] pt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-wider text-[#1D181A] uppercase">
                    Tono / Presentación:{' '}
                    <span className="text-[#B56279]">{selectedVariant?.name}</span>
                  </span>
                  <span className="text-[#6C5D62]">SKU: {selectedVariant?.sku}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs transition ${
                        idx === selectedVariantIdx
                          ? 'border-[#1D181A] bg-white font-semibold shadow-sm ring-1 ring-[#C9A465]'
                          : 'border-[#EBD5C8] bg-white/60 hover:border-[#C9A465]'
                      }`}
                    >
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-full border border-black/15"
                        style={{ backgroundColor: v.hexColor }}
                      >
                        {idx === selectedVariantIdx && (
                          <Check className="h-2.5 w-2.5 text-white drop-shadow" />
                        )}
                      </span>
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock & Quantity */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-[#EBD5C8] bg-white px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#1D181A] hover:text-[#B56279]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(effectiveStock, q + 1))}
                  className="p-2 text-[#1D181A] hover:text-[#B56279]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <span
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  effectiveStock > 0
                    ? 'bg-[#E9F5EE] text-[#226B45]'
                    : 'bg-[#FBEAEA] text-[#A23535]'
                }`}
              >
                {effectiveStock > 0
                  ? `Disponible (${effectiveStock} unidades en inventario)`
                  : 'Agotado temporalmente'}
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={effectiveStock <= 0}
                onClick={() => addToCart(product, selectedVariant, quantity)}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D181A] py-4 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-lg transition hover:bg-[#B56279] disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4 text-[#E4CBA0]" />
                Agregar al carrito
              </button>

              <button
                type="button"
                disabled={effectiveStock <= 0}
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#C9A465] bg-[#F7DCE4] py-4 text-xs font-semibold tracking-[0.18em] text-[#1D181A] uppercase transition hover:bg-[#E4CBA0] disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                Compra inmediata
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Favorito"
                className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-full border transition ${
                  liked
                    ? 'border-[#B56279] bg-[#B56279] text-white'
                    : 'border-[#EBD5C8] bg-white text-[#1D181A] hover:border-[#B56279]'
                }`}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Guarantees */}
            <div className="mt-7 grid gap-3 rounded-2xl border border-[#EBD5C8] bg-white p-4 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-[#2D2326]">
                <Truck className="h-4 w-4 shrink-0 text-[#9C763B]" />
                <span>Envío estimado desde $150.000 COP</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#2D2326]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#9C763B]" />
                <span>Descubre todos los detalles de tu producto</span>
              </div>
            </div>

            {/* Ingredients & How to use */}
            <div className="mt-7 space-y-4">
              {product.ingredients && (
                <div className="rounded-2xl border border-[#EBD5C8] bg-[#FCF9F5] p-4">
                  <p className="text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                    Ingredientes clave
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C4E53]">{product.ingredients}</p>
                </div>
              )}
              {product.howToUse && (
                <div className="rounded-2xl border border-[#EBD5C8] bg-[#FCF9F5] p-4">
                  <p className="text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                    Modo de aplicación
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C4E53]">{product.howToUse}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-20 border-t border-[#EBD5C8] pt-14">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#9C763B] uppercase">
                Opiniones Reales
              </p>
              <h2 className="font-serif-editorial mt-2 text-3xl font-semibold text-[#1D181A]">
                Reseñas y calificaciones
              </h2>

              <form
                onSubmit={handleReviewSubmit}
                className="mt-6 space-y-3 rounded-[24px] border border-[#EBD5C8] bg-white p-6 shadow-xs"
              >
                <p className="text-sm font-semibold text-[#1D181A]">Comparte tu experiencia</p>
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Tu nombre y ciudad"
                  className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-2.5 text-sm outline-none focus:border-[#C9A465]"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6C5D62]">Calificación:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= reviewRating
                            ? 'fill-[#C9A465] text-[#C9A465]'
                            : 'text-[#D9CCD0]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="¿Cómo te fue con el tono, duración y textura?"
                  className="w-full rounded-xl border border-[#EBD5C8] bg-[#FCF9F5] px-4 py-2.5 text-sm outline-none focus:border-[#C9A465]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-full bg-[#1D181A] px-6 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
                >
                  {submittingReview ? 'Publicando...' : 'Publicar reseña'}
                </button>
              </form>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#EBD5C8] bg-white p-8 text-center text-sm text-[#6C5D62]">
                  Sé la primera en calificar este producto María Deluxe.
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#EBD5C8] bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#1D181A]">{rev.authorName}</p>
                        <div className="mt-1 flex items-center gap-1">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-[#C9A465] text-[#C9A465]" />
                          ))}
                        </div>
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7DCE4] px-2.5 py-1 text-[10px] font-semibold text-[#B56279]">
                          <Sparkles className="h-3 w-3" />
                          Compra verificada
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-[#5C4E53]">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#EBD5C8] pt-14">
            <h2 className="font-serif-editorial text-3xl font-semibold text-[#1D181A]">
              Productos relacionados
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
