import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, ShieldCheck, Truck, Gem, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#C9A465]/25 bg-[#1D181A] text-[#FCF9F5]">
      {/* Brand Trust Strip (del catálogo MD) */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A465]/40 bg-white/5">
              <Gem className="h-5 w-5 text-[#E4CBA0]" />
            </div>
            <div>
              <p className="text-sm font-semibold">Productos de alta calidad</p>
              <p className="text-xs text-[#D3C4C9]">Fórmulas seleccionadas</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A465]/40 bg-white/5">
              <ShieldCheck className="h-5 w-5 text-[#E4CBA0]" />
            </div>
            <div>
              <p className="text-sm font-semibold">Una experiencia especial</p>
              <p className="text-xs text-[#D3C4C9]">Detalles pensados para ti</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A465]/40 bg-white/5">
              <Truck className="h-5 w-5 text-[#E4CBA0]" />
            </div>
            <div>
              <p className="text-sm font-semibold">Envíos a todo el país</p>
              <p className="text-xs text-[#D3C4C9]">Cobertura nacional Colombia</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A465]/40 bg-white/5">
              <HeartHandshake className="h-5 w-5 text-[#E4CBA0]" />
            </div>
            <div>
              <p className="text-sm font-semibold">Belleza en un solo lugar</p>
              <p className="text-xs text-[#D3C4C9]">Maquillaje, Uñas, Cabello &amp; Skin</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-14 items-center justify-center">
              <img src="/assets/md-logo.png" alt="MD" className="h-9 w-auto object-contain brightness-0 invert" />
            </div>
            <div>
              <p className="font-serif-editorial text-2xl font-semibold tracking-wider text-white">
                María Deluxe
              </p>
              <p className="text-[10px] tracking-[0.28em] text-[#E4CBA0] uppercase">
                Belleza que resalta tu esencia
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#D3C4C9]">
            Atelier colombiano de belleza dedicado a realzar tu esencia con maquillaje aterciopelado,
            esmaltes de larga duración, cuidado capilar y skincare luminoso.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram María Deluxe"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F7DCE4] transition hover:border-[#C9A465] hover:text-[#E4CBA0]"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://wa.me/573001234567"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp María Deluxe"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F7DCE4] transition hover:border-[#C9A465] hover:text-[#E4CBA0]"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-serif-editorial text-lg font-semibold tracking-wider text-[#E4CBA0] uppercase">
            Categorías
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#D3C4C9]">
            <li>
              <Link to="/catalogo?categoria=labiales" className="transition hover:text-white">
                Labiales &amp; Maquillaje
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=bases" className="transition hover:text-white">
                Bases
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=correctores" className="transition hover:text-white">
                Correctores
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=polvos" className="transition hover:text-white">
                Polvos
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=rubores" className="transition hover:text-white">
                Rubores
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=unas" className="transition hover:text-white">
                Esmaltes &amp; Uñas
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=cabello" className="transition hover:text-white">
                Cuidado Capilar
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=skincare" className="transition hover:text-white">
                Skincare Radiante
              </Link>
            </li>
            <li>
              <Link to="/catalogo?categoria=combos" className="transition hover:text-white">
                Combos Especiales
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif-editorial text-lg font-semibold tracking-wider text-[#E4CBA0] uppercase">
            Experiencia MD
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#D3C4C9]">
            <li>
              <Link to="/catalogo" className="transition hover:text-white">
                Explorar Catálogo Completo
              </Link>
            </li>
            <li>
              <Link to="/favoritos" className="transition hover:text-white">
                Mis Favoritos
              </Link>
            </li>
            <li>
              <Link to="/cuenta" className="transition hover:text-white">
                Mi Cuenta &amp; Pedidos
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="transition hover:text-white">
                Finalizar Compra
              </Link>
            </li>
            <li>
              <Link to="/admin" className="transition hover:text-white">
                Panel Administrativo
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif-editorial text-lg font-semibold tracking-wider text-[#E4CBA0] uppercase">
            Descubre María Deluxe
          </h3>
          <p className="mt-4 text-sm text-[#D3C4C9]">
            Explora maquillaje, cuidado personal y tus marcas favoritas en un solo lugar.
          </p>
          <p className="mt-5 text-xs text-[#A9969D]">
            Atención al cliente: hola@mariadeluxe.com · Medellín, Colombia
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-[#A9969D]">
        © {new Date().getFullYear()} María Deluxe (MD) — Belleza · Cuidado · Estilo. Todos los
        derechos reservados.
      </div>
    </footer>
  );
}
