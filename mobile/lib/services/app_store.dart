import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart' hide Category;
import 'package:flutter/services.dart' show rootBundle;
import 'package:shared_preferences/shared_preferences.dart';

import '../core/formatters.dart';
import '../models/catalog.dart';
import '../models/commerce.dart';

class CartEntry {
  final Product product;
  final ProductVariant? variant;
  final int quantity;

  const CartEntry(
      {required this.product, required this.variant, required this.quantity});

  int get unitPriceCop => product.priceFor(variant);
  int get totalCop => unitPriceCop * quantity;
  int get maxStock => product.stockFor(variant);
}

class AdminStats {
  final int totalRevenueCop;
  final int paidOrdersCount;
  final int totalOrdersCount;
  final int averageOrderCop;
  final int totalProducts;
  final int totalCustomers;
  final List<Product> lowStockProducts;
  final List<MapEntry<String, int>> revenueByCategory;

  const AdminStats({
    required this.totalRevenueCop,
    required this.paidOrdersCount,
    required this.totalOrdersCount,
    required this.averageOrderCop,
    required this.totalProducts,
    required this.totalCustomers,
    required this.lowStockProducts,
    required this.revenueByCategory,
  });
}

class CustomerSummary {
  final AppUser user;
  final int ordersCount;
  final int totalSpentCop;

  const CustomerSummary({
    required this.user,
    required this.ordersCount,
    required this.totalSpentCop,
  });
}

class AppStore extends ChangeNotifier {
  static const _storageKey = 'md_mobile_state_v1';

  late SharedPreferences _prefs;

  List<Category> categories = [];
  List<Product> products = [];
  List<Coupon> coupons = [];
  List<ProductReview> reviews = [];
  List<CartLine> cart = [];
  Set<String> favoriteIds = {};
  List<Order> orders = [];
  List<AppUser> users = [];
  List<String> newsletterSubscribers = [];
  String? sessionId;
  String? appliedCouponId;

  AppStore._();

