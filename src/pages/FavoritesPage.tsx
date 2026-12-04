import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/catalog/ProductCard';

export default function FavoritesPage() {
  const { products, wishlistIds } = useStore();
  const favoriteProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-scroll-reveal className="border-b border-[#EBD5C8] pb-8">
          <p className="text-xs font-semibold tracking-[0.26em] text-[#9C763B] uppercase">
            Tu Selección Personal
          </p>
          <h1 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
            Mis Favoritos ({favoriteProducts.length})
          </h1>
        </div>

        {favoriteProducts.length === 0 ? (
          <div data-scroll-reveal className="mt-12 rounded-[28px] border border-[#EBD5C8] bg-white py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-[#E8A5B8]" />
            <p className="font-serif-editorial mt-4 text-3xl font-semibold text-[#1D181A]">
              Aún no tienes favoritos guardados
            </p>
            <p className="mt-2 text-sm text-[#6C5D62]">
              Guarda tus tonos de esmaltes, labiales o rutinas de skincare preferidas.
            </p>
            <Link
              to="/catalogo"
              className="mt-6 inline-block rounded-full bg-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div data-scroll-reveal className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
