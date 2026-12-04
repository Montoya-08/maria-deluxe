int _int(dynamic value) => (value as num?)?.toInt() ?? 0;
double _double(dynamic value) => (value as num?)?.toDouble() ?? 0;
String? _string(dynamic value) => value?.toString();
bool _bool(dynamic value) => value == true;

class Category {
  final String id;
  final String slug;
  final String name;
  final String subtitle;
  final String description;
  final String imageUrl;
  final int displayOrder;
  final bool isFeatured;

  const Category({
    required this.id,
    required this.slug,
    required this.name,
    required this.subtitle,
    required this.description,
    required this.imageUrl,
    required this.displayOrder,
    required this.isFeatured,
  });

  factory Category.fromMap(Map<String, dynamic> map) => Category(
        id: map['id'] as String,
        slug: map['slug'] as String,
        name: map['name'] as String,
        subtitle: _string(map['subtitle']) ?? '',
        description: _string(map['description']) ?? '',
        imageUrl: _string(map['imageUrl']) ?? '',
        displayOrder: _int(map['displayOrder']),
        isFeatured: _bool(map['isFeatured']),
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'slug': slug,
        'name': name,
        'subtitle': subtitle,
        'description': description,
        'imageUrl': imageUrl,
        'displayOrder': displayOrder,
        'isFeatured': isFeatured,
      };
}

class ProductVariant {
  final String id;
  final String name;
  final String hexColor;
  final String sku;
  final int stock;
  final int? priceOverrideCop;

  const ProductVariant({
    required this.id,
    required this.name,
    required this.hexColor,
    required this.sku,
    required this.stock,
    this.priceOverrideCop,
  });

  factory ProductVariant.fromMap(Map<String, dynamic> map) => ProductVariant(
        id: map['id'] as String,
        name: _string(map['name']) ?? '',
        hexColor: _string(map['hexColor']) ?? '#E8A5B8',
        sku: _string(map['sku']) ?? '',
        stock: _int(map['stock']),
        priceOverrideCop: map['priceOverrideCop'] == null
            ? null
            : _int(map['priceOverrideCop']),
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'hexColor': hexColor,
        'sku': sku,
        'stock': stock,
        'priceOverrideCop': priceOverrideCop,
      };
}

class Product {
  final String id;
  final String slug;
  final String name;
  final String brand;
  final String? brandLogo;
  final String categorySlug;
  final String shortDescription;
  final String description;
  final int priceCop;
  final int? compareAtPriceCop;
  final int stock;
  final bool isFeatured;
  final bool isBestseller;
  final bool isNew;
  final bool isCombo;
  final double rating;
  final int reviewsCount;
  final int popularityScore;
  final String? model3dType;
  final List<String> images;
  final String ingredients;
  final String howToUse;
  final List<ProductVariant> variants;
  final String createdAt;

  const Product({
    required this.id,
    required this.slug,
    required this.name,
    required this.brand,
    required this.brandLogo,
    required this.categorySlug,
    required this.shortDescription,
    required this.description,
    required this.priceCop,
    required this.compareAtPriceCop,
    required this.stock,
    required this.isFeatured,
    required this.isBestseller,
    required this.isNew,
    required this.isCombo,
    required this.rating,
    required this.reviewsCount,
    required this.popularityScore,
    required this.model3dType,
    required this.images,
    required this.ingredients,
    required this.howToUse,
    required this.variants,
    required this.createdAt,
  });

  factory Product.fromMap(Map<String, dynamic> map) => Product(
        id: map['id'] as String,
        slug: map['slug'] as String,
        name: map['name'] as String,
        brand: _string(map['brand']) ?? 'María Deluxe',
        brandLogo: _string(map['brandLogo']),
        categorySlug: _string(map['categorySlug']) ?? '',
        shortDescription: _string(map['shortDescription']) ?? '',
        description: _string(map['description']) ?? '',
        priceCop: _int(map['priceCop']),
        compareAtPriceCop: map['compareAtPriceCop'] == null
            ? null
            : _int(map['compareAtPriceCop']),
        stock: _int(map['stock']),
        isFeatured: _bool(map['isFeatured']),
        isBestseller: _bool(map['isBestseller']),
        isNew: _bool(map['isNew']),
        isCombo: _bool(map['isCombo']),
        rating: _double(map['rating']),
        reviewsCount: _int(map['reviewsCount']),
        popularityScore: _int(map['popularityScore']),
        model3dType: _string(map['model3dType']),
        images: ((map['images'] as List?) ?? const [])
            .map((item) => item.toString())
            .toList(),
        ingredients: _string(map['ingredients']) ?? '',
        howToUse: _string(map['howToUse']) ?? '',
        variants: ((map['variants'] as List?) ?? const [])
            .map((item) =>
                ProductVariant.fromMap(Map<String, dynamic>.from(item as Map)))
            .toList(),
        createdAt: _string(map['createdAt']) ?? '',
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'slug': slug,
        'name': name,
        'brand': brand,
        'brandLogo': brandLogo,
        'categorySlug': categorySlug,
        'shortDescription': shortDescription,
        'description': description,
        'priceCop': priceCop,
        'compareAtPriceCop': compareAtPriceCop,
        'stock': stock,
        'isFeatured': isFeatured,
        'isBestseller': isBestseller,
        'isNew': isNew,
        'isCombo': isCombo,
        'rating': rating,
        'reviewsCount': reviewsCount,
        'popularityScore': popularityScore,
        'model3dType': model3dType,
        'images': images,
        'ingredients': ingredients,
        'howToUse': howToUse,
        'variants': variants.map((variant) => variant.toMap()).toList(),
        'createdAt': createdAt,
      };

