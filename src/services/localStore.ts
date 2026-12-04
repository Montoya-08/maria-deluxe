import type {
  AdminStats,
  CartItem,
  Category,
  Coupon,
  Order,
  OrderStatus,
  PaymentTransaction,
  Product,
  ProductReview,
  UserProfile,
} from '../types';
import {
  ANYELUZ_BRAND_LOGO_URL,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from '../data/seed';
import type { SeedProduct } from '../data/seed';
import { estimateShippingCop } from '../utils/format';

type StoredUser = UserProfile & { password: string };
type CustomerSummary = UserProfile & { ordersCount: number; totalSpentCop: number };

const STORAGE_KEYS = {
  categories: 'md_local_categories_v5',
  products: 'md_local_products_v9',
  coupons: 'md_local_coupons_v1',
  reviews: 'md_local_reviews_v1',
  orders: 'md_local_orders_v1',
  users: 'md_local_users_v1',
  session: 'md_local_session_v1',
  newsletter: 'md_local_newsletter_v1',
};

function readList<T>(key: string, initial: readonly T[]): T[] {
  const saved = localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T[]) : JSON.parse(JSON.stringify(initial));
}

function writeList<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getUsers(): StoredUser[] {
  return readList(STORAGE_KEYS.users, [
    {
      id: 'usr-admin-local',
      email: 'admin@mariadeluxe.com',
      fullName: 'María Deluxe Atelier (Admin)',
      password: 'MariaDeluxeAdmin2026!',
      phone: '3001234567',
      city: 'Medellín',
      department: 'Antioquia',
      address: 'Cra 43A #1-50, El Poblado',
      role: 'admin' as const,
      createdAt: '2026-10-01T08:00:00Z',
    },
    {
      id: 'usr-customer-local',
      email: 'camila@ejemplo.com',
      fullName: 'Camila Restrepo',
      password: 'Cliente2026!',
      phone: '3105551234',
      city: 'Medellín',
      department: 'Antioquia',
      address: 'Calle 10 #35-20',
      role: 'customer' as const,
      createdAt: '2026-10-15T12:00:00Z',
    },
  ]);
}

function getSessionUser(): StoredUser | null {
  const sessionId = localStorage.getItem(STORAGE_KEYS.session);
  return sessionId ? getUsers().find((user) => user.id === sessionId) || null : null;
}

function getProducts(): Product[] {
  let migratedLegacyBrand = false;
  const products = readList<SeedProduct>(STORAGE_KEYS.products, SEED_PRODUCTS).map((product) => {
    if (
      product.id === 'prod-tonico-anticaida-y-anticaspa-74' &&
      product.brand === 'María Deluxe'
    ) {
      migratedLegacyBrand = true;
      return { ...product, brand: 'Anyeluz', brandLogo: ANYELUZ_BRAND_LOGO_URL };
    }

    return product;
  });

  if (migratedLegacyBrand) writeList(STORAGE_KEYS.products, products);

  return products.map((product) => ({
    ...product,
    variants: product.variants ?? [],
  }));
}

function getCategories(): Category[] {
  return readList<Category>(STORAGE_KEYS.categories, SEED_CATEGORIES);
}

function getOrders(): Order[] {
  return readList<Order>(STORAGE_KEYS.orders, []);
}

function getCoupons(): Coupon[] {
  return readList<Coupon>(STORAGE_KEYS.coupons, SEED_COUPONS);
}

function calculateDiscount(coupon: Coupon | null, subtotalCop: number): number {
  if (!coupon || !coupon.isActive || subtotalCop < coupon.minPurchaseCop) return 0;
  return coupon.discountType === 'percentage'
    ? Math.round((subtotalCop * coupon.discountValue) / 100)
    : Math.min(subtotalCop, coupon.discountValue);
}

