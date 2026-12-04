export function formatCop(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-CO')}`;
}

export function calcDiscountPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const COLOMBIA_DEPARTMENTS = [
  'Bogotá D.C.',
  'Antioquia',
  'Valle del Cauca',
  'Atlántico',
  'Cundinamarca',
  'Santander',
  'Bolívar',
  'Risaralda',
  'Caldas',
  'Quindío',
  'Tolima',
  'Huila',
  'Norte de Santander',
  'Meta',
  'Boyacá',
  'Cauca',
  'Nariño',
  'Córdoba',
  'Magdalena',
  'Cesar',
];

export function estimateShippingCop(department: string, netSubtotalCop: number): number {
  if (netSubtotalCop >= 150000) return 0;
  if (department === 'Bogotá D.C.') return 9900;
  if (['Antioquia', 'Valle del Cauca', 'Atlántico', 'Cundinamarca'].includes(department)) {
    return 12900;
  }
  return 15900;
}
