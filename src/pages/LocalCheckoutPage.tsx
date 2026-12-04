import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Landmark,
  LockKeyhole,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { localStore } from '../services/localStore';
import { COLOMBIA_DEPARTMENTS, estimateShippingCop, formatCop } from '../utils/format';
import {
  INITIAL_PAYMENT_FORM,
  cardBrandLabel,
  createCanceledPayment,
  detectCardBrand,
  formatPhone,
  getProgressSteps,
  onlyDigits,
  paymentMethodLabel,
  processPayment,
  validatePaymentForm,
} from '../services/paymentGateway';
import type { PaymentFormState } from '../services/paymentGateway';
import type { OrderStatus, PaymentTransaction } from '../types';
import CheckoutStepper from '../components/checkout/CheckoutStepper';
import FieldError from '../components/checkout/FieldError';
import OrderSummaryCard from '../components/checkout/OrderSummaryCard';
import PaymentMethodForm from '../components/checkout/PaymentMethodForm';
import PaymentProcessing from '../components/checkout/PaymentProcessing';

interface CustomerForm {
  fullName: string;
  email: string;
  phone: string;
  documentType: string;
  documentNumber: string;
  department: string;
  city: string;
  address: string;
  notes: string;
}

const inputBase =
  'mt-1.5 w-full rounded-xl border bg-[#FCF9F5] px-4 py-3 text-sm text-[#1D181A] outline-none transition placeholder:text-[#A9969D]';

function fieldClass(invalid?: boolean): string {
  return `${inputBase} ${
    invalid
      ? 'border-[#A23535] focus:border-[#A23535] focus:ring-2 focus:ring-[#A23535]/15'
      : 'border-[#EBD5C8] focus:border-[#B56279] focus:ring-2 focus:ring-[#B56279]/10'
  }`;
}

function validateCustomer(form: CustomerForm): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = form.fullName.trim();
  const email = form.email.trim();
  const phone = onlyDigits(form.phone);
  const document = form.documentNumber.trim();
  const city = form.city.trim();
  const address = form.address.trim();

  if (!name) errors.fullName = 'Ingresa tu nombre completo.';
  else if (name.length < 3) errors.fullName = 'El nombre debe tener al menos 3 caracteres.';
  else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(name)) {
    errors.fullName = 'El nombre solo puede contener letras y espacios.';
  }

  if (!email) errors.email = 'Ingresa tu correo electrónico.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!phone) errors.phone = 'Ingresa tu número de celular.';
  else if (phone.length !== 10 || !phone.startsWith('3')) {
    errors.phone = 'Ingresa un celular colombiano válido de 10 dígitos.';
  }

  if (!document) errors.documentNumber = 'Ingresa tu número de documento.';
  else if (form.documentType === 'NIT') {
    if (!/^\d{9,10}(-\d)?$/.test(document)) {
      errors.documentNumber = 'El NIT debe tener 9 o 10 dígitos.';
    }
  } else if (form.documentType === 'PP') {
    if (!/^[A-Za-z0-9]{5,12}$/.test(document)) {
      errors.documentNumber = 'El pasaporte debe tener entre 5 y 12 caracteres.';
    }
  } else if (!/^\d{6,10}$/.test(document)) {
    errors.documentNumber = 'El documento debe tener entre 6 y 10 dígitos.';
  }

  if (!form.department) errors.department = 'Selecciona el departamento.';
  if (!city) errors.city = 'Ingresa la ciudad.';
  else if (city.length < 2) errors.city = 'Ingresa una ciudad válida.';
  if (!address) errors.address = 'Ingresa la dirección de entrega.';
  else if (address.length < 5) errors.address = 'La dirección debe ser más específica.';

  return errors;
}

