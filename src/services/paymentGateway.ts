import type {
  PaymentDetails,
  PaymentMethodId,
  PaymentTransaction,
} from '../types';

export interface PaymentFormState {
  method: PaymentMethodId;
  cardNumber: string;
  cardholder: string;
  expiry: string;
  cvv: string;
  installments: string;
  bank: string;
  personType: 'natural' | 'juridica';
  pseDocument: string;
  nequiPhone: string;
}

export const INITIAL_PAYMENT_FORM: PaymentFormState = {
  method: 'tarjeta',
  cardNumber: '',
  cardholder: '',
  expiry: '',
  cvv: '',
  installments: '1',
  bank: '',
  personType: 'natural',
  pseDocument: '',
  nequiPhone: '',
};

export const CARD_INSTALLMENTS = [1, 2, 3, 6, 12];

export const PSE_BANKS = [
  { name: 'Bancolombia', available: true },
  { name: 'Davivienda', available: true },
  { name: 'Banco de Bogotá', available: true },
  { name: 'BBVA Colombia', available: true },
  { name: 'Banco Popular', available: true },
  { name: 'Scotiabank Colpatria', available: true },
  { name: 'Banco Caja Social', available: false },
  { name: 'Banco Agrario', available: true },
] as const;

export type CardBrand = 'visa' | 'mastercard' | 'amex';

const BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
};

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardBrand(value: string): CardBrand | null {
  const digits = onlyDigits(value);
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  return null;
}

export function cardBrandLabel(brand: CardBrand | null): string {
  return brand ? BRAND_LABELS[brand] : 'Tarjeta';
}

export function cardLengthForBrand(brand: CardBrand): number[] {
  if (brand === 'amex') return [15];
  if (brand === 'visa') return [13, 16, 19];
  return [16];
}

export function formatCardNumber(value: string): string {
  const digits = onlyDigits(value).slice(0, 19);
  const brand = detectCardBrand(digits);
  if (brand === 'amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(' ');
  }
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function luhnValid(value: string): boolean {
  const digits = onlyDigits(value);
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return digits.length > 0 && sum % 10 === 0;
}

function expiryIsValid(value: string): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export function validatePaymentForm(
  form: PaymentFormState,
  totalCop: number
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (form.method === 'tarjeta') {
    const digits = onlyDigits(form.cardNumber);
    const brand = detectCardBrand(digits);

    if (!digits) {
      errors.cardNumber = 'Ingresa el número de la tarjeta.';
    } else if (!brand) {
      errors.cardNumber = 'Solo aceptamos tarjetas Visa, Mastercard y American Express.';
    } else if (!cardLengthForBrand(brand).includes(digits.length)) {
      errors.cardNumber =
        brand === 'amex'
          ? 'El número de American Express debe tener 15 dígitos.'
          : 'El número de la tarjeta está incompleto.';
    } else if (!luhnValid(digits)) {
      errors.cardNumber = 'El número de la tarjeta no es válido. Revísalo e intenta de nuevo.';
    }

    if (!form.cardholder.trim()) {
      errors.cardholder = 'Ingresa el nombre del titular.';
    } else if (form.cardholder.trim().length < 3) {
      errors.cardholder = 'Escribe el nombre como aparece en la tarjeta.';
    } else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(form.cardholder.trim())) {
      errors.cardholder = 'El nombre solo puede contener letras y espacios.';
    }

    if (!form.expiry) {
      errors.expiry = 'Ingresa la fecha de vencimiento.';
    } else if (!expiryIsValid(form.expiry)) {
      errors.expiry = 'Usa el formato MM/AA con una fecha vigente.';
    }

    const cvvLength = detectCardBrand(digits) === 'amex' ? 4 : 3;
    if (!form.cvv) {
      errors.cvv = 'Ingresa el código de seguridad.';
    } else if (!new RegExp(`^\\d{${cvvLength}}$`).test(form.cvv)) {
      errors.cvv = `El código de seguridad debe tener ${cvvLength} dígitos.`;
    }

    const installments = Number(form.installments);
    if (!Number.isInteger(installments) || installments < 1 || installments > 12) {
      errors.installments = 'Selecciona un número de cuotas válido.';
    } else if (totalCop <= 0) {
      errors.installments = 'El total de la compra no es válido.';
    }
  }

  if (form.method === 'pse') {
    if (!form.bank) {
      errors.bank = 'Selecciona la entidad bancaria.';
    }
    if (!form.personType) {
      errors.personType = 'Selecciona el tipo de persona.';
    }
    const document = onlyDigits(form.pseDocument);
    if (!document) {
      errors.pseDocument = 'Ingresa el documento del titular.';
    } else if (document.length < 6 || document.length > 10) {
      errors.pseDocument = 'El documento debe tener entre 6 y 10 dígitos.';
    }
  }

  if (form.method === 'nequi') {
    const phone = onlyDigits(form.nequiPhone);
    if (!phone) {
      errors.nequiPhone = 'Ingresa el celular asociado a Nequi.';
    } else if (phone.length !== 10 || !phone.startsWith('3')) {
      errors.nequiPhone = 'Ingresa un celular colombiano válido de 10 dígitos.';
    }
  }

  return errors;
}

