import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Landmark,
  LockKeyhole,
  Package,
  RefreshCw,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { localStore } from '../services/localStore';
import { formatPhone } from '../services/paymentGateway';
import type { Order } from '../types';
import { formatCop } from '../utils/format';

function formatTransactionDate(value: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function PaymentIcon({ method }: { method?: string }) {
  if (method === 'pse') return <Landmark className="h-4 w-4" />;
  if (method === 'nequi') return <Smartphone className="h-4 w-4" />;
  return <CreditCard className="h-4 w-4" />;
}

export default function OrderConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStatus = async () => {
    if (!reference) return;
    try {
      setLoading(true);
      const res = await localStore.getOrderStatus(reference);
      setOrder(res.order);
      setError('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchStatus();
  }, [reference]);

  if (loading && !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-40 pb-24 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#C9A465] border-t-transparent" />
        <p className="mt-4 text-sm text-[#6C5D62]">Consultando los detalles de tu pedido...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-40 pb-24 text-center">
        <XCircle className="mx-auto h-12 w-12 text-[#B56279]" />
        <h1 className="font-serif-editorial mt-4 text-3xl font-semibold">Pedido no encontrado</h1>
        <p className="mt-2 text-sm text-[#6C5D62]">{error}</p>
        <Link
          to="/catalogo"
          className="mt-6 inline-block rounded-full bg-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase"
        >
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const payment = order.payment;
  const isApproved = payment
    ? payment.status === 'aprobado'
    : ['pagado', 'enviado', 'entregado'].includes(order.status);
  const isCanceled = payment
    ? payment.status === 'cancelado'
    : order.status === 'cancelado';
  const isRejected = payment ? payment.status === 'rechazado' : order.status === 'rechazado';
  const isFailed = isRejected || isCanceled;

  const title = isApproved
    ? order.status === 'entregado'
      ? 'Pedido entregado'
      : order.status === 'enviado'
        ? 'Pedido en camino'
        : 'Pago aprobado'
    : isCanceled
      ? 'Pago cancelado'
      : isRejected
        ? 'Pago rechazado'
        : 'Pedido recibido';

  const subtitle = isApproved
    ? order.status === 'entregado'
      ? 'Tu pedido fue entregado. Gracias por comprar en María Deluxe.'
      : order.status === 'enviado'
        ? 'Tu pedido ya está en camino. Te contactaremos para coordinar la entrega.'
        : 'Tu compra quedó confirmada. Ya estamos preparando tu pedido.'
    : isCanceled
      ? 'El pago no se completó porque cancelaste la transacción.'
      : isRejected
        ? payment?.declineReason || 'La entidad financiera no autorizó el pago.'
        : 'Estamos verificando el estado de tu pedido.';

  const handleDownloadReceipt = () => {
    const lines = [
      'MARÍA DELUXE',
      'Comprobante de compra',
      '',
      `Referencia del pedido: ${order.reference}`,
      payment ? `ID de transacción: ${payment.transactionId}` : 'Pago: pendiente de confirmación',
      payment ? `Método de pago: ${payment.label}` : `Método de pago: ${order.paymentMethod}`,
      payment ? `Estado del pago: ${payment.status}` : `Estado del pedido: ${order.status}`,
      payment
        ? `Fecha de la transacción: ${formatTransactionDate(payment.processedAt)}`
        : `Fecha del pedido: ${formatTransactionDate(order.createdAt)}`,
      payment?.authorizationCode ? `Código de autorización: ${payment.authorizationCode}` : '',
      '',
      'Productos:',
      ...order.items.map(
        (item) =>
          `- ${item.productName}${item.variantName ? ` (${item.variantName})` : ''} x${item.quantity}: ${formatCop(item.totalCop)}`
      ),
      '',
      `Subtotal: ${formatCop(order.subtotalCop)} COP`,
      `Descuento: ${formatCop(order.discountCop)} COP`,
      `Envío: ${order.shippingCop === 0 ? 'GRATIS' : `${formatCop(order.shippingCop)} COP`}`,
      `Total: ${formatCop(order.totalCop)} COP`,
      '',
      'Entrega:',
      `${order.customerName} · ${formatPhone(order.customerPhone)}`,
      `${order.shippingAddress}, ${order.shippingCity}, ${order.shippingDepartment}`,
    ].filter((line) => line !== '');

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `comprobante-${order.reference}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] pt-32 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-[30px] border border-[#EBD5C8] bg-white p-8 shadow-sm sm:p-10">
          <div className="text-center">
            {isApproved ? (
              <CheckCircle2 className="mx-auto h-14 w-14 text-[#226B45]" />
            ) : isFailed ? (
              <XCircle className="mx-auto h-14 w-14 text-[#A23535]" />
            ) : (
              <Clock className="mx-auto h-14 w-14 text-[#C9A465]" />
            )}

            <p className="mt-4 text-xs font-semibold tracking-[0.24em] text-[#9C763B] uppercase">
              Referencia {order.reference}
            </p>
            <h1 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A]">
              {title}
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#6C5D62]">
              {subtitle}
            </p>

            {!payment && order.status === 'pendiente' && (
              <button
                type="button"
                onClick={fetchStatus}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C9A465] px-4 py-2 text-xs font-semibold text-[#1D181A] hover:bg-[#F5EDE4]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Actualizar estado del pedido
              </button>
            )}
          </div>

          {payment && (
            <section className="mt-8 rounded-2xl border border-[#C9A465]/40 bg-[#FFFCF7] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                  <LockKeyhole className="h-4 w-4" />
                  Detalles de la transacción
                </h2>
                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${
                    payment.status === 'aprobado'
                      ? 'bg-[#E7F3EC] text-[#226B45]'
                      : 'bg-[#FDECEC] text-[#A23535]'
                  }`}
                >
                  {payment.status}
                </span>
              </div>

              <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                    ID de transacción
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] break-all text-[#1D181A]">
                    {payment.transactionId}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                    Monto
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#1D181A]">
                    {formatCop(payment.amountCop)} COP
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                    Método de pago
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-semibold text-[#1D181A]">
                    <PaymentIcon method={payment.method} />
                    {payment.label}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                    Fecha y hora
                  </dt>
                  <dd className="mt-1 text-[#1D181A]">
                    {formatTransactionDate(payment.processedAt)}
                  </dd>
                </div>
                {payment.authorizationCode && (
                  <div>
                    <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                      Código de autorización
                    </dt>
                    <dd className="mt-1 font-mono text-[#1D181A]">{payment.authorizationCode}</dd>
                  </div>
                )}
                {payment.installments && payment.installments > 1 && (
                  <div>
                    <dt className="font-semibold tracking-wider text-[#9A8A8F] uppercase">
                      Cuotas
                    </dt>
                    <dd className="mt-1 text-[#1D181A]">
                      {payment.installments} cuotas de{' '}
                      {formatCop(Math.ceil(payment.amountCop / payment.installments))}
                    </dd>
                  </div>
                )}
              </dl>

              {isFailed && payment.declineReason && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#A23535]/25 bg-[#FFF5F5] p-3.5 text-xs leading-relaxed text-[#A23535]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{payment.declineReason}</p>
                </div>
              )}
            </section>
          )}

          {/* Order Items */}
          <div className="mt-8 border-t border-[#EBD5C8] pt-6">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
              <Package className="h-4 w-4" />
              Detalle del pedido
            </h2>
            <div className="mt-4 space-y-3">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#1D181A]">{item.productName}</p>
                    <p className="text-xs text-[#6C5D62]">
                      {item.variantName ? `${item.variantName} · ` : ''}Cantidad: {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">{formatCop(item.totalCop)}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-1.5 border-t border-[#F5EDE4] pt-4 text-sm">
              <div className="flex justify-between text-[#6C5D62]">
                <span>Subtotal</span>
                <span>{formatCop(order.subtotalCop)}</span>
              </div>
              {order.discountCop > 0 && (
                <div className="flex justify-between text-[#B56279]">
                  <span>Descuento</span>
                  <span>-{formatCop(order.discountCop)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6C5D62]">
                <span>Envío</span>
                <span>{order.shippingCop === 0 ? 'GRATIS' : formatCop(order.shippingCop)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-[#1D181A]">
                <span>Total</span>
                <span>{formatCop(order.totalCop)} COP</span>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div className="mt-6 rounded-2xl bg-[#FCF9F5] p-4 text-xs text-[#5C4E53]">
            <p className="font-semibold text-[#1D181A]">Envío a:</p>
            <p className="mt-1">
              {order.customerName} · {formatPhone(order.customerPhone)}
            </p>
            <p>
              {order.shippingAddress}, {order.shippingCity}, {order.shippingDepartment}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/catalogo"
              className="rounded-full bg-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
            >
              Seguir comprando
            </Link>
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A465] px-7 py-3 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:bg-[#F5EDE4]"
            >
              <Download className="h-4 w-4" />
              Descargar comprobante
            </button>
            {isFailed && (
              <Link
                to="/checkout"
                className="rounded-full border border-[#1D181A] px-7 py-3 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:bg-[#F5EDE4]"
              >
                Reintentar pago
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
