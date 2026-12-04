int _int(dynamic value) => (value as num?)?.toInt() ?? 0;
String? _string(dynamic value) => value?.toString();

class AppUser {
  final String id;
  final String email;
  final String password;
  final String fullName;
  final String phone;
  final String city;
  final String department;
  final String address;
  final String role;
  final String createdAt;

  const AppUser({
    required this.id,
    required this.email,
    required this.password,
    required this.fullName,
    required this.phone,
    required this.city,
    required this.department,
    required this.address,
    required this.role,
    required this.createdAt,
  });

  bool get isAdmin => role == 'admin';

  factory AppUser.fromMap(Map<String, dynamic> map) => AppUser(
        id: map['id'] as String,
        email: map['email'] as String,
        password: _string(map['password']) ?? '',
        fullName: _string(map['fullName']) ?? '',
        phone: _string(map['phone']) ?? '',
        city: _string(map['city']) ?? '',
        department: _string(map['department']) ?? '',
        address: _string(map['address']) ?? '',
        role: _string(map['role']) ?? 'customer',
        createdAt: _string(map['createdAt']) ?? '',
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'email': email,
        'password': password,
        'fullName': fullName,
        'phone': phone,
        'city': city,
        'department': department,
        'address': address,
        'role': role,
        'createdAt': createdAt,
      };

  AppUser copyWith({
    String? fullName,
    String? phone,
    String? city,
    String? department,
    String? address,
  }) =>
      AppUser(
        id: id,
        email: email,
        password: password,
        fullName: fullName ?? this.fullName,
        phone: phone ?? this.phone,
        city: city ?? this.city,
        department: department ?? this.department,
        address: address ?? this.address,
        role: role,
        createdAt: createdAt,
      );
}

class CartLine {
  final String productId;
  final String? variantId;
  final int quantity;

  const CartLine(
      {required this.productId, this.variantId, required this.quantity});

  factory CartLine.fromMap(Map<String, dynamic> map) => CartLine(
        productId: map['productId'] as String,
        variantId: _string(map['variantId']),
        quantity: _int(map['quantity']),
      );

  Map<String, dynamic> toMap() => {
        'productId': productId,
        'variantId': variantId,
        'quantity': quantity,
      };
}

class OrderItem {
  final String productId;
  final String productName;
  final String? variantName;
  final String? variantHex;
  final int unitPriceCop;
  final int quantity;

  const OrderItem({
    required this.productId,
    required this.productName,
    required this.variantName,
    required this.variantHex,
    required this.unitPriceCop,
    required this.quantity,
  });

  int get totalCop => unitPriceCop * quantity;

  factory OrderItem.fromMap(Map<String, dynamic> map) => OrderItem(
        productId: map['productId'] as String,
        productName: _string(map['productName']) ?? '',
        variantName: _string(map['variantName']),
        variantHex: _string(map['variantHex']),
        unitPriceCop: _int(map['unitPriceCop']),
        quantity: _int(map['quantity']),
      );

  Map<String, dynamic> toMap() => {
        'productId': productId,
        'productName': productName,
        'variantName': variantName,
        'variantHex': variantHex,
        'unitPriceCop': unitPriceCop,
        'quantity': quantity,
      };
}

class PaymentTransaction {
  final String method;
  final String label;
  final String status;
  final String transactionId;
  final String? authorizationCode;
  final String? declineReason;
  final String? cardBrand;
  final String? cardLast4;
  final int? installments;
  final String? bankName;
  final String? accountType;
  final String? nequiPhone;
  final int amountCop;
  final String processedAt;

  const PaymentTransaction({
    required this.method,
    required this.label,
    required this.status,
    required this.transactionId,
    required this.authorizationCode,
    required this.declineReason,
    required this.cardBrand,
    required this.cardLast4,
    required this.installments,
    required this.bankName,
    required this.accountType,
    required this.nequiPhone,
    required this.amountCop,
    required this.processedAt,
  });

  factory PaymentTransaction.fromMap(Map<String, dynamic> map) =>
      PaymentTransaction(
        method: _string(map['method']) ?? 'tarjeta',
        label: _string(map['label']) ?? '',
        status: _string(map['status']) ?? 'rechazado',
        transactionId: _string(map['transactionId']) ?? '',
        authorizationCode: _string(map['authorizationCode']),
        declineReason: _string(map['declineReason']),
        cardBrand: _string(map['cardBrand']),
        cardLast4: _string(map['cardLast4']),
        installments:
            map['installments'] == null ? null : _int(map['installments']),
        bankName: _string(map['bankName']),
        accountType: _string(map['accountType']),
        nequiPhone: _string(map['nequiPhone']),
        amountCop: _int(map['amountCop']),
        processedAt: _string(map['processedAt']) ?? '',
      );

