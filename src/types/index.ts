export type Model3DType =
  | 'nail_polish'
  | 'lipstick'
  | 'serum'
  | 'compact'
  | 'palette'
  | 'cream_jar'
  | 'mascara'
  | 'hair_bottle'
  | 'perfume'
  | 'brush'
  | 'toothpaste';

export type OrderStatus =
  | 'pendiente'
  | 'pagado'
  | 'enviado'
  | 'entregado'
  | 'rechazado'
  | 'cancelado';

export interface ProductVariant {
  id: string;
  name: string;
  hexColor: string;
  sku: string;
  stock: number;
  priceOverrideCop?: number | null;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isFeatured: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandLogo?: string | null;
  categorySlug: string;
  shortDescription: string;
  description: string;
  priceCop: number;
  compareAtPriceCop?: number | null;
  stock: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isNew: boolean;
  isCombo: boolean;
  rating: number;
  reviewsCount: number;
  popularityScore: number;
  model3dType?: Model3DType | null;
  images: string[];
  ingredients?: string;
  howToUse?: string;
  variants: ProductVariant[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  unitPriceCop: number;
  variantId?: string;
  variantName?: string;
  variantHex?: string;
  quantity: number;
  maxStock: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchaseCop: number;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string | null;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantName?: string | null;
  variantHex?: string | null;
  unitPriceCop: number;
  quantity: number;
  totalCop: number;
}

export type PaymentMethodId = 'tarjeta' | 'pse' | 'nequi';

export type PaymentResultStatus = 'aprobado' | 'rechazado' | 'cancelado';

export interface PaymentDetails {
  method: PaymentMethodId;
  label: string;
  cardBrand?: string;
  cardLast4?: string;
  installments?: number;
  bankName?: string;
  accountType?: string;
  nequiPhone?: string;
}

export interface PaymentTransaction extends PaymentDetails {
  transactionId: string;
  authorizationCode?: string;
  status: PaymentResultStatus;
  declineReason?: string;
  amountCop: number;
  processedAt: string;
}

export interface Order {
  id: string;
  reference: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  documentType?: string;
  documentNumber?: string;
  shippingDepartment: string;
  shippingCity: string;
  shippingAddress: string;
  shippingNotes?: string;
  subtotalCop: number;
  discountCop: number;
  shippingCop: number;
  totalCop: number;
  couponCode?: string | null;
  paymentMethod: string;
  payment?: PaymentTransaction | null;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  city?: string;
  department?: string;
  address?: string;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface AdminStats {
  totalRevenueCop: number;
  paidOrdersCount: number;
  totalOrdersCount: number;
  averageOrderCop: number;
  totalProducts: number;
  lowStockProducts: Product[];
  totalCustomers: number;
  revenueByCategory: Array<{ category: string; revenueCop: number; orders: number }>;
  dailySales: Array<{ date: string; revenueCop: number; orders: number }>;
}