  String get image => images.isNotEmpty ? images.first : '';
  int? get discountPercent {
    final compare = compareAtPriceCop;
    if (compare == null || compare <= priceCop) return null;
    return ((compare - priceCop) / compare * 100).round();
  }

  int priceFor(ProductVariant? variant) =>
      variant?.priceOverrideCop ?? priceCop;
  int stockFor(ProductVariant? variant) => variant?.stock ?? stock;

  Product copyWith({
    String? name,
    String? brand,
    String? categorySlug,
    String? shortDescription,
    String? description,
    int? priceCop,
    int? compareAtPriceCop,
    bool clearCompareAtPrice = false,
    int? stock,
    bool? isFeatured,
    bool? isBestseller,
    bool? isNew,
    bool? isCombo,
    List<String>? images,
    String? ingredients,
    String? howToUse,
    List<ProductVariant>? variants,
  }) =>
      Product(
        id: id,
        slug: slug,
        name: name ?? this.name,
        brand: brand ?? this.brand,
        brandLogo: brandLogo,
        categorySlug: categorySlug ?? this.categorySlug,
        shortDescription: shortDescription ?? this.shortDescription,
        description: description ?? this.description,
        priceCop: priceCop ?? this.priceCop,
        compareAtPriceCop: clearCompareAtPrice
            ? null
            : (compareAtPriceCop ?? this.compareAtPriceCop),
        stock: stock ?? this.stock,
        isFeatured: isFeatured ?? this.isFeatured,
        isBestseller: isBestseller ?? this.isBestseller,
        isNew: isNew ?? this.isNew,
        isCombo: isCombo ?? this.isCombo,
        rating: rating,
        reviewsCount: reviewsCount,
        popularityScore: popularityScore,
        model3dType: model3dType,
        images: images ?? this.images,
        ingredients: ingredients ?? this.ingredients,
        howToUse: howToUse ?? this.howToUse,
        variants: variants ?? this.variants,
        createdAt: createdAt,
      );
}

class ProductReview {
  final String id;
  final String productId;
  final String authorName;
  final int rating;
  final String comment;
  final bool verifiedPurchase;
  final String createdAt;

  const ProductReview({
    required this.id,
    required this.productId,
    required this.authorName,
    required this.rating,
    required this.comment,
    required this.verifiedPurchase,
    required this.createdAt,
  });

  factory ProductReview.fromMap(Map<String, dynamic> map) => ProductReview(
        id: map['id'] as String,
        productId: map['productId'] as String,
        authorName: _string(map['authorName']) ?? 'Cliente MD',
        rating: _int(map['rating']),
        comment: _string(map['comment']) ?? '',
        verifiedPurchase: _bool(map['verifiedPurchase']),
        createdAt: _string(map['createdAt']) ?? '',
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'productId': productId,
        'authorName': authorName,
        'rating': rating,
        'comment': comment,
        'verifiedPurchase': verifiedPurchase,
        'createdAt': createdAt,
      };
}

class Coupon {
  final String id;
  final String code;
  final String description;
  final String discountType;
  final int discountValue;
  final int minPurchaseCop;
  final int? maxUses;
  final int usedCount;
  final bool isActive;
  final String? expiresAt;

  const Coupon({
    required this.id,
    required this.code,
    required this.description,
    required this.discountType,
    required this.discountValue,
    required this.minPurchaseCop,
    required this.maxUses,
    required this.usedCount,
    required this.isActive,
    required this.expiresAt,
  });

  factory Coupon.fromMap(Map<String, dynamic> map) => Coupon(
        id: map['id'] as String,
        code: map['code'] as String,
        description: _string(map['description']) ?? '',
        discountType: _string(map['discountType']) ?? 'percentage',
        discountValue: _int(map['discountValue']),
        minPurchaseCop: _int(map['minPurchaseCop']),
        maxUses: map['maxUses'] == null ? null : _int(map['maxUses']),
        usedCount: _int(map['usedCount']),
        isActive: _bool(map['isActive']),
        expiresAt: _string(map['expiresAt']),
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'code': code,
        'description': description,
        'discountType': discountType,
        'discountValue': discountValue,
        'minPurchaseCop': minPurchaseCop,
        'maxUses': maxUses,
        'usedCount': usedCount,
        'isActive': isActive,
        'expiresAt': expiresAt,
      };

  int discountFor(int subtotalCop) {
    final raw = discountType == 'percentage'
        ? (subtotalCop * discountValue / 100).round()
        : discountValue;
    if (raw <= 0) return 0;
    if (raw > subtotalCop) return subtotalCop;
    return raw;
  }
}
