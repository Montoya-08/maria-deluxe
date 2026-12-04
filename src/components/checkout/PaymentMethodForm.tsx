import { useState } from 'react';
import {
  Building2,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  UserRound,
} from 'lucide-react';
import type { PaymentFormState } from '../../services/paymentGateway';
import {
  CARD_INSTALLMENTS,
  PSE_BANKS,
  cardBrandLabel,
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  formatPhone,
  onlyDigits,
} from '../../services/paymentGateway';
import { formatCop } from '../../utils/format';
import FieldError from './FieldError';

interface PaymentMethodFormProps {
  values: PaymentFormState;
  errors: Record<string, string>;
  totalCop: number;
  onChange: (field: keyof PaymentFormState, value: string) => void;
}

const inputBase =
  'mt-1.5 w-full rounded-xl border bg-[#FCF9F5] px-4 py-3 text-sm text-[#1D181A] outline-none transition placeholder:text-[#A9969D]';

function inputClass(invalid?: boolean): string {
  return `${inputBase} ${
    invalid
      ? 'border-[#A23535] focus:border-[#A23535] focus:ring-2 focus:ring-[#A23535]/15'
      : 'border-[#EBD5C8] focus:border-[#B56279] focus:ring-2 focus:ring-[#B56279]/10'
  }`;
}

const METHODS = [
  {
    id: 'tarjeta' as const,
    label: 'Tarjeta',
    description: 'Crédito o débito',
    icon: CreditCard,
  },
  {
    id: 'pse' as const,
    label: 'PSE',
    description: 'Débito bancario',
    icon: Landmark,
  },
  {
    id: 'nequi' as const,
    label: 'Nequi',
    description: 'Pago desde tu celular',
    icon: Smartphone,
  },
];

