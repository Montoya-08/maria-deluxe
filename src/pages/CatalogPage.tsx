import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/catalog/ProductCard';
import { formatCop } from '../utils/format';

const CATEGORY_GROUPS: Record<string, string[]> = {
  maquillaje: [
    'labiales',
    'bases',
    'correctores',
    'polvos',
    'rubores',
    'sombras',
    'mascaras-de-pestanas',
    'iluminadores',
  ],
  accesorios: ['brochas-y-accesorios'],
  capilares: ['cabello'],
  'skin-care': ['skincare'],
};

const CATEGORY_LABELS: Record<string, string> = {
  maquillaje: 'Maquillaje',
  accesorios: 'Accesorios',
  capilares: 'Capilares',
  'skin-care': 'Skin Care',
};

const BRAND_LOGOS: Record<string, string | null> = {
  montoc:
    'https://montoccosmetictools.com/cdn/shop/files/productos-cosmeticos-en-medellin.png?v=1779763502&width=400',
  igora:
    'https://dm.henkel-dam.com/is/image/henkel/igora-royal?wid=700&fmt=png-alpha&qlt=90',
  palette: '/assets/palette-wordmark.png',
  masglo: 'https://www.masglo.com/cdn/shop/files/logo-masglo.svg?v=17298397136868412346',
  recamier: 'https://recamier.com/wp-content/uploads/2024/10/recamier-logo.png.webp',
  'menta hair':
    'https://mentahairoficial.com/cdn/shop/files/Logos_MENTA_HAIR-09_60dd88d9-3cc6-4f0e-a519-95cdf1d4c605.png?v=1756426751&width=700',
  anyeluz: 'https://www.anyeluz.com/cdn/shop/files/LOGO-3D3D3D.png?v=1782497808&width=600',
  arrurrú: '/assets/arrurru-wordmark.png',
  'baby soft': '/assets/baby-soft-wordmark.png',
  nutribela: '/assets/nutribela-wordmark.png',
  lubriderm:
    'https://images.ctfassets.net/o692v8iyhg3z/7A0womGq9TW4pAhxE4lZ0Y/2ce82e19df06a6134389caba63c2abb4/logo-en-us',
};

function getProductBrands(brand: string): string[] {
  return brand.split(/\s+\+\s+/).map((name) => name.trim()).filter(Boolean);
}

