import 'dart:math';

import '../models/commerce.dart';

const List<int> cardInstallments = [1, 2, 3, 6, 12];

class PseBank {
  final String name;
  final bool available;

  const PseBank(this.name, {this.available = true});
}

const List<PseBank> pseBanks = [
  PseBank('Bancolombia'),
  PseBank('Davivienda'),
  PseBank('Banco de Bogotá'),
  PseBank('BBVA Colombia'),
  PseBank('Banco Popular'),
  PseBank('Scotiabank Colpatria'),
  PseBank('Banco Caja Social', available: false),
  PseBank('Banco Agrario'),
];

class PaymentFormData {
  final String method;
  final String cardNumber;
  final String cardholder;
  final String expiry;
  final String cvv;
  final String installments;
  final String bank;
  final String personType;
  final String pseDocument;
  final String nequiPhone;

  const PaymentFormData({
    this.method = 'tarjeta',
    this.cardNumber = '',
    this.cardholder = '',
    this.expiry = '',
    this.cvv = '',
    this.installments = '1',
    this.bank = '',
    this.personType = 'natural',
    this.pseDocument = '',
    this.nequiPhone = '',
  });

  PaymentFormData copyWith({
    String? method,
    String? cardNumber,
    String? cardholder,
    String? expiry,
    String? cvv,
    String? installments,
    String? bank,
    String? personType,
    String? pseDocument,
    String? nequiPhone,
  }) =>
      PaymentFormData(
        method: method ?? this.method,
        cardNumber: cardNumber ?? this.cardNumber,
        cardholder: cardholder ?? this.cardholder,
        expiry: expiry ?? this.expiry,
        cvv: cvv ?? this.cvv,
        installments: installments ?? this.installments,
        bank: bank ?? this.bank,
        personType: personType ?? this.personType,
        pseDocument: pseDocument ?? this.pseDocument,
        nequiPhone: nequiPhone ?? this.nequiPhone,
      );
}

String onlyDigits(String value) => value.replaceAll(RegExp(r'\D'), '');

String detectCardBrand(String value) {
  final digits = onlyDigits(value);
  if (RegExp(r'^4').hasMatch(digits)) return 'visa';
  if (RegExp(r'^(5[1-5]|2[2-7])').hasMatch(digits)) return 'mastercard';
  if (RegExp(r'^3[47]').hasMatch(digits)) return 'amex';
  return '';
}

String cardBrandLabel(String brand) {
  if (brand == 'visa') return 'Visa';
  if (brand == 'mastercard') return 'Mastercard';
  if (brand == 'amex') return 'American Express';
  return 'Tarjeta';
}

List<int> cardLengthForBrand(String brand) {
  if (brand == 'amex') return const [15];
  if (brand == 'visa') return const [13, 16, 19];
  return const [16];
}

String formatCardNumber(String value) {
  final digits = onlyDigits(value);
  final limited = digits.length > 19 ? digits.substring(0, 19) : digits;
  final brand = detectCardBrand(limited);
  if (brand == 'amex') {
    final parts = [
      limited.length > 4 ? limited.substring(0, 4) : limited,
      limited.length > 10
          ? limited.substring(4, 10)
          : (limited.length > 4 ? limited.substring(4) : ''),
      limited.length > 10
          ? limited.substring(10, limited.length < 15 ? limited.length : 15)
          : '',
    ].where((part) => part.isNotEmpty);
    return parts.join(' ');
  }
  final buffer = StringBuffer();
  for (var i = 0; i < limited.length; i++) {
    if (i > 0 && i % 4 == 0) buffer.write(' ');
    buffer.write(limited[i]);
  }
  return buffer.toString();
}

String formatExpiry(String value) {
  final digits = onlyDigits(value);
  final limited = digits.length > 4 ? digits.substring(0, 4) : digits;
  if (limited.length <= 2) return limited;
  return '${limited.substring(0, 2)}/${limited.substring(2)}';
}

String formatPaymentPhone(String value) {
  final digits = onlyDigits(value);
  final limited = digits.length > 10 ? digits.substring(0, 10) : digits;
  if (limited.length <= 3) return limited;
  if (limited.length <= 6) {
    return '${limited.substring(0, 3)} ${limited.substring(3)}';
  }
  return '${limited.substring(0, 3)} ${limited.substring(3, 6)} ${limited.substring(6)}';
}