function PaymentMethodSummary({ form }: { form: PaymentFormState }) {
  if (form.method === 'tarjeta') {
    const digits = onlyDigits(form.cardNumber);
    const brand = detectCardBrand(digits);
    return (
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE4] text-[#9C763B]">
          <CreditCard className="h-5 w-5" />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-[#1D181A]">
            {cardBrandLabel(brand)} •••• {digits.slice(-4)}
          </p>
          <p className="text-xs text-[#6C5D62]">
            {Number(form.installments) === 1
              ? 'Pago en una cuota'
              : `${form.installments} cuotas sin interés`}
          </p>
        </div>
      </div>
    );
  }

  if (form.method === 'pse') {
    return (
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE4] text-[#9C763B]">
          <Landmark className="h-5 w-5" />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-[#1D181A]">{form.bank}</p>
          <p className="text-xs text-[#6C5D62]">
            PSE · {form.personType === 'natural' ? 'Persona natural' : 'Persona jurídica'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE4] text-[#9C763B]">
        <Smartphone className="h-5 w-5" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-[#1D181A]">Nequi</p>
        <p className="text-xs text-[#6C5D62]">{formatPhone(form.nequiPhone)}</p>
      </div>
    </div>
  );
}

export default function LocalCheckoutPage() {
  const { cart, subtotalCop, discountCop, appliedCoupon, user, notify, clearCart } = useStore();
  const navigate = useNavigate();

  const initialDepartment =
    user?.department && COLOMBIA_DEPARTMENTS.includes(user.department)
      ? user.department
      : 'Bogotá D.C.';

  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<CustomerForm>({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    documentType: 'CC',
    documentNumber: '',
    department: initialDepartment,
    city: user?.city || 'Bogotá',
    address: user?.address || '',
    notes: '',
  });
  const [paymentForm, setPaymentForm] = useState<PaymentFormState>({
    ...INITIAL_PAYMENT_FORM,
    cardholder: user?.fullName || '',
    nequiPhone: user?.phone ? formatPhone(user.phone) : '',
  });
  const [customerErrors, setCustomerErrors] = useState<Record<string, string>>({});
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
  const [accepted, setAccepted] = useState(false);
  const [acceptError, setAcceptError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progressStep, setProgressStep] = useState(0);

  const netSubtotalCop = Math.max(0, subtotalCop - discountCop);
  const shippingCop = estimateShippingCop(customer.department, netSubtotalCop);
  const totalCop = netSubtotalCop + shippingCop;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-40 pb-24 text-center">
        <h1 className="font-serif-editorial text-4xl font-semibold text-[#1D181A]">
          Tu bolsa está vacía
        </h1>
        <p className="mt-2 text-sm text-[#6C5D62]">Agrega productos antes de iniciar tu pago.</p>
        <Link
          to="/catalogo"
          className="mt-6 inline-block rounded-full bg-[#1D181A] px-8 py-3.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#B56279]"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const handleCustomerChange = (field: keyof CustomerForm, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    setCustomerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePaymentChange = (field: keyof PaymentFormState, value: string) => {
    setPaymentForm((prev) => {
      const next = { ...prev, [field]: value } as PaymentFormState;
      if (field === 'method') {
        if (value === 'pse' && !prev.pseDocument) next.pseDocument = customer.documentNumber;
        if (value === 'nequi' && !prev.nequiPhone) next.nequiPhone = formatPhone(customer.phone);
        if (value === 'tarjeta' && !prev.cardholder) next.cardholder = customer.fullName;
      }
      return next;
    });
    setPaymentErrors((prev) => {
      if (field === 'method') return {};
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueToPayment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateCustomer(customer);
    setCustomerErrors(errors);
    if (Object.keys(errors).length > 0) {
      notify('Revisa los datos marcados para continuar.', 'error');
      scrollToTop();
      return;
    }
    setStep(1);
    scrollToTop();
  };

  const handleContinueToReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validatePaymentForm(paymentForm, totalCop);
    setPaymentErrors(errors);
    if (Object.keys(errors).length > 0) {
      notify('Revisa los datos de pago marcados para continuar.', 'error');
      scrollToTop();
      return;
    }
    setStep(2);
    scrollToTop();
  };

  const createOrderFromCheckout = async (
    paymentStatus: 'aprobado' | 'rechazado' | 'cancelado',
    payment: PaymentTransaction
  ) => {
    const orderStatus: OrderStatus =
      paymentStatus === 'aprobado' ? 'pagado' : paymentStatus === 'cancelado' ? 'cancelado' : 'rechazado';

    const { order } = await localStore.createOrder({
      cart,
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: onlyDigits(customer.phone),
        documentType: customer.documentType,
        documentNumber: customer.documentNumber.trim(),
      },
      shipping: {
        department: customer.department,
        city: customer.city.trim(),
        address: customer.address.trim(),
        notes: customer.notes.trim(),
      },
      coupon: appliedCoupon,
      paymentMethod: payment.label,
      payment,
      status: orderStatus,
    });

    if (paymentStatus === 'aprobado') clearCart();
    navigate(`/pedido/${order.reference}`, { replace: true });
  };

  const handlePay = async () => {
    if (submitting) return;
    if (!accepted) {
      setAcceptError(true);
      notify('Debes autorizar el cargo para continuar.', 'error');
      return;
    }
    setSubmitting(true);
    setProgressStep(0);
    setStep(3);
    scrollToTop();
    try {
      const transaction = await processPayment(paymentForm, totalCop, setProgressStep);
      await createOrderFromCheckout(transaction.status, transaction);
    } catch (error) {
      notify((error as Error).message || 'No pudimos procesar el pago. Intenta nuevamente.', 'error');
      setStep(2);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const transaction = createCanceledPayment(paymentForm, totalCop);
      await createOrderFromCheckout('cancelado', transaction);
    } catch (error) {
      notify((error as Error).message || 'No pudimos cancelar el pago. Intenta nuevamente.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-[#9C763B] uppercase">
              <LockKeyhole className="h-3.5 w-3.5" />
              Checkout seguro
            </span>
            <h1 className="font-serif-editorial mt-2 text-4xl font-semibold text-[#1D181A]">
              Finalizar tu pedido
            </h1>
          </div>
          <p className="flex items-center gap-2 text-xs text-[#6C5D62]">
            <CheckCircle2 className="h-4 w-4 text-[#226B45]" />
            Compra protegida · Datos cifrados
          </p>
        </div>

        <CheckoutStepper current={step === 3 ? 2 : step} />

        {step === 0 && (
          <form
            noValidate
            onSubmit={handleContinueToPayment}
            className="grid gap-8 lg:grid-cols-12"
          >
            <section className="space-y-5 rounded-[26px] border border-[#EBD5C8] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              <div>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#1D181A]">
                  Datos de contacto y envío
                </h2>
                <p className="mt-1 text-sm text-[#6C5D62]">
                  Usaremos estos datos para confirmar tu compra y entregar el pedido.
                </p>
              </div>

              {Object.keys(customerErrors).length > 0 && (
                <div className="flex items-start gap-3 rounded-2xl border border-[#A23535]/30 bg-[#FFF5F5] p-4 text-sm text-[#A23535]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>Revisa los campos marcados para continuar con el pago.</p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2" htmlFor="checkout-full-name">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Nombre completo *
                  </span>
                  <input
                    id="checkout-full-name"
                    autoComplete="name"
                    value={customer.fullName}
                    onChange={(event) => handleCustomerChange('fullName', event.target.value)}
                    aria-invalid={Boolean(customerErrors.fullName)}
                    aria-describedby={customerErrors.fullName ? 'checkout-full-name-error' : undefined}
                    className={fieldClass(Boolean(customerErrors.fullName))}
                  />
                  <FieldError id="checkout-full-name-error" message={customerErrors.fullName} />
                </label>

                <label htmlFor="checkout-email">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Correo electrónico *
                  </span>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    value={customer.email}
                    onChange={(event) => handleCustomerChange('email', event.target.value)}
                    aria-invalid={Boolean(customerErrors.email)}
                    aria-describedby={customerErrors.email ? 'checkout-email-error' : undefined}
                    className={fieldClass(Boolean(customerErrors.email))}
                  />
                  <FieldError id="checkout-email-error" message={customerErrors.email} />
                </label>

                <label htmlFor="checkout-phone">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Celular *
                  </span>
                  <input
                    id="checkout-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="300 000 0000"
                    value={customer.phone}
                    onChange={(event) => handleCustomerChange('phone', event.target.value)}
                    aria-invalid={Boolean(customerErrors.phone)}
                    aria-describedby={customerErrors.phone ? 'checkout-phone-error' : undefined}
                    className={fieldClass(Boolean(customerErrors.phone))}
                  />
                  <FieldError id="checkout-phone-error" message={customerErrors.phone} />
                </label>

                <label htmlFor="checkout-document-type">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Tipo de documento
                  </span>
                  <select
                    id="checkout-document-type"
                    value={customer.documentType}
                    onChange={(event) => handleCustomerChange('documentType', event.target.value)}
                    className={fieldClass()}
                  >
                    <option value="CC">Cédula de Ciudadanía (CC)</option>
                    <option value="CE">Cédula de Extranjería (CE)</option>
                    <option value="NIT">NIT</option>
                    <option value="PP">Pasaporte</option>
                  </select>
                </label>

                <label htmlFor="checkout-document-number">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Número de documento *
                  </span>
                  <input
                    id="checkout-document-number"
                    inputMode="numeric"
                    value={customer.documentNumber}
                    onChange={(event) => handleCustomerChange('documentNumber', event.target.value)}
                    aria-invalid={Boolean(customerErrors.documentNumber)}
                    aria-describedby={
                      customerErrors.documentNumber ? 'checkout-document-number-error' : undefined
                    }
                    className={fieldClass(Boolean(customerErrors.documentNumber))}
                  />
                  <FieldError
                    id="checkout-document-number-error"
                    message={customerErrors.documentNumber}
                  />
                </label>

                <label htmlFor="checkout-department">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Departamento *
                  </span>
                  <select
                    id="checkout-department"
                    value={customer.department}
                    onChange={(event) => handleCustomerChange('department', event.target.value)}
                    aria-invalid={Boolean(customerErrors.department)}
                    aria-describedby={
                      customerErrors.department ? 'checkout-department-error' : undefined
                    }
                    className={fieldClass(Boolean(customerErrors.department))}
                  >
                    {COLOMBIA_DEPARTMENTS.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                  <FieldError id="checkout-department-error" message={customerErrors.department} />
                </label>

                <label htmlFor="checkout-city">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Ciudad *
                  </span>
                  <input
                    id="checkout-city"
                    autoComplete="address-level2"
                    value={customer.city}
                    onChange={(event) => handleCustomerChange('city', event.target.value)}
                    aria-invalid={Boolean(customerErrors.city)}
                    aria-describedby={customerErrors.city ? 'checkout-city-error' : undefined}
                    className={fieldClass(Boolean(customerErrors.city))}
                  />
                  <FieldError id="checkout-city-error" message={customerErrors.city} />
                </label>

                <label className="sm:col-span-2" htmlFor="checkout-address">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Dirección *
                  </span>
                  <input
                    id="checkout-address"
                    autoComplete="street-address"
                    placeholder="Calle, carrera, número y apartamento"
                    value={customer.address}
                    onChange={(event) => handleCustomerChange('address', event.target.value)}
                    aria-invalid={Boolean(customerErrors.address)}
                    aria-describedby={customerErrors.address ? 'checkout-address-error' : undefined}
                    className={fieldClass(Boolean(customerErrors.address))}
                  />
                  <FieldError id="checkout-address-error" message={customerErrors.address} />
                </label>

                <label className="sm:col-span-2" htmlFor="checkout-notes">
                  <span className="block text-xs font-semibold text-[#6C5D62] uppercase">
                    Indicaciones adicionales
                  </span>
                  <input
                    id="checkout-notes"
                    placeholder="Opcional: referencias, horario de entrega, etc."
                    value={customer.notes}
                    onChange={(event) => handleCustomerChange('notes', event.target.value)}
                    className={fieldClass()}
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#EBD5C8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EBD5C8] px-5 py-3 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:border-[#C9A465]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Seguir comprando
                </Link>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D181A] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#B56279]"
                >
                  Continuar al pago
                  <ArrowRight className="h-4 w-4 text-[#E4CBA0]" />
                </button>
              </div>
            </section>

            <div className="lg:col-span-5">
              <OrderSummaryCard
                cart={cart}
                subtotalCop={subtotalCop}
                discountCop={discountCop}
                shippingCop={shippingCop}
                totalCop={totalCop}
                couponCode={appliedCoupon?.code}
              />
            </div>
          </form>
        )}

        {step === 1 && (
          <form
            noValidate
            onSubmit={handleContinueToReview}
            className="grid gap-8 lg:grid-cols-12"
          >
            <section className="rounded-[26px] border border-[#EBD5C8] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              <PaymentMethodForm
                values={paymentForm}
                errors={paymentErrors}
                totalCop={totalCop}
                onChange={handlePaymentChange}
              />

              <div className="mt-7 flex flex-col gap-3 border-t border-[#EBD5C8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    scrollToTop();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EBD5C8] px-5 py-3 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:border-[#C9A465]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Volver a entrega
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1D181A] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#B56279]"
                >
                  Continuar a revisión
                  <ArrowRight className="h-4 w-4 text-[#E4CBA0]" />
                </button>
              </div>
            </section>

            <div className="lg:col-span-5">
              <OrderSummaryCard
                cart={cart}
                subtotalCop={subtotalCop}
                discountCop={discountCop}
                shippingCop={shippingCop}
                totalCop={totalCop}
                couponCode={appliedCoupon?.code}
              />
            </div>
          </form>
        )}

        {step === 2 && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void handlePay();
            }}
            className="mx-auto max-w-5xl"
          >
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <section className="rounded-[26px] border border-[#EBD5C8] bg-white p-6 shadow-xs sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#1D181A]">
                      Revisa y confirma tu pago
                    </h2>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5EDE4] text-[#9C763B]">
                      <LockKeyhole className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#6C5D62]">
                    Verifica la información antes de autorizar la transacción.
                  </p>

                  <div className="mt-5 rounded-2xl border border-[#EBD5C8] bg-[#FCF9F5] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                        Entrega
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setAccepted(false);
                          setAcceptError(false);
                          setStep(0);
                          scrollToTop();
                        }}
                        className="text-xs font-semibold text-[#B56279] underline-offset-4 hover:underline"
                      >
                        Editar
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#1D181A]">
                      {customer.fullName}
                    </p>
                    <p className="text-xs text-[#6C5D62]">
                      {customer.address}, {customer.city}, {customer.department}
                    </p>
                    <p className="text-xs text-[#6C5D62]">
                      {customer.phone} · {customer.email}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-[#EBD5C8] bg-[#FCF9F5] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xs font-semibold tracking-wider text-[#9C763B] uppercase">
                        Método de pago
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setAccepted(false);
                          setAcceptError(false);
                          setStep(1);
                          scrollToTop();
                        }}
                        className="text-xs font-semibold text-[#B56279] underline-offset-4 hover:underline"
                      >
                        Editar
                      </button>
                    </div>
                    <div className="mt-3">
                      <PaymentMethodSummary form={paymentForm} />
                    </div>
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#EBD5C8] p-4">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(event) => {
                        setAccepted(event.target.checked);
                        if (event.target.checked) setAcceptError(false);
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#B56279]"
                    />
                    <span className="text-xs leading-relaxed text-[#5C4E53]">
                      Autorizo el cargo por <strong>{formatCop(totalCop)} COP</strong> a mi método de
                      pago y confirmo que los datos de entrega son correctos.
                    </span>
                  </label>
                  {acceptError && !accepted && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#A23535]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Debes autorizar el cargo para continuar.
                    </p>
                  )}
                </section>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setAccepted(false);
                      setAcceptError(false);
                      setStep(1);
                      scrollToTop();
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EBD5C8] px-5 py-3 text-xs font-semibold tracking-wider text-[#1D181A] uppercase transition hover:border-[#C9A465]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Volver al pago
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D181A] px-7 py-4 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#B56279] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LockKeyhole className="h-4 w-4 text-[#E4CBA0]" />
                    {submitting ? 'Procesando...' : `Pagar ${formatCop(totalCop)}`}
                    {!submitting && <ArrowRight className="h-4 w-4 text-[#E4CBA0]" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCancel()}
                  disabled={submitting}
                  className="mx-auto block text-xs font-semibold text-[#6C5D62] underline underline-offset-4 transition hover:text-[#A23535] disabled:opacity-50"
                >
                  Cancelar pago
                </button>
              </div>

              <div className="lg:col-span-5">
                <OrderSummaryCard
                  cart={cart}
                  subtotalCop={subtotalCop}
                  discountCop={discountCop}
                  shippingCop={shippingCop}
                  totalCop={totalCop}
                  couponCode={appliedCoupon?.code}
                  className="lg:sticky lg:top-28"
                />
              </div>
            </div>
          </form>
        )}

        {step === 3 && (
          <PaymentProcessing
            amountCop={totalCop}
            methodLabel={paymentMethodLabel(paymentForm.method)}
            steps={getProgressSteps(paymentForm.method)}
            progress={progressStep}
          />
        )}
      </div>
    </div>
  );
}