export default function CatalogPage() {
  const { products, categories, loadingCatalog } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('categoria') || 'todas'
  );
  const [selectedBrand, setSelectedBrand] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('q') || '');
  const [maxPrice, setMaxPrice] = useState<number>(120000);
  const [onlyDiscounts, setOnlyDiscounts] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popularity' | 'price_asc' | 'price_desc' | 'newest'>(
    'popularity'
  );

  useEffect(() => {
    const catParam = searchParams.get('categoria');
    const qParam = searchParams.get('q');
    setSelectedCategory(catParam || 'todas');
    setSelectedBrand('todas');
    setSearchQuery(qParam || '');
  }, [searchParams]);

  const activeCategorySlugs = CATEGORY_GROUPS[selectedCategory] || [selectedCategory];
  const activeCategory = categories.find((category) =>
    activeCategorySlugs.includes(category.slug)
  );

  const brandLabels = useMemo(() => {
    const labels = new Map<string, string>();
    products.forEach((product) => {
      getProductBrands(product.brand).forEach((brand) => {
        const key = brand.toLocaleLowerCase('es');
        const current = labels.get(key);
        if (
          !current ||
          (current === current.toLocaleUpperCase('es') &&
            brand !== brand.toLocaleUpperCase('es'))
        ) {
          labels.set(key, brand);
        }
      });
    });
    return labels;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'todas') {
      const categorySlugs = CATEGORY_GROUPS[selectedCategory] || [selectedCategory];
      list = list.filter((p) => categorySlugs.includes(p.categorySlug));
    }
    if (selectedBrand !== 'todas') {
      list = list.filter((p) =>
        getProductBrands(p.brand).some((brand) => brand.toLocaleLowerCase('es') === selectedBrand)
      );
    }
    if (onlyDiscounts) {
      list = list.filter((p) => p.compareAtPriceCop && p.compareAtPriceCop > p.priceCop);
    }
    list = list.filter((p) => p.priceCop <= maxPrice);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.priceCop - b.priceCop);
        break;
      case 'price_desc':
        list.sort((a, b) => b.priceCop - a.priceCop);
        break;
      case 'newest':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        list.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return list;
  }, [products, selectedCategory, selectedBrand, onlyDiscounts, maxPrice, searchQuery, sortBy]);

  const brandCollections = useMemo(() => {
    const productsByBrand = new Map<string, { products: typeof filteredProducts; logo: string | null }>();
    filteredProducts.forEach((product) => {
      getProductBrands(product.brand).forEach((brand) => {
        const key = brand.toLocaleLowerCase('es');
        const entry = productsByBrand.get(key) || { products: [], logo: null };
        entry.products.push(product);
        if (!entry.logo && product.brandLogo) entry.logo = product.brandLogo;
        productsByBrand.set(key, entry);
      });
    });

    return Array.from(productsByBrand, ([key, entry]) => ({
      key,
      brand: brandLabels.get(key) || key,
      logo: Object.prototype.hasOwnProperty.call(BRAND_LOGOS, key)
        ? BRAND_LOGOS[key]
        : entry.logo,
      products: entry.products,
    })).sort((a, b) => a.brand.localeCompare(b.brand, 'es'));
  }, [filteredProducts, brandLabels]);

  const showingBrands = selectedBrand === 'todas' && !searchQuery.trim();
  const selectedBrandLabel = brandLabels.get(selectedBrand) || selectedBrand;

  const clearAllFilters = () => {
    setSelectedCategory('todas');
    setSelectedBrand('todas');
    setSearchQuery('');
    setMaxPrice(120000);
    setOnlyDiscounts(false);
    setSortBy('popularity');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      {/* Editorial Header */}
      <div data-scroll-reveal className="border-b border-[#EBD5C8] bg-[#F5EDE4]/65 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.28em] text-[#9C763B] uppercase">
            Catálogo Oficial María Deluxe
          </p>
          <h1 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A] sm:text-5xl">
            {selectedBrand !== 'todas'
              ? selectedBrandLabel
              : selectedCategory === 'todas'
                ? 'Toda nuestra colección'
                : CATEGORY_LABELS[selectedCategory] || activeCategory?.name || 'Catálogo'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6C5D62]">
            {selectedBrand !== 'todas'
              ? `Explora los productos de ${selectedBrandLabel}.`
              : selectedCategory === 'todas'
                ? 'Explora productos de belleza y cuidado personal por tus marcas favoritas.'
                : selectedCategory === 'maquillaje'
                  ? 'Encuentra maquillaje de tus marcas favoritas.'
                  : activeCategory?.description}
          </p>
        </div>
      </div>

      {/* Filters & Product Grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Filter Bar */}
        <div data-scroll-reveal className="mb-8 flex flex-col gap-4 rounded-[24px] border border-[#EBD5C8] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9C763B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar producto, tono, ingrediente o categoría..."
              className="w-full rounded-full border border-[#EBD5C8] bg-[#FCF9F5] py-2.5 pr-4 pl-11 text-sm outline-none focus:border-[#B56279]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Max Price Slider */}
            <div className="flex items-center gap-2 rounded-full border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-1.5">
              <SlidersHorizontal className="h-4 w-4 text-[#9C763B]" />
              <span className="text-xs text-[#6C5D62]">Hasta:</span>
              <input
                type="range"
                min={15000}
                max={120000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-[#B56279]"
              />
              <span className="text-xs font-semibold text-[#1D181A]">{formatCop(maxPrice)}</span>
            </div>

            {/* Discounts Toggle */}
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2 text-xs font-medium text-[#1D181A]">
              <input
                type="checkbox"
                checked={onlyDiscounts}
                onChange={(e) => setOnlyDiscounts(e.target.checked)}
                className="accent-[#B56279]"
              />
              Ofertas
            </label>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popularity' | 'price_asc' | 'price_desc' | 'newest')
              }
              className="rounded-full border border-[#EBD5C8] bg-[#FCF9F5] px-3.5 py-2 text-xs font-semibold text-[#1D181A] outline-none"
            >
              <option value="popularity">Ordenar: Popularidad</option>
              <option value="newest">Novedades</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div data-scroll-reveal className="mb-6 flex items-center justify-between text-xs text-[#6C5D62]">
          <span>
            {showingBrands ? (
              <>
                <strong className="text-[#1D181A]">{brandCollections.length}</strong>{' '}
                {brandCollections.length === 1 ? 'marca disponible' : 'marcas disponibles'}
              </>
            ) : (
              <>
                Mostrando <strong className="text-[#1D181A]">{filteredProducts.length}</strong>{' '}
                productos
              </>
            )}
          </span>
          {(selectedCategory !== 'todas' ||
            selectedBrand !== 'todas' ||
            searchQuery ||
            onlyDiscounts ||
            maxPrice < 120000) && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#B56279] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Product Grid */}
        {loadingCatalog ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-[26px] border border-[#EBD5C8] bg-[#F5EDE4]"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[28px] border border-[#EBD5C8] bg-white py-16 text-center">
            <p className="font-serif-editorial text-3xl font-semibold text-[#1D181A]">
              No encontramos coincidencias
            </p>
            <p className="mt-2 text-sm text-[#6C5D62]">
              Prueba ajustando el rango de precio o explorando otra categoría.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 rounded-full bg-[#1D181A] px-6 py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
            >
              Ver todos los productos
            </button>
          </div>
        ) : showingBrands ? (
          <div data-scroll-reveal>
            <h2 className="font-serif-editorial mb-6 text-2xl font-semibold text-[#1D181A]">
              Explora por marca
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {brandCollections.map(({ key, brand, logo, products: brandProducts }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedBrand(key)}
                  aria-label={`Ver productos de ${brand}`}
                  className="group overflow-hidden rounded-[24px] border border-[#EBD5C8] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C9A465] hover:shadow-lg"
                >
                  <div className="flex aspect-[4/3] items-center justify-center bg-[#F5EDE4] p-5 transition-colors group-hover:bg-[#EBD5C8] sm:p-6">
                    {logo ? (
                      <img
                        src={logo}
                        alt={brand}
                        className="h-full max-h-40 w-full max-w-[280px] object-contain sm:max-h-44"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={`Logotipo tipográfico provisional de ${brand}`}
                        className="flex max-w-[280px] flex-col items-center text-center"
                      >
                        <span className="font-serif-editorial text-3xl leading-tight font-semibold tracking-[0.04em] text-[#1D181A]">
                          {brand}
                        </span>
                        <span
                          aria-hidden="true"
                          className="mt-2 h-0.5 w-12 rounded-full bg-[#C9A465]"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <span className="font-serif-editorial text-lg font-semibold text-[#1D181A]">
                      {brand}
                    </span>
                    <span className="shrink-0 text-xs text-[#6C5D62]">
                      {brandProducts.length}{' '}
                      {brandProducts.length === 1 ? 'producto' : 'productos'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div data-scroll-reveal>
            {selectedBrand !== 'todas' && (
              <button
                type="button"
                onClick={() => setSelectedBrand('todas')}
                className="mb-5 text-xs font-semibold tracking-wide text-[#B56279] uppercase hover:underline"
              >
                ← Explorar todas las marcas
              </button>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
