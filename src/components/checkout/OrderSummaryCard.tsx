import type { CartItem } from '../../types';
import { formatCop } from '../../utils/format';

interface OrderSummaryCardProps {
  cart: CartItem[];
  subtotalCop: number;
  discountCop: number;
  shippingCop: number;
  totalCop: number;
  couponCode?: string | null;
  className?: string;
}

export default function OrderSummaryCard({
  cart,
  subtotalCop,
  discountCop,
  shippingCop,
  totalCop,
  couponCode,
  className = '',
}: OrderSummaryCardProps) {
  return (
    <aside
      className={`h-fit rounded-[26px] border border-[#C9A465]/35 bg-white p-6 shadow-sm sm:p-7 ${className}`}
    >
      <h2 className="font-serif-editorial text-2xl font-semibold text-[#1D181A]">
        Resumen de compra
      </h2>

      <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1">
        {cart.map((item) => (
          <div
            key={`${item.productId}-${item.variantId || 'default'}`}
            className="flex items-center gap-3"
          >
            <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-serif-editorial truncate text-sm font-semibold text-[#1D181A]">
                {item.name}
              </p>
              <p className="text-xs text-[#6C5D62]">
                {item.variantName ? `${item.variantName} · ` : ''}Cantidad: {item.quantity}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold">
              {formatCop(item.unitPriceCop * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[#EBD5C8] pt-4 text-sm">
        <div className="flex justify-between text-[#6C5D62]">
          <span>Subtotal</span>
          <span>{formatCop(subtotalCop)} COP</span>
        </div>
        {discountCop > 0 && (
          <div className="flex justify-between text-[#B56279]">
            <span>Descuento{couponCode ? ` (${couponCode})` : ''}</span>
            <span>-{formatCop(discountCop)} COP</span>
          </div>
        )}
        <div className="flex justify-between text-[#6C5D62]">
          <span>Envío</span>
          <span>{shippingCop ? `${formatCop(shippingCop)} COP` : 'GRATIS'}</span>
        </div>
        <div className="flex justify-between border-t border-[#EBD5C8] pt-3 text-lg font-bold text-[#1D181A]">
          <span>Total</span>
          <span>{formatCop(totalCop)} COP</span>
        </div>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#6C5D62]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#226B45]" />
        Compra protegida y datos cifrados
      </p>
    </aside>
  );
}