export function buildPaymentDetails(form: PaymentFormState): PaymentDetails {
  if (form.method === 'tarjeta') {
    const digits = onlyDigits(form.cardNumber);
    const brand = detectCardBrand(digits);
    return {
      method: 'tarjeta',
      label: `${cardBrandLabel(brand)} •••• ${digits.slice(-4)}`,
      cardBrand: cardBrandLabel(brand),
      cardLast4: digits.slice(-4),
      installments: Number(form.installments) || 1,
    };
  }

  if (form.method === 'pse') {
    return {
      method: 'pse',
      label: `PSE · ${form.bank}`,
      bankName: form.bank,
      accountType: form.personType === 'natural' ? 'Persona natural' : 'Persona jurídica',
    };
  }

  return {
    method: 'nequi',
    label: `Nequi · ${formatPhone(form.nequiPhone)}`,
    nequiPhone: formatPhone(form.nequiPhone),
  };
}

export function paymentMethodLabel(method: PaymentMethodId): string {
  if (method === 'tarjeta') return 'Tarjeta de crédito o débito';
  if (method === 'pse') return 'PSE · Transferencia bancaria';
  return 'Nequi';
}

export function getProgressSteps(method: PaymentMethodId): string[] {
  if (method === 'tarjeta') {
    return [
      'Validando los datos de la tarjeta',
      'Conectando con el banco emisor',
      'Verificando la autorización',
      'Confirmando la transacción',
    ];
  }
  if (method === 'pse') {
    return [
      'Validando tus datos',
      'Conectando con PSE',
      'Verificando con tu entidad bancaria',
      'Confirmando la transacción',
    ];
  }
  return [
    'Validando tu cuenta Nequi',
    'Enviando la solicitud de pago',
    'Verificando la autorización',
    'Confirmando la transacción',
  ];
}

function getDeclineReason(form: PaymentFormState): string | null {
  if (form.method === 'tarjeta') {
    const last4 = onlyDigits(form.cardNumber).slice(-4);
    if (last4 === '0002') {
      return 'El banco emisor rechazó el pago por fondos insuficientes.';
    }
    if (last4 === '0003') {
      return 'El banco emisor rechazó el pago. Comunícate con tu entidad para más información.';
    }
  }

  if (form.method === 'pse') {
    const bank = PSE_BANKS.find((item) => item.name === form.bank);
    if (bank && !bank.available) {
      return `La entidad ${bank.name} no está disponible en este momento. Intenta con otro banco.`;
    }
  }

  if (form.method === 'nequi' && onlyDigits(form.nequiPhone).endsWith('0000')) {
    return 'No pudimos verificar tu cuenta Nequi. Revisa el número e intenta nuevamente.';
  }

  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function newTransactionId(): string {
  return `TXN-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export async function processPayment(
  form: PaymentFormState,
  amountCop: number,
  onProgress?: (index: number) => void
): Promise<PaymentTransaction> {
  const steps = getProgressSteps(form.method);
  const durations = [500, 700, 700, 550];

  for (let index = 0; index < steps.length; index += 1) {
    onProgress?.(index);
    await delay(durations[index] ?? 600);
  }

  const details = buildPaymentDetails(form);
  const declineReason = getDeclineReason(form);
  const approved = !declineReason;

  return {
    ...details,
    transactionId: newTransactionId(),
    authorizationCode: approved
      ? String(Math.floor(100000 + Math.random() * 900000))
      : undefined,
    status: approved ? 'aprobado' : 'rechazado',
    declineReason: declineReason ?? undefined,
    amountCop,
    processedAt: new Date().toISOString(),
  };
}

export function createCanceledPayment(
  form: PaymentFormState,
  amountCop: number
): PaymentTransaction {
  return {
    ...buildPaymentDetails(form),
    transactionId: newTransactionId(),
    status: 'cancelado',
    declineReason: 'Cancelaste el pago antes de completar la transacción.',
    amountCop,
    processedAt: new Date().toISOString(),
  };
}
