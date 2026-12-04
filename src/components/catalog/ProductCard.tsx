import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { calcDiscountPercent, formatCop } from '../../utils/format';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selectedVariant = product.variants[selectedIdx] || product.variants[0] || null;
  const liked = isInWishlist(product.id);
  const discountPct = calcDiscountPercent(product.priceCop, product.compareAtPriceCop);

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-[26px] border border-[#EBD5C8]/80 bg-white shadow-[0_12px_35px_-18px_rgba(29,24,26,0.12)] transition-shadow hover:border-[#C9A465]/60 hover:shadow-[0_24px_50px_-20px_rgba(181,98,121,0.22)]"
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/4.3] overflow-hidden bg-[#F5EDE4]">
        <Link to={`/producto/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0] || '/assets/md-logo.png'}
            alt={`Imagen de ${product.name}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {discountPct && (
            <span className="rounded-full bg-[#B56279] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm">
              -{discountPct}%
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-[#1D181A] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#E4CBA0] uppercase shadow-sm">
              Nuevo
            </span>
          )}
          {product.model3dType && (
            <span className="flex items-center gap-1 rounded-full border border-[#C9A465]/40 bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-[#1D181A] backdrop-blur-md">
              <Box className="h-3 w-3 text-[#9C763B]" />
              3D
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Agregar a favoritos"
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
            liked
              ? 'bg-[#B56279] text-white shadow-md'
              : 'bg-white/85 text-[#1D181A] hover:bg-white hover:text-[#B56279]'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Actions Overlay */}
        <div className="absolute right-3 bottom-3 left-3 flex translate-y-3 gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/92 py-2.5 text-[11px] font-semibold tracking-wider text-[#1D181A] uppercase shadow-md backdrop-blur-md transition hover:bg-white"
          >
            <Eye className="h-3.5 w-3.5 text-[#9C763B]" />
            Vista rápida
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, selectedVariant, 1)}
            disabled={product.stock <= 0}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1D181A] py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase shadow-md transition hover:bg-[#B56279] disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#E4CBA0]" />
            Agregar
          </button>
        </div>
      </div>

      {/* Info Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#9C763B]">
            {product.brandLogo ? (
              <img
                src={product.brandLogo}
                alt={product.brand}
                title={product.brand}
                className="h-6 max-w-[7rem] w-auto object-contain object-left opacity-90"
                loading="lazy"
              />
            ) : (
              <span className="font-semibold tracking-[0.18em] uppercase">{product.brand}</span>
            )}
            <span className="flex shrink-0 items-center gap-1 font-medium text-[#2D2326]">
              <Star className="h-3 w-3 fill-[#C9A465] text-[#C9A465]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link to={`/producto/${product.slug}`} className="mt-1.5 block">
            <h3 className="font-serif-editorial line-clamp-1 text-xl font-semibold text-[#1D181A] transition group-hover:text-[#B56279]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6C5D62]">
            {product.shortDescription}
          </p>
          {/* Shade swatches */}
          {product.variants.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {product.variants.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  title={v.name}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    idx === selectedIdx
                      ? 'scale-115 border-[#1D181A] ring-2 ring-[#C9A465]/50'
                      : 'border-black/15 hover:scale-110'
                  }`}
                  style={{ backgroundColor: v.hexColor }}
                />
              ))}
              {selectedVariant && (
                <span className="ml-1 truncate text-[11px] text-[#6C5D62]">
                  {selectedVariant.name}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price & Mobile Add */}
        <div className="mt-4 flex items-center justify-between border-t border-[#F5EDE4] pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#1D181A]">
              {formatCop(product.priceCop)}
            </span>
            {product.compareAtPriceCop && product.compareAtPriceCop > product.priceCop && (
              <span className="text-xs text-[#A9969D] line-through">
                {formatCop(product.compareAtPriceCop)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product, selectedVariant, 1)}
            disabled={product.stock <= 0}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7DCE4] text-[#1D181A] transition hover:bg-[#1D181A] hover:text-white lg:hidden"
            aria-label="Agregar al carrito"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