bool luhnValid(String value) {
  final digits = onlyDigits(value);
  if (digits.isEmpty) return false;
  var sum = 0;
  var double = false;
  for (var i = digits.length - 1; i >= 0; i--) {
    var digit = int.tryParse(digits[i]) ?? 0;
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 == 0;
}

bool expiryIsValid(String value) {
  final match = RegExp(r'^(0[1-9]|1[0-2])/(\d{2})$').firstMatch(value);
  if (match == null) return false;
  final month = int.parse(match.group(1)!);
  final year = 2000 + int.parse(match.group(2)!);
  final now = DateTime.now();
  return year > now.year || (year == now.year && month >= now.month);
}

Map<String, String> validatePaymentForm(PaymentFormData form, int totalCop) {
  final errors = <String, String>{};

  if (form.method == 'tarjeta') {
    final digits = onlyDigits(form.cardNumber);
    final brand = detectCardBrand(digits);
    if (digits.isEmpty) {
      errors['cardNumber'] = 'Ingresa el número de la tarjeta.';
    } else if (brand.isEmpty) {
      errors['cardNumber'] =
          'Solo aceptamos tarjetas Visa, Mastercard y American Express.';
    } else if (!cardLengthForBrand(brand).contains(digits.length)) {
      errors['cardNumber'] = brand == 'amex'
          ? 'El número de American Express debe tener 15 dígitos.'
          : 'El número de la tarjeta está incompleto.';
    } else if (!luhnValid(digits)) {
      errors['cardNumber'] =
          'El número de la tarjeta no es válido. Revísalo e intenta de nuevo.';
    }

    if (form.cardholder.trim().isEmpty) {
      errors['cardholder'] = 'Ingresa el nombre del titular.';
    } else if (form.cardholder.trim().length < 3) {
      errors['cardholder'] = 'Escribe el nombre como aparece en la tarjeta.';
    } else if (!RegExp(r"^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$")
        .hasMatch(form.cardholder.trim())) {
      errors['cardholder'] = 'El nombre solo puede contener letras y espacios.';
    }

    if (form.expiry.isEmpty) {
      errors['expiry'] = 'Ingresa la fecha de vencimiento.';
    } else if (!expiryIsValid(form.expiry)) {
      errors['expiry'] = 'Usa el formato MM/AA con una fecha vigente.';
    }

    final cvvLength = detectCardBrand(digits) == 'amex' ? 4 : 3;
    if (form.cvv.isEmpty) {
      errors['cvv'] = 'Ingresa el código de seguridad.';
    } else if (!RegExp('^\\d{$cvvLength}\$').hasMatch(form.cvv)) {
      errors['cvv'] = 'El código de seguridad debe tener $cvvLength dígitos.';
    }

    final installments = int.tryParse(form.installments) ?? 0;
    if (installments < 1 || installments > 12) {
      errors['installments'] = 'Selecciona un número de cuotas válido.';
    } else if (totalCop <= 0) {
      errors['installments'] = 'El total de la compra no es válido.';
    }
  }

  if (form.method == 'pse') {
    if (form.bank.isEmpty) errors['bank'] = 'Selecciona la entidad bancaria.';
    final document = onlyDigits(form.pseDocument);
    if (document.isEmpty) {
      errors['pseDocument'] = 'Ingresa el documento del titular.';
    } else if (document.length < 6 || document.length > 10) {
      errors['pseDocument'] = 'El documento debe tener entre 6 y 10 dígitos.';
    }
  }

  if (form.method == 'nequi') {
    final phone = onlyDigits(form.nequiPhone);
    if (phone.isEmpty) {
      errors['nequiPhone'] = 'Ingresa el celular asociado a Nequi.';
    } else if (phone.length != 10 || !phone.startsWith('3')) {
      errors['nequiPhone'] =
          'Ingresa un celular colombiano válido de 10 dígitos.';
    }
  }

  return errors;
}

Map<String, dynamic> buildPaymentDetails(PaymentFormData form) {
  if (form.method == 'tarjeta') {
    final digits = onlyDigits(form.cardNumber);
    final brand = detectCardBrand(digits);
    return {
      'method': 'tarjeta',
      'label':
          '${cardBrandLabel(brand)} •••• ${digits.length >= 4 ? digits.substring(digits.length - 4) : digits}',
      'cardBrand': cardBrandLabel(brand),
      'cardLast4':
          digits.length >= 4 ? digits.substring(digits.length - 4) : digits,
      'installments': int.tryParse(form.installments) ?? 1,
    };
  }
  if (form.method == 'pse') {
    return {
      'method': 'pse',
      'label': 'PSE · ${form.bank}',
      'bankName': form.bank,
      'accountType':
          form.personType == 'natural' ? 'Persona natural' : 'Persona jurídica',
    };
  }
  return {
    'method': 'nequi',
    'label': 'Nequi · ${formatPaymentPhone(form.nequiPhone)}',
    'nequiPhone': formatPaymentPhone(form.nequiPhone),
  };
}

String paymentMethodLabel(String method) {
  if (method == 'tarjeta') return 'Tarjeta de crédito o débito';
  if (method == 'pse') return 'PSE · Transferencia bancaria';
  return 'Nequi';
}

List<String> paymentProgressSteps(String method) {
  if (method == 'tarjeta') {
    return [
      'Validando los datos de la tarjeta',
      'Conectando con el banco emisor',
      'Verificando la autorización',
      'Confirmando la transacción',
    ];
  }
  if (method == 'pse') {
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

String? _declineReason(PaymentFormData form) {
  if (form.method == 'tarjeta') {
    final last4 = onlyDigits(form.cardNumber);
    final suffix =
        last4.length >= 4 ? last4.substring(last4.length - 4) : last4;
    if (suffix == '0002') {
      return 'El banco emisor rechazó el pago por fondos insuficientes.';
    }
    if (suffix == '0003') {
      return 'El banco emisor rechazó el pago. Comunícate con tu entidad para más información.';
    }
  }
  if (form.method == 'pse') {
    for (final bank in pseBanks) {
      if (bank.name == form.bank && !bank.available) {
        return 'La entidad ${bank.name} no está disponible en este momento. Intenta con otro banco.';
      }
    }
  }
  if (form.method == 'nequi' && onlyDigits(form.nequiPhone).endsWith('0000')) {
    return 'No pudimos verificar tu cuenta Nequi. Revisa el número e intenta nuevamente.';
  }
  return null;
}

String _newTransactionId() {
  final now =
      DateTime.now().millisecondsSinceEpoch.toRadixString(36).toUpperCase();
  final random =
      Random().nextInt(0xFFFF).toRadixString(36).padLeft(4, '0').toUpperCase();
  return 'TXN-$now-$random';
}

PaymentTransaction _transaction(
  PaymentFormData form,
  int amountCop,
  String status,
  String? declineReason,
) {
  final details = buildPaymentDetails(form);
  final approved = status == 'aprobado';
  return PaymentTransaction(
    method: details['method'] as String,
    label: details['label'] as String,
    status: status,
    transactionId: _newTransactionId(),
    authorizationCode:
        approved ? (100000 + Random().nextInt(900000)).toString() : null,
    declineReason: declineReason,
    cardBrand: details['cardBrand'] as String?,
    cardLast4: details['cardLast4'] as String?,
    installments: details['installments'] as int?,
    bankName: details['bankName'] as String?,
    accountType: details['accountType'] as String?,
    nequiPhone: details['nequiPhone'] as String?,
    amountCop: amountCop,
    processedAt: DateTime.now().toIso8601String(),
  );
}

Future<PaymentTransaction> processPayment(
  PaymentFormData form,
  int amountCop, {
  void Function(int index)? onProgress,
}) async {
  final steps = paymentProgressSteps(form.method);
  const durations = [520, 700, 700, 560];
  for (var i = 0; i < steps.length; i++) {
    onProgress?.call(i);
    await Future<void>.delayed(Duration(milliseconds: durations[i]));
  }
  final decline = _declineReason(form);
  return _transaction(
      form, amountCop, decline == null ? 'aprobado' : 'rechazado', decline);
}

PaymentTransaction createCanceledPayment(PaymentFormData form, int amountCop) =>
    _transaction(
      form,
      amountCop,
      'cancelado',
      'Cancelaste el pago antes de completar la transacción.',
    );