  static Future<AppStore> bootstrap() async {
    final store = AppStore._();
    final rawCatalog = await rootBundle.loadString('assets/data/catalog.json');
    final catalog = jsonDecode(rawCatalog) as Map<String, dynamic>;
    store.categories = (catalog['categories'] as List)
        .map((item) => Category.fromMap(Map<String, dynamic>.from(item as Map)))
        .toList()
      ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));
    store.products = (catalog['products'] as List)
        .map((item) => Product.fromMap(Map<String, dynamic>.from(item as Map)))
        .toList();
    store.coupons = (catalog['coupons'] as List)
        .map((item) => Coupon.fromMap(Map<String, dynamic>.from(item as Map)))
        .toList();
    store.reviews = (catalog['reviews'] as List)
        .map((item) =>
            ProductReview.fromMap(Map<String, dynamic>.from(item as Map)))
        .toList();
    store.users = _seedUsers();

    store._prefs = await SharedPreferences.getInstance();
    final stored = store._prefs.getString(_storageKey);
    if (stored != null && stored.isNotEmpty) {
      store._restore(jsonDecode(stored) as Map<String, dynamic>);
    }

    return store;
  }

  static List<AppUser> _seedUsers() => const [
        AppUser(
          id: 'usr-admin-local',
          email: 'admin@mariadeluxe.com',
          fullName: 'María Deluxe Atelier (Admin)',
          password: 'MariaDeluxeAdmin2026!',
          phone: '3001234567',
          city: 'Medellín',
          department: 'Antioquia',
          address: 'Cra 43A #1-50, El Poblado',
          role: 'admin',
          createdAt: '2026-10-01T08:00:00Z',
        ),
        AppUser(
          id: 'usr-customer-local',
          email: 'camila@ejemplo.com',
          fullName: 'Camila Restrepo',
          password: 'Cliente2026!',
          phone: '3105551234',
          city: 'Medellín',
          department: 'Antioquia',
          address: 'Calle 10 #35-20',
          role: 'customer',
          createdAt: '2026-10-15T12:00:00Z',
        ),
      ];

  void _restore(Map<String, dynamic> state) {
    if (state['products'] is List) {
      products = (state['products'] as List)
          .map(
              (item) => Product.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['categories'] is List) {
      categories = (state['categories'] as List)
          .map((item) =>
              Category.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList()
        ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));
    }
    if (state['coupons'] is List) {
      coupons = (state['coupons'] as List)
          .map((item) => Coupon.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['users'] is List) {
      users = (state['users'] as List)
          .map(
              (item) => AppUser.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['orders'] is List) {
      orders = (state['orders'] as List)
          .map((item) => Order.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['cart'] is List) {
      cart = (state['cart'] as List)
          .map((item) =>
              CartLine.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['favorites'] is List) {
      favoriteIds =
          (state['favorites'] as List).map((item) => item.toString()).toSet();
    }
    if (state['reviews'] is List) {
      reviews = (state['reviews'] as List)
          .map((item) =>
              ProductReview.fromMap(Map<String, dynamic>.from(item as Map)))
          .toList();
    }
    if (state['newsletter'] is List) {
      newsletterSubscribers =
          (state['newsletter'] as List).map((item) => item.toString()).toList();
    }
    sessionId = state['sessionId']?.toString();
    appliedCouponId = state['appliedCouponId']?.toString();
  }

  Future<void> _persist() async {
    final payload = {
      'products': products.map((product) => product.toMap()).toList(),
      'categories': categories.map((category) => category.toMap()).toList(),
      'coupons': coupons.map((coupon) => coupon.toMap()).toList(),
      'users': users.map((user) => user.toMap()).toList(),
      'orders': orders.map((order) => order.toMap()).toList(),
      'cart': cart.map((line) => line.toMap()).toList(),
      'reviews': reviews.map((review) => review.toMap()).toList(),
      'favorites': favoriteIds.toList(),
      'newsletter': newsletterSubscribers,
      'sessionId': sessionId,
      'appliedCouponId': appliedCouponId,
    };
    await _prefs.setString(_storageKey, jsonEncode(payload));
  }

  void _commit() {
    notifyListeners();
    unawaited(_persist());
  }

  AppUser? get user {
    final id = sessionId;
    if (id == null) return null;
    for (final user in users) {
      if (user.id == id) return user;
    }
    return null;
  }

  bool get isAdmin => user?.isAdmin ?? false;

  Coupon? get appliedCoupon {
    final id = appliedCouponId;
    if (id == null) return null;
    for (final coupon in coupons) {
      if (coupon.id == id) return coupon;
    }
    return null;
  }

  List<CartEntry> get cartEntries {
    final entries = <CartEntry>[];
    for (final line in cart) {
      final productIndex =
          products.indexWhere((product) => product.id == line.productId);
      if (productIndex < 0) continue;
      final product = products[productIndex];
      ProductVariant? variant;
      if (line.variantId != null) {
        for (final candidate in product.variants) {
          if (candidate.id == line.variantId) {
            variant = candidate;
            break;
          }
        }
      }
      entries.add(CartEntry(
          product: product, variant: variant, quantity: line.quantity));
    }
    return entries;
  }

  int get cartCount => cart.fold(0, (total, line) => total + line.quantity);

  int get subtotalCop =>
      cartEntries.fold(0, (total, entry) => total + entry.totalCop);

  int get discountCop {
    final coupon = appliedCoupon;
    if (coupon == null || subtotalCop < coupon.minPurchaseCop) return 0;
    return coupon.discountFor(subtotalCop);
  }

  int get netSubtotalCop =>
      (subtotalCop - discountCop).clamp(0, 1 << 31).toInt();

  int shippingCopFor(String department) =>
      estimateShippingCop(department, netSubtotalCop);

  int totalCopFor(String department) =>
      netSubtotalCop + shippingCopFor(department);

  String biggestBrandOrCategory(Product product) {
    for (final category in categories) {
      if (category.slug == product.categorySlug) return category.name;
    }
    return product.brand;
  }

  String? addToCart(Product product,
      {ProductVariant? variant, int quantity = 1}) {
    final selected = variant ??
        (product.variants.isNotEmpty ? product.variants.first : null);
    final stock = product.stockFor(selected);
    if (stock <= 0) return 'Este producto se encuentra temporalmente agotado.';

    final index = cart.indexWhere(
      (line) => line.productId == product.id && line.variantId == selected?.id,
    );

    if (index >= 0) {
      final nextQuantity =
          (cart[index].quantity + quantity).clamp(1, stock).toInt();
      final updated = [...cart];
      updated[index] = CartLine(
        productId: product.id,
        variantId: selected?.id,
        quantity: nextQuantity,
      );
      cart = updated;
    } else {
      cart = [
        ...cart,
        CartLine(
          productId: product.id,
          variantId: selected?.id,
          quantity: quantity.clamp(1, stock).toInt(),
        ),
      ];
    }
    _commit();
    return null;
  }

  void updateCartQuantity(int index, int quantity) {
    if (index < 0 || index >= cart.length) return;
    final entry = cartEntries[index];
    final next = quantity.clamp(1, entry.maxStock).toInt();
    final updated = [...cart];
    updated[index] = CartLine(
      productId: cart[index].productId,
      variantId: cart[index].variantId,
      quantity: next,
    );
    cart = updated;
    _commit();
  }

  void removeCartAt(int index) {
    if (index < 0 || index >= cart.length) return;
    final updated = [...cart]..removeAt(index);
    cart = updated;
    _commit();
  }

  void clearCart() {
    cart = [];
    appliedCouponId = null;
    _commit();
  }

  String? applyCoupon(String rawCode) {
    final code = rawCode.trim().toUpperCase();
    if (code.isEmpty) return 'Ingresa un código de descuento.';

    Coupon? found;
    for (final coupon in coupons) {
      if (coupon.code.toUpperCase() == code) {
        found = coupon;
        break;
      }
    }
    if (found == null) return 'El código no existe o ya no está disponible.';
    if (!found.isActive) return 'El cupón está desactivado.';
    final expires =
        found.expiresAt == null ? null : DateTime.tryParse(found.expiresAt!);
    if (expires != null && expires.isBefore(DateTime.now())) {
      return 'El cupón está vencido.';
    }
    if (found.maxUses != null && found.usedCount >= found.maxUses!) {
      return 'El cupón alcanzó su límite de usos.';
    }
    if (subtotalCop < found.minPurchaseCop) {
      return 'Compra mínima de ${formatCop(found.minPurchaseCop)} para este cupón.';
    }
    appliedCouponId = found.id;
    _commit();
    return null;
  }

  void removeCoupon() {
    appliedCouponId = null;
    _commit();
  }

  bool isFavorite(String productId) => favoriteIds.contains(productId);

  void toggleFavorite(String productId) {
    final next = {...favoriteIds};
    if (!next.add(productId)) next.remove(productId);
    favoriteIds = next;
    _commit();
  }

  String? login(String email, String password) {
    final normalized = email.trim().toLowerCase();
    if (normalized.isEmpty || password.isEmpty) {
      return 'Ingresa tu correo y contraseña.';
    }
    for (final user in users) {
      if (user.email.toLowerCase() == normalized && user.password == password) {
        sessionId = user.id;
        _commit();
        return null;
      }
    }
    return 'Correo o contraseña incorrectos.';
  }

  String? register({
    required String fullName,
    required String email,
    required String password,
    required String phone,
  }) {
    if (fullName.trim().length < 3) return 'Escribe tu nombre completo.';
    if (!isValidEmail(email)) return 'Ingresa un correo válido.';
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (!isValidColombianPhone(phone)) {
      return 'Ingresa un celular colombiano válido.';
    }
    final normalized = email.trim().toLowerCase();
    if (users.any((user) => user.email.toLowerCase() == normalized)) {
      return 'Ya existe una cuenta con este correo.';
    }
    final newUser = AppUser(
      id: 'usr-${DateTime.now().microsecondsSinceEpoch}',
      email: normalized,
      password: password,
      fullName: fullName.trim(),
      phone: phone.trim(),
      city: '',
      department: '',
      address: '',
      role: 'customer',
      createdAt: DateTime.now().toIso8601String(),
    );
    users = [...users, newUser];
    sessionId = newUser.id;
    _commit();
    return null;
  }

  void logout() {
    sessionId = null;
    _commit();
  }

  String? updateProfile({
    required String fullName,
    required String phone,
    required String department,
    required String city,
    required String address,
  }) {
    final current = user;
    if (current == null) return 'Debes iniciar sesión.';
    if (fullName.trim().length < 3) return 'Escribe tu nombre completo.';
    if (!isValidColombianPhone(phone)) return 'Ingresa un celular válido.';
    users = users
        .map(
          (item) => item.id == current.id
              ? item.copyWith(
                  fullName: fullName.trim(),
                  phone: phone.trim(),
                  department: department,
                  city: city.trim(),
                  address: address.trim(),
                )
              : item,
        )
        .toList();
    _commit();
    return null;
  }

  String? subscribeNewsletter(String email) {
    if (!isValidEmail(email)) return 'Ingresa un correo válido.';
    final normalized = email.trim().toLowerCase();
    if (newsletterSubscribers.contains(normalized)) {
      return 'Este correo ya está suscrito al círculo María Deluxe.';
    }
    newsletterSubscribers = [...newsletterSubscribers, normalized];
    _commit();
    return '¡Bienvenida al círculo María Deluxe!';
  }

  List<Order> get myOrders {
    final current = user;
    if (current == null) return const [];
    return orders.where((order) => order.userId == current.id).toList();
  }

  Order? findOrder(String reference) {
    for (final order in orders) {
      if (order.reference == reference) return order;
    }
    return null;
  }

  Order createOrder({
    required String customerName,
    required String customerEmail,
    required String customerPhone,
    required String documentType,
    required String documentNumber,
    required String shippingDepartment,
    required String shippingCity,
    required String shippingAddress,
    required String shippingNotes,
    required PaymentTransaction payment,
  }) {
    final now = DateTime.now();
    final entries = cartEntries;
    final items = entries
        .map(
          (entry) => OrderItem(
            productId: entry.product.id,
            productName: entry.product.name,
            variantName: entry.variant?.name,
            variantHex: entry.variant?.hexColor,
            unitPriceCop: entry.unitPriceCop,
            quantity: entry.quantity,
          ),
        )
        .toList();

    final subtotal = subtotalCop;
    final discount = discountCop;
    final shipping = shippingCopFor(shippingDepartment);
    final reference = 'MD-${now.year.toString().substring(2)}'
        '${now.month.toString().padLeft(2, '0')}'
        '${now.day.toString().padLeft(2, '0')}-'
        '${(now.microsecondsSinceEpoch % 10000).toString().padLeft(4, '0')}';
    final order = Order(
      id: 'ord-${now.microsecondsSinceEpoch}',
      reference: reference,
      userId: user?.id,
      customerName: customerName,
      customerEmail: customerEmail,
      customerPhone: customerPhone,
      documentType: documentType,
      documentNumber: documentNumber,
      shippingDepartment: shippingDepartment,
      shippingCity: shippingCity,
      shippingAddress: shippingAddress,
      shippingNotes: shippingNotes,
      subtotalCop: subtotal,
      discountCop: discount,
      shippingCop: shipping,
      totalCop: subtotal - discount + shipping,
      couponCode: appliedCoupon?.code,
      paymentMethod: payment.label,
      payment: payment,
      status: payment.status == 'aprobado'
          ? 'pagado'
          : payment.status == 'cancelado'
              ? 'cancelado'
              : 'rechazado',
      items: items,
      createdAt: now.toIso8601String(),
      updatedAt: now.toIso8601String(),
    );

    orders = [order, ...orders];

    if (payment.isApproved) {
      _decreaseStock(entries);
      final coupon = appliedCoupon;
      if (coupon != null) {
        coupons = coupons
            .map(
              (item) => item.id == coupon.id
                  ? Coupon(
                      id: item.id,
                      code: item.code,
                      description: item.description,
                      discountType: item.discountType,
                      discountValue: item.discountValue,
                      minPurchaseCop: item.minPurchaseCop,
                      maxUses: item.maxUses,
                      usedCount: item.usedCount + 1,
                      isActive: item.isActive,
                      expiresAt: item.expiresAt,
                    )
                  : item,
            )
            .toList();
      }
      cart = [];
      appliedCouponId = null;
    }

    _commit();
    return order;
  }

  void _decreaseStock(List<CartEntry> entries) {
    for (final entry in entries) {
      final productIndex =
          products.indexWhere((product) => product.id == entry.product.id);
      if (productIndex < 0) continue;
      final product = products[productIndex];
      final nextStock =
          (product.stock - entry.quantity).clamp(0, 1 << 31).toInt();
      final nextVariants = product.variants.map((variant) {
        if (entry.variant != null && variant.id == entry.variant!.id) {
          return ProductVariant(
            id: variant.id,
            name: variant.name,
            hexColor: variant.hexColor,
            sku: variant.sku,
            stock: (variant.stock - entry.quantity).clamp(0, 1 << 31).toInt(),
            priceOverrideCop: variant.priceOverrideCop,
          );
        }
        return variant;
      }).toList();
      final updated = [...products];
      updated[productIndex] =
          product.copyWith(stock: nextStock, variants: nextVariants);
      products = updated;
    }
  }

  bool get canManageOrders => isAdmin;

  void updateOrderStatus(String orderId, String status) {
    if (!isAdmin) return;
    orders = orders
        .map((order) =>
            order.id == orderId ? order.copyWith(status: status) : order)
        .toList();
    _commit();
  }

  void upsertProduct(Product product) {
    if (!isAdmin) return;
    final index = products.indexWhere((item) => item.id == product.id);
    if (index >= 0) {
      final updated = [...products];
      updated[index] = product;
      products = updated;
    } else {
      products = [product, ...products];
    }
    _commit();
  }

  void deleteProduct(String productId) {
    if (!isAdmin) return;
    products = products.where((product) => product.id != productId).toList();
    cart = cart.where((line) => line.productId != productId).toList();
    favoriteIds = {...favoriteIds}..remove(productId);
    _commit();
  }

  void upsertCategory(Category category) {
    if (!isAdmin) return;
    final index = categories.indexWhere((item) => item.id == category.id);
    if (index >= 0) {
      final updated = [...categories];
      updated[index] = category;
      categories = updated
        ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));
    } else {
      categories = [...categories, category]
        ..sort((a, b) => a.displayOrder.compareTo(b.displayOrder));
    }
    _commit();
  }

  void deleteCategory(String categoryId) {
    if (!isAdmin) return;
    categories =
        categories.where((category) => category.id != categoryId).toList();
    _commit();
  }

  void upsertCoupon(Coupon coupon) {
    if (!isAdmin) return;
    final index = coupons.indexWhere((item) => item.id == coupon.id);
    if (index >= 0) {
      final updated = [...coupons];
      updated[index] = coupon;
      coupons = updated;
    } else {
      coupons = [coupon, ...coupons];
    }
    _commit();
  }

  void deleteCoupon(String couponId) {
    if (!isAdmin) return;
    coupons = coupons.where((coupon) => coupon.id != couponId).toList();
    if (appliedCouponId == couponId) appliedCouponId = null;
    _commit();
  }

  AdminStats get adminStats {
    const paidStatuses = {'pagado', 'enviado', 'entregado'};
    final paid =
        orders.where((order) => paidStatuses.contains(order.status)).toList();
    final revenue = paid.fold(0, (total, order) => total + order.totalCop);
    final byCategory = <String, int>{};
    for (final order in paid) {
      for (final item in order.items) {
        final product = products
            .where((candidate) => candidate.id == item.productId)
            .firstOrNull;
        final categoryName = product == null
            ? 'Otros'
            : categories
                    .where((category) => category.slug == product.categorySlug)
                    .firstOrNull
                    ?.name ??
                'Otros';
        byCategory[categoryName] =
            (byCategory[categoryName] ?? 0) + item.totalCop;
      }
    }
    final entries = byCategory.entries.toList()
      ..sort((a, b) => b.value.compareTo(a.value));
    return AdminStats(
      totalRevenueCop: revenue,
      paidOrdersCount: paid.length,
      totalOrdersCount: orders.length,
      averageOrderCop: paid.isEmpty ? 0 : (revenue / paid.length).round(),
      totalProducts: products.length,
      totalCustomers: users.where((item) => !item.isAdmin).length,
      lowStockProducts:
          products.where((product) => product.stock <= 5).take(6).toList(),
      revenueByCategory: entries,
    );
  }

  List<CustomerSummary> get customerSummaries {
    final customers = users.where((item) => !item.isAdmin);
    return customers.map((customer) {
      final customerOrders =
          orders.where((order) => order.userId == customer.id);
      final paid = customerOrders.where(
        (order) =>
            const {'pagado', 'enviado', 'entregado'}.contains(order.status),
      );
      return CustomerSummary(
        user: customer,
        ordersCount: customerOrders.length,
        totalSpentCop: paid.fold(0, (total, order) => total + order.totalCop),
      );
    }).toList();
  }

  String? addReview({
    required String productId,
    required String authorName,
    required int rating,
    required String comment,
  }) {
    final name = authorName.trim();
    final text = comment.trim();
    if (name.length < 2) return 'Escribe tu nombre para publicar la reseña.';
    if (text.length < 8) return 'La reseña debe tener al menos 8 caracteres.';
    reviews = [
      ProductReview(
        id: 'review-${DateTime.now().microsecondsSinceEpoch}',
        productId: productId,
        authorName: name,
        rating: rating.clamp(1, 5),
        comment: text,
        verifiedPurchase: orders.any(
          (order) =>
              order.customerEmail.toLowerCase() ==
                  (user?.email.toLowerCase() ?? '') &&
              order.items.any((item) => item.productId == productId) &&
              order.status != 'rechazado' &&
              order.status != 'cancelado',
        ),
        createdAt: DateTime.now().toIso8601String(),
      ),
      ...reviews,
    ];
    _commit();
    return null;
  }

  List<ProductReview> reviewsFor(String productId) =>
      reviews.where((review) => review.productId == productId).toList();

  List<Product> relatedProducts(Product product, {int limit = 4}) {
    final sameCategory = products.where((item) =>
        item.categorySlug == product.categorySlug && item.id != product.id);
    if (sameCategory.length >= limit) return sameCategory.take(limit).toList();
    final fallback = products.where((item) => item.id != product.id);
    return {...sameCategory, ...fallback}.take(limit).toList();
  }

  Product? productById(String id) {
    for (final product in products) {
      if (product.id == id) return product;
    }
    return null;
  }

  Category? categoryBySlug(String slug) {
    for (final category in categories) {
      if (category.slug == slug) return category;
    }
    return null;
  }

  List<String> get brands {
    final values = products
        .map((product) {
          return product.brand
              .split(RegExp(r'\s+\+\s+'))
              .map((brand) => brand.trim())
              .where((brand) => brand.isNotEmpty)
              .toList();
        })
        .expand((item) => item)
        .toSet()
        .toList()
      ..sort((a, b) => a.toLowerCase().compareTo(b.toLowerCase()));
    return values;
  }

  Product buildProduct({
    Product? existing,
    required String name,
    required String brand,
    required String categorySlug,
    required String shortDescription,
    required String description,
    required int priceCop,
    int? compareAtPriceCop,
    required int stock,
    required List<String> images,
    required String ingredients,
    required String howToUse,
    bool isFeatured = false,
    bool isBestseller = false,
    bool isNew = false,
    bool isCombo = false,
  }) {
    final now = DateTime.now();
    final baseName = name.trim();
    final id = existing?.id ?? 'prod-md-${now.microsecondsSinceEpoch}';
    final slug = existing?.slug ??
        '${slugify(baseName)}-${now.millisecondsSinceEpoch % 10000}';
    return Product(
      id: id,
      slug: slug,
      name: baseName,
      brand: brand.trim(),
      brandLogo: existing?.brandLogo,
      categorySlug: categorySlug,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      priceCop: priceCop,
      compareAtPriceCop: compareAtPriceCop,
      stock: stock,
      isFeatured: isFeatured,
      isBestseller: isBestseller,
      isNew: isNew,
      isCombo: isCombo,
      rating: existing?.rating ?? 0,
      reviewsCount: existing?.reviewsCount ?? 0,
      popularityScore: existing?.popularityScore ?? 0,
      model3dType: existing?.model3dType,
      images: images.where((image) => image.trim().isNotEmpty).toList(),
      ingredients: ingredients.trim(),
      howToUse: howToUse.trim(),
      variants: existing?.variants ?? const [],
      createdAt: existing?.createdAt ?? now.toIso8601String(),
    );
  }

  String randomOrderSeed() =>
      List.generate(5, (_) => Random().nextInt(10)).join();
}