export const localStore = {
  async getCategories(): Promise<{ categories: Category[] }> {
    return { categories: getCategories().sort((a, b) => a.displayOrder - b.displayOrder) };
  },

  async getProducts(params?: Record<string, string>): Promise<{ products: Product[] }> {
    let products = getProducts();
    const category = params?.category;
    const search = params?.q?.trim().toLocaleLowerCase();
    if (category) products = products.filter((product) => product.categorySlug === category);
    if (search) {
      products = products.filter((product) =>
        `${product.name} ${product.brand} ${product.shortDescription}`
          .toLocaleLowerCase()
          .includes(search)
      );
    }
    return { products };
  },

  async getProductBySlug(
    slug: string
  ): Promise<{ product: Product; reviews: ProductReview[]; related: Product[] }> {
    const products = getProducts();
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error('Producto no encontrado.');
    const reviews = readList<ProductReview>(STORAGE_KEYS.reviews, SEED_REVIEWS).filter(
      (review) => review.productId === product.id
    );
    const related = products
      .filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id)
      .slice(0, 4);
    return { product, reviews, related };
  },

  async createReview(
    productId: string,
    body: { authorName: string; rating: number; comment: string }
  ): Promise<{ review: ProductReview }> {
    const reviews = readList<ProductReview>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const review: ProductReview = {
      id: newId('review'),
      productId,
      authorName: body.authorName,
      rating: body.rating,
      comment: body.comment,
      verifiedPurchase: false,
      createdAt: new Date().toISOString(),
    };
    writeList(STORAGE_KEYS.reviews, [review, ...reviews]);
    return { review };
  },

  async validateCoupon(
    code: string,
    subtotalCop: number
  ): Promise<{ coupon: Coupon; discountCop: number }> {
    const normalizedCode = code.trim().toUpperCase();
    const coupon = getCoupons().find(
      (item) =>
        item.code.toUpperCase() === normalizedCode &&
        item.isActive &&
        (!item.expiresAt || new Date(item.expiresAt).getTime() >= Date.now()) &&
        (item.maxUses == null || item.usedCount < item.maxUses)
    );
    if (!coupon) throw new Error('El cupón no existe o ya no está disponible.');
    if (subtotalCop < coupon.minPurchaseCop) {
      throw new Error(`Compra mínima para este cupón: $${coupon.minPurchaseCop.toLocaleString('es-CO')}.`);
    }
    return { coupon, discountCop: calculateDiscount(coupon, subtotalCop) };
  },

  async subscribeNewsletter(email: string): Promise<{ message: string }> {
    const subscribers = readList<string>(STORAGE_KEYS.newsletter, []);
    const normalizedEmail = email.trim().toLowerCase();
    if (!subscribers.includes(normalizedEmail)) {
      writeList(STORAGE_KEYS.newsletter, [...subscribers, normalizedEmail]);
    }
    return { message: '¡Gracias por suscribirte a María Deluxe!' };
  },

  async login(email: string, password: string): Promise<{ user: UserProfile }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = getUsers().find(
      (candidate) =>
        candidate.email.toLowerCase() === normalizedEmail && candidate.password === password
    );
    if (!user) throw new Error('Correo o contraseña incorrectos.');
    localStorage.setItem(STORAGE_KEYS.session, user.id);
    const { password: _password, ...profile } = user;
    return { user: profile };
  },

  async register(body: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }): Promise<{ user: UserProfile }> {
    const users = getUsers();
    const email = body.email.trim().toLowerCase();
    if (users.some((user) => user.email.toLowerCase() === email)) {
      throw new Error('Ya existe una cuenta con este correo.');
    }
    const user: StoredUser = {
      id: newId('user'),
      email,
      fullName: body.fullName.trim(),
      phone: body.phone?.trim(),
      password: body.password,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    writeList(STORAGE_KEYS.users, [...users, user]);
    localStorage.setItem(STORAGE_KEYS.session, user.id);
    const { password: _password, ...profile } = user;
    return { user: profile };
  },

  async getMe(): Promise<{ user: UserProfile | null }> {
    const user = getSessionUser();
    if (!user) return { user: null };
    const { password: _password, ...profile } = user;
    return { user: profile };
  },

  async updateMe(body: Partial<UserProfile>): Promise<{ user: UserProfile }> {
    const sessionUser = getSessionUser();
    if (!sessionUser) throw new Error('Inicia sesión para actualizar tu perfil.');
    const users = getUsers().map((user) =>
      user.id === sessionUser.id ? { ...user, ...body, id: user.id, role: user.role } : user
    );
    writeList(STORAGE_KEYS.users, users);
    const updatedUser = users.find((user) => user.id === sessionUser.id);
    if (!updatedUser) throw new Error('No fue posible actualizar el perfil.');
    const { password: _password, ...profile } = updatedUser;
    return { user: profile };
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.session);
  },

  async getMyOrders(): Promise<{ orders: Order[] }> {
    const user = getSessionUser();
    if (!user) return { orders: [] };
    return {
      orders: getOrders().filter(
        (order) => order.userId === user.id || order.customerEmail.toLowerCase() === user.email.toLowerCase()
      ),
    };
  },

  async getOrderStatus(reference: string): Promise<{ order: Order }> {
    const order = getOrders().find((item) => item.reference === reference);
    if (!order) throw new Error('No se encontró el pedido.');
    return { order };
  },

  async createOrder(input: {
    cart: CartItem[];
    customer: {
      fullName: string;
      email: string;
      phone: string;
      documentType: string;
      documentNumber: string;
    };
    shipping: { department: string; city: string; address: string; notes: string };
    coupon: Coupon | null;
    paymentMethod: string;
    payment?: PaymentTransaction | null;
    status?: OrderStatus;
  }): Promise<{ order: Order }> {
    const user = getSessionUser();
    const subtotalCop = input.cart.reduce((sum, item) => sum + item.unitPriceCop * item.quantity, 0);
    const discountCop = calculateDiscount(input.coupon, subtotalCop);
    const netSubtotalCop = Math.max(0, subtotalCop - discountCop);
    const order: Order = {
      id: newId('order'),
      reference: `MD-${Date.now().toString(36).toUpperCase()}`,
      userId: user?.id || null,
      customerName: input.customer.fullName,
      customerEmail: input.customer.email,
      customerPhone: input.customer.phone,
      documentType: input.customer.documentType,
      documentNumber: input.customer.documentNumber,
      shippingDepartment: input.shipping.department,
      shippingCity: input.shipping.city,
      shippingAddress: input.shipping.address,
      shippingNotes: input.shipping.notes,
      subtotalCop,
      discountCop,
      shippingCop: estimateShippingCop(input.shipping.department, netSubtotalCop),
      totalCop: netSubtotalCop + estimateShippingCop(input.shipping.department, netSubtotalCop),
      couponCode: input.coupon?.code || null,
      paymentMethod: input.paymentMethod,
      payment: input.payment ?? null,
      status: input.status ?? 'pendiente',
      items: input.cart.map((item) => ({
        productId: item.productId,
        productName: item.name,
        variantName: item.variantName || null,
        variantHex: item.variantHex || null,
        unitPriceCop: item.unitPriceCop,
        quantity: item.quantity,
        totalCop: item.unitPriceCop * item.quantity,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeList(STORAGE_KEYS.orders, [order, ...getOrders()]);
    return { order };
  },

  async getAdminStats(): Promise<{ stats: AdminStats }> {
    const products = getProducts();
    const orders = getOrders();
    const categories = getCategories();
    const paidOrders = orders.filter((order) =>
      ['pagado', 'enviado', 'entregado'].includes(order.status)
    );
    const revenueByCategory = categories.map((category) => {
      const categoryProductIds = new Set(
        products.filter((product) => product.categorySlug === category.slug).map((product) => product.id)
      );
      const categoryOrders = paidOrders.filter((order) =>
        order.items.some((item) => categoryProductIds.has(item.productId))
      );
      return {
        category: category.name,
        revenueCop: categoryOrders.reduce(
          (sum, order) =>
            sum +
            order.items
              .filter((item) => categoryProductIds.has(item.productId))
              .reduce((itemSum, item) => itemSum + item.totalCop, 0),
          0
        ),
        orders: categoryOrders.length,
      };
    });
    const dailySales = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = date.toISOString().slice(0, 10);
      const dayOrders = paidOrders.filter((order) => order.createdAt.slice(0, 10) === key);
      return {
        date: key,
        revenueCop: dayOrders.reduce((sum, order) => sum + order.totalCop, 0),
        orders: dayOrders.length,
      };
    });
    const customers = getUsers().filter((user) => user.role === 'customer');
    const totalRevenueCop = paidOrders.reduce((sum, order) => sum + order.totalCop, 0);
    return {
      stats: {
        totalRevenueCop,
        paidOrdersCount: paidOrders.length,
        totalOrdersCount: orders.length,
        averageOrderCop: paidOrders.length ? Math.round(totalRevenueCop / paidOrders.length) : 0,
        totalProducts: products.length,
        lowStockProducts: products.filter((product) => product.stock < 10),
        totalCustomers: customers.length,
        revenueByCategory,
        dailySales,
      },
    };
  },

  async uploadImage(file: File): Promise<{ url: string }> {
    if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen.');
    if (file.size > 2 * 1024 * 1024) throw new Error('La imagen debe pesar menos de 2 MB.');
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('No fue posible leer la imagen.'));
      reader.onerror = () => reject(new Error('No fue posible leer la imagen.'));
      reader.readAsDataURL(file);
    });
    return { url };
  },

  async saveProduct(input: Partial<Product>): Promise<{ product: Product }> {
    if (!input.name) throw new Error('El producto necesita un nombre.');
    const products = getProducts();
    const current = input.id ? products.find((product) => product.id === input.id) : undefined;
    const product: Product = {
      id: current?.id || input.id || newId('product'),
      slug: input.slug || current?.slug || slugify(input.name),
      name: input.name,
      brand: input.brand || current?.brand || 'María Deluxe',
      brandLogo: input.brandLogo ?? current?.brandLogo ?? null,
      categorySlug: input.categorySlug || current?.categorySlug || 'unas',
      shortDescription: input.shortDescription || current?.shortDescription || '',
      description: input.description || current?.description || '',
      priceCop: input.priceCop ?? current?.priceCop ?? 0,
      compareAtPriceCop: input.compareAtPriceCop ?? current?.compareAtPriceCop ?? null,
      stock: input.stock ?? current?.stock ?? 0,
      isFeatured: input.isFeatured ?? current?.isFeatured ?? false,
      isBestseller: input.isBestseller ?? current?.isBestseller ?? false,
      isNew: input.isNew ?? current?.isNew ?? false,
      isCombo: input.isCombo ?? current?.isCombo ?? false,
      rating: input.rating ?? current?.rating ?? 5,
      reviewsCount: input.reviewsCount ?? current?.reviewsCount ?? 0,
      popularityScore: input.popularityScore ?? current?.popularityScore ?? 0,
      model3dType: input.model3dType ?? current?.model3dType ?? null,
      images: input.images ?? current?.images ?? ['/assets/md-logo.png'],
      ingredients: input.ingredients ?? current?.ingredients,
      howToUse: input.howToUse ?? current?.howToUse,
      variants: input.variants ?? current?.variants ?? [],
      createdAt: current?.createdAt || input.createdAt || new Date().toISOString(),
    };
    writeList(
      STORAGE_KEYS.products,
      current ? products.map((item) => (item.id === product.id ? product : item)) : [product, ...products]
    );
    return { product };
  },

  async deleteProduct(id: string): Promise<{ deleted: boolean }> {
    writeList(STORAGE_KEYS.products, getProducts().filter((product) => product.id !== id));
    return { deleted: true };
  },

  async saveCategory(input: Partial<Category>): Promise<{ category: Category }> {
    if (!input.name) throw new Error('La categoría necesita un nombre.');
    const categories = getCategories();
    const current = input.id ? categories.find((category) => category.id === input.id) : undefined;
    const category: Category = {
      id: current?.id || input.id || newId('category'),
      slug: input.slug || current?.slug || slugify(input.name),
      name: input.name,
      subtitle: input.subtitle || current?.subtitle || '',
      description: input.description || current?.description || '',
      imageUrl: input.imageUrl || current?.imageUrl || '/assets/md-logo.png',
      displayOrder: input.displayOrder ?? current?.displayOrder ?? categories.length + 1,
      isFeatured: input.isFeatured ?? current?.isFeatured ?? false,
    };
    writeList(
      STORAGE_KEYS.categories,
      current
        ? categories.map((item) => (item.id === category.id ? category : item))
        : [...categories, category]
    );
    return { category };
  },

  async deleteCategory(id: string): Promise<{ deleted: boolean }> {
    writeList(STORAGE_KEYS.categories, getCategories().filter((category) => category.id !== id));
    return { deleted: true };
  },

  async getAdminOrders(): Promise<{ orders: Order[] }> {
    return { orders: getOrders() };
  },

  async updateOrderStatus(
    reference: string,
    status: OrderStatus
  ): Promise<{ order: Order }> {
    const orders = getOrders();
    const order = orders.find((item) => item.reference === reference);
    if (!order) throw new Error('No se encontró el pedido.');
    const updated = { ...order, status, updatedAt: new Date().toISOString() };
    writeList(
      STORAGE_KEYS.orders,
      orders.map((item) => (item.reference === reference ? updated : item))
    );
    return { order: updated };
  },

  async getAdminCoupons(): Promise<{ coupons: Coupon[] }> {
    return { coupons: getCoupons() };
  },

  async saveCoupon(input: Partial<Coupon>): Promise<{ coupon: Coupon }> {
    if (!input.code) throw new Error('El cupón necesita un código.');
    const coupons = getCoupons();
    const current = input.id ? coupons.find((coupon) => coupon.id === input.id) : undefined;
    const coupon: Coupon = {
      id: current?.id || input.id || newId('coupon'),
      code: input.code.trim().toUpperCase(),
      description: input.description || current?.description || '',
      discountType: input.discountType || current?.discountType || 'percentage',
      discountValue: input.discountValue ?? current?.discountValue ?? 10,
      minPurchaseCop: input.minPurchaseCop ?? current?.minPurchaseCop ?? 0,
      maxUses: input.maxUses ?? current?.maxUses ?? null,
      usedCount: input.usedCount ?? current?.usedCount ?? 0,
      isActive: input.isActive ?? current?.isActive ?? true,
      expiresAt: input.expiresAt ?? current?.expiresAt ?? null,
    };
    writeList(
      STORAGE_KEYS.coupons,
      current
        ? coupons.map((item) => (item.id === coupon.id ? coupon : item))
        : [coupon, ...coupons]
    );
    return { coupon };
  },

  async deleteCoupon(id: string): Promise<{ deleted: boolean }> {
    writeList(STORAGE_KEYS.coupons, getCoupons().filter((coupon) => coupon.id !== id));
    return { deleted: true };
  },

  async getAdminCustomers(): Promise<{ customers: CustomerSummary[] }> {
    const orders = getOrders();
    const customers = getUsers()
      .filter((user) => user.role === 'customer')
      .map(({ password: _password, ...user }) => {
        const customerOrders = orders.filter(
          (order) => order.userId === user.id || order.customerEmail.toLowerCase() === user.email.toLowerCase()
        );
        return {
          ...user,
          ordersCount: customerOrders.length,
          totalSpentCop: customerOrders.reduce((sum, order) => sum + order.totalCop, 0),
        };
      });
    return { customers };
  },
};