  Map<String, dynamic> toMap() => {
        'method': method,
        'label': label,
        'status': status,
        'transactionId': transactionId,
        'authorizationCode': authorizationCode,
        'declineReason': declineReason,
        'cardBrand': cardBrand,
        'cardLast4': cardLast4,
        'installments': installments,
        'bankName': bankName,
        'accountType': accountType,
        'nequiPhone': nequiPhone,
        'amountCop': amountCop,
        'processedAt': processedAt,
      };

  bool get isApproved => status == 'aprobado';
}

class Order {
  final String id;
  final String reference;
  final String? userId;
  final String customerName;
  final String customerEmail;
  final String customerPhone;
  final String documentType;
  final String documentNumber;
  final String shippingDepartment;
  final String shippingCity;
  final String shippingAddress;
  final String shippingNotes;
  final int subtotalCop;
  final int discountCop;
  final int shippingCop;
  final int totalCop;
  final String? couponCode;
  final String paymentMethod;
  final PaymentTransaction? payment;
  final String status;
  final List<OrderItem> items;
  final String createdAt;
  final String updatedAt;

  const Order({
    required this.id,
    required this.reference,
    required this.userId,
    required this.customerName,
    required this.customerEmail,
    required this.customerPhone,
    required this.documentType,
    required this.documentNumber,
    required this.shippingDepartment,
    required this.shippingCity,
    required this.shippingAddress,
    required this.shippingNotes,
    required this.subtotalCop,
    required this.discountCop,
    required this.shippingCop,
    required this.totalCop,
    required this.couponCode,
    required this.paymentMethod,
    required this.payment,
    required this.status,
    required this.items,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Order.fromMap(Map<String, dynamic> map) => Order(
        id: map['id'] as String,
        reference: map['reference'] as String,
        userId: _string(map['userId']),
        customerName: _string(map['customerName']) ?? '',
        customerEmail: _string(map['customerEmail']) ?? '',
        customerPhone: _string(map['customerPhone']) ?? '',
        documentType: _string(map['documentType']) ?? '',
        documentNumber: _string(map['documentNumber']) ?? '',
        shippingDepartment: _string(map['shippingDepartment']) ?? '',
        shippingCity: _string(map['shippingCity']) ?? '',
        shippingAddress: _string(map['shippingAddress']) ?? '',
        shippingNotes: _string(map['shippingNotes']) ?? '',
        subtotalCop: _int(map['subtotalCop']),
        discountCop: _int(map['discountCop']),
        shippingCop: _int(map['shippingCop']),
        totalCop: _int(map['totalCop']),
        couponCode: _string(map['couponCode']),
        paymentMethod: _string(map['paymentMethod']) ?? '',
        payment: map['payment'] == null
            ? null
            : PaymentTransaction.fromMap(
                Map<String, dynamic>.from(map['payment'] as Map)),
        status: _string(map['status']) ?? 'pendiente',
        items: ((map['items'] as List?) ?? const [])
            .map((item) =>
                OrderItem.fromMap(Map<String, dynamic>.from(item as Map)))
            .toList(),
        createdAt: _string(map['createdAt']) ?? '',
        updatedAt: _string(map['updatedAt']) ?? '',
      );

  Map<String, dynamic> toMap() => {
        'id': id,
        'reference': reference,
        'userId': userId,
        'customerName': customerName,
        'customerEmail': customerEmail,
        'customerPhone': customerPhone,
        'documentType': documentType,
        'documentNumber': documentNumber,
        'shippingDepartment': shippingDepartment,
        'shippingCity': shippingCity,
        'shippingAddress': shippingAddress,
        'shippingNotes': shippingNotes,
        'subtotalCop': subtotalCop,
        'discountCop': discountCop,
        'shippingCop': shippingCop,
        'totalCop': totalCop,
        'couponCode': couponCode,
        'paymentMethod': paymentMethod,
        'payment': payment?.toMap(),
        'status': status,
        'items': items.map((item) => item.toMap()).toList(),
        'createdAt': createdAt,
        'updatedAt': updatedAt,
      };

  Order copyWith({String? status}) => Order(
        id: id,
        reference: reference,
        userId: userId,
        customerName: customerName,
        customerEmail: customerEmail,
        customerPhone: customerPhone,
        documentType: documentType,
        documentNumber: documentNumber,
        shippingDepartment: shippingDepartment,
        shippingCity: shippingCity,
        shippingAddress: shippingAddress,
        shippingNotes: shippingNotes,
        subtotalCop: subtotalCop,
        discountCop: discountCop,
        shippingCop: shippingCop,
        totalCop: totalCop,
        couponCode: couponCode,
        paymentMethod: paymentMethod,
        payment: payment,
        status: status ?? this.status,
        items: items,
        createdAt: createdAt,
        updatedAt: DateTime.now().toIso8601String(),
      );
}