export default function PaymentMethodForm({
  values,
  errors,
  totalCop,
  onChange,
}: PaymentMethodFormProps) {
  const [showCvv, setShowCvv] = useState(false);
  const brand = detectCardBrand(values.cardNumber);
  const installmentCount = Number(values.installments) || 1;
  const installmentAmount = Math.ceil(totalCop / installmentCount);
  const cardDigits = onlyDigits(values.cardNumber);
  const cardDisplay =
    values.cardNumber ||
    (brand === 'amex' ? '•••• •••••• •••••' : '•••• •••• •••• ••••');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-editorial text-2xl font-semibold text-[#1D181A]">
          Método de pago
        </h2>
        <p className="mt-1 text-sm text-[#6C5D62]">
          Selecciona cómo quieres pagar. Todos los campos son obligatorios.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Método de pago">
        {METHODS.map((method) => {
          const Icon = method.icon;
          const selected = values.method === method.id;
          return (
            <button
              key={method.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange('method', method.id)}
              className={`relative flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition ${
                selected
                  ? 'border-[#B56279] bg-[#FFF5F7] shadow-[0_10px_30px_-18px_rgba(181,98,121,0.7)]'
                  : 'border-[#EBD5C8] bg-white hover:border-[#C9A465]'
              }`}
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  selected ? 'bg-[#B56279] text-white' : 'bg-[#F5EDE4] text-[#9C763B]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-[#1D181A]">{method.label}</span>
              <span className="text-[11px] leading-tight text-[#6C5D62]">{method.description}</span>
              {selected && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#B56279] text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {values.method === 'tarjeta' && (
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1D181A] via-[#35262C] to-[#6B4351] p-5 text-white shadow-lg">
            <div className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-16 -left-6 h-32 w-32 rounded-full bg-[#F7DCE4]/10" />
            <div className="relative flex items-start justify-between">
              <span className="text-[10px] font-semibold tracking-[0.26em] text-white/60 uppercase">
                María Deluxe · Pago seguro
              </span>
              <span className="text-xs font-semibold tracking-wide">
                {cardDigits ? cardBrandLabel(brand) : 'Tarjeta'}
              </span>
            </div>
            <p className="relative mt-8 font-mono text-lg tracking-[0.16em] text-white/95">
              {cardDisplay}
            </p>
            <div className="relative mt-5 flex items-end justify-between gap-4 text-[10px] tracking-[0.16em] text-white/50 uppercase">
              <div className="min-w-0">
                <span>Titular</span>
                <p className="mt-0.5 truncate text-xs font-medium tracking-normal text-white normal-case">
                  {values.cardholder.trim() || 'Nombre del titular'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span>Vence</span>
                <p className="mt-0.5 text-xs font-medium text-white">{values.expiry || 'MM/AA'}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2" htmlFor="card-number">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Número de tarjeta *
              </span>
              <div className="relative">
                <input
                  id="card-number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="0000 0000 0000 0000"
                  value={values.cardNumber}
                  onChange={(event) => onChange('cardNumber', formatCardNumber(event.target.value))}
                  aria-invalid={Boolean(errors.cardNumber)}
                  aria-describedby={errors.cardNumber ? 'card-number-error' : undefined}
                  className={`${inputClass(Boolean(errors.cardNumber))} pr-28 font-mono`}
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[11px] font-semibold tracking-wide text-[#9C763B]">
                  {cardDigits ? cardBrandLabel(brand) : 'Visa · MC · Amex'}
                </span>
              </div>
              <FieldError id="card-number-error" message={errors.cardNumber} />
            </label>

            <label htmlFor="card-holder">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Nombre del titular *
              </span>
              <input
                id="card-holder"
                autoComplete="cc-name"
                placeholder="Como aparece en la tarjeta"
                value={values.cardholder}
                onChange={(event) => onChange('cardholder', event.target.value)}
                aria-invalid={Boolean(errors.cardholder)}
                aria-describedby={errors.cardholder ? 'card-holder-error' : undefined}
                className={inputClass(Boolean(errors.cardholder))}
              />
              <FieldError id="card-holder-error" message={errors.cardholder} />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label htmlFor="card-expiry">
                <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                  Vencimiento *
                </span>
                <input
                  id="card-expiry"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/AA"
                  maxLength={5}
                  value={values.expiry}
                  onChange={(event) => onChange('expiry', formatExpiry(event.target.value))}
                  aria-invalid={Boolean(errors.expiry)}
                  aria-describedby={errors.expiry ? 'card-expiry-error' : undefined}
                  className={inputClass(Boolean(errors.expiry))}
                />
                <FieldError id="card-expiry-error" message={errors.expiry} />
              </label>

              <label htmlFor="card-cvv">
                <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                  CVV *
                </span>
                <div className="relative">
                  <input
                    id="card-cvv"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder={brand === 'amex' ? '0000' : '000'}
                    maxLength={brand === 'amex' ? 4 : 3}
                    type={showCvv ? 'text' : 'password'}
                    value={values.cvv}
                    onChange={(event) => onChange('cvv', onlyDigits(event.target.value))}
                    aria-invalid={Boolean(errors.cvv)}
                    aria-describedby={errors.cvv ? 'card-cvv-error' : undefined}
                    className={`${inputClass(Boolean(errors.cvv))} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCvv((visible) => !visible)}
                    aria-label={showCvv ? 'Ocultar código de seguridad' : 'Mostrar código de seguridad'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6C5D62] transition hover:text-[#1D181A]"
                  >
                    {showCvv ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError id="card-cvv-error" message={errors.cvv} />
              </label>
            </div>

            <label className="sm:col-span-2" htmlFor="card-installments">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Número de cuotas
              </span>
              <select
                id="card-installments"
                value={values.installments}
                onChange={(event) => onChange('installments', event.target.value)}
                className={inputClass(Boolean(errors.installments))}
              >
                {CARD_INSTALLMENTS.map((count) => (
                  <option key={count} value={count}>
                    {count === 1
                      ? `1 pago de ${formatCop(totalCop)}`
                      : `${count} cuotas de ${formatCop(totalCop / count)}`}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-[#6C5D62]">
                {installmentCount === 1
                  ? `Pagas ${formatCop(installmentAmount)} hoy.`
                  : `Primera cuota aproximada de ${formatCop(installmentAmount)}. Sin interés.`}
              </p>
              <FieldError id="card-installments-error" message={errors.installments} />
            </label>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-[#EBD5C8] bg-[#F5EDE4]/60 p-4 text-xs leading-relaxed text-[#6C5D62]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#226B45]" />
            <p>
              Tus datos están protegidos con cifrado de extremo a extremo. No almacenamos el número
              completo de tu tarjeta ni el código de seguridad.
            </p>
          </div>
        </div>
      )}

      {values.method === 'pse' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label htmlFor="pse-bank">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Entidad bancaria *
              </span>
              <div className="relative">
                <BankIcon />
                <select
                  id="pse-bank"
                  value={values.bank}
                  onChange={(event) => onChange('bank', event.target.value)}
                  aria-invalid={Boolean(errors.bank)}
                  aria-describedby={errors.bank ? 'pse-bank-error' : undefined}
                  className={`${inputClass(Boolean(errors.bank))} appearance-none pl-11`}
                >
                  <option value="">Selecciona tu banco</option>
                  {PSE_BANKS.map((bank) => (
                    <option key={bank.name} value={bank.name}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
              <FieldError id="pse-bank-error" message={errors.bank} />
            </label>

            <label htmlFor="pse-person-type">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Tipo de persona *
              </span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9C763B]" />
                <select
                  id="pse-person-type"
                  value={values.personType}
                  onChange={(event) => onChange('personType', event.target.value)}
                  aria-invalid={Boolean(errors.personType)}
                  className={`${inputClass(Boolean(errors.personType))} appearance-none pl-11`}
                >
                  <option value="natural">Persona natural</option>
                  <option value="juridica">Persona jurídica</option>
                </select>
              </div>
              <FieldError id="pse-person-type-error" message={errors.personType} />
            </label>

            <label className="sm:col-span-2" htmlFor="pse-document">
              <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                Documento del titular *
              </span>
              <input
                id="pse-document"
                inputMode="numeric"
                placeholder="Número de documento"
                value={values.pseDocument}
                onChange={(event) => onChange('pseDocument', onlyDigits(event.target.value))}
                aria-invalid={Boolean(errors.pseDocument)}
                aria-describedby={errors.pseDocument ? 'pse-document-error' : undefined}
                className={inputClass(Boolean(errors.pseDocument))}
              />
              <FieldError id="pse-document-error" message={errors.pseDocument} />
            </label>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-[#EBD5C8] bg-[#F5EDE4]/60 p-4 text-xs leading-relaxed text-[#6C5D62]">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#226B45]" />
            <p>
              Al continuar autorizas el débito de <strong>{formatCop(totalCop)}</strong> desde tu
              cuenta bancaria a través de PSE. La entidad verificará la transacción antes de
              confirmarla.
            </p>
          </div>
        </div>
      )}

      {values.method === 'nequi' && (
        <div className="space-y-5">
          <label htmlFor="nequi-phone">
            <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
              Celular asociado a Nequi *
            </span>
            <div className="relative">
              <Smartphone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9C763B]" />
              <input
                id="nequi-phone"
                inputMode="tel"
                autoComplete="tel"
                placeholder="300 000 0000"
                value={values.nequiPhone}
                onChange={(event) => onChange('nequiPhone', formatPhone(event.target.value))}
                aria-invalid={Boolean(errors.nequiPhone)}
                aria-describedby={errors.nequiPhone ? 'nequi-phone-error' : undefined}
                className={`${inputClass(Boolean(errors.nequiPhone))} pl-11`}
              />
            </div>
            <FieldError id="nequi-phone-error" message={errors.nequiPhone} />
          </label>

          <div className="rounded-2xl border border-[#F7DCE4] bg-[#FFF5F7] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#8E4057]">
              <Building2 className="h-4 w-4" />
              Pago con Nequi
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6C5D62]">
              Enviaremos una solicitud de pago por <strong>{formatCop(totalCop)}</strong> a la
              aplicación Nequi registrada con este número. Debes aprobarla para completar la compra.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function BankIcon() {
  return (
    <Landmark className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9C763B]" />
  );
}
