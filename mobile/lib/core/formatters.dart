const List<String> colombiaDepartments = [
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

String formatCop(num amount) {
  final rounded = amount.round().toString();
  final buffer = StringBuffer();
  for (var i = 0; i < rounded.length; i++) {
    final remaining = rounded.length - i;
    buffer.write(rounded[i]);
    if (remaining > 1 && remaining % 3 == 1) buffer.write('.');
  }
  return '\$$buffer';
}

int estimateShippingCop(String department, int netSubtotalCop) {
  if (netSubtotalCop >= 150000) return 0;
  if (department == 'Bogotá D.C.') return 9900;
  if (const ['Antioquia', 'Valle del Cauca', 'Atlántico', 'Cundinamarca']
      .contains(department)) {
    return 12900;
  }
  return 15900;
}

String formatShortDate(String iso) {
  final parsed = DateTime.tryParse(iso);
  if (parsed == null) return iso;
  const months = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  return '${parsed.day} ${months[parsed.month - 1]} ${parsed.year}';
}

String formatDateTime(String iso) {
  final parsed = DateTime.tryParse(iso);
  if (parsed == null) return iso;
  final hour = parsed.hour == 0
      ? 12
      : (parsed.hour > 12 ? parsed.hour - 12 : parsed.hour);
  final minute = parsed.minute.toString().padLeft(2, '0');
  final suffix = parsed.hour >= 12 ? 'p. m.' : 'a. m.';
  return '${formatShortDate(iso)} · $hour:$minute $suffix';
}

String slugify(String value) {
  const replacements = {
    'á': 'a',
    'é': 'e',
    'í': 'i',
    'ó': 'o',
    'ú': 'u',
    'ñ': 'n',
    'ü': 'u',
  };
  var normalized = value.toLowerCase();
  replacements
      .forEach((key, value) => normalized = normalized.replaceAll(key, value));
  return normalized
      .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
      .replaceAll(RegExp(r'^-+|-+$'), '');
}

bool isValidEmail(String value) =>
    RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(value.trim());

bool isValidColombianPhone(String value) {
  final digits = value.replaceAll(RegExp(r'\D'), '');
  return RegExp(r'^3\d{9}$').hasMatch(digits) ||
      RegExp(r'^60?1?\d{7,10}$').hasMatch(digits);
}

String formatPhone(String value) {
  final digits = value.replaceAll(RegExp(r'\D'), '');
  if (digits.length == 10) {
    return '${digits.substring(0, 3)} ${digits.substring(3, 6)} ${digits.substring(6)}';
  }
  return value;
}

String initials(String value) {
  final parts = value
      .trim()
      .split(RegExp(r'\s+'))
      .where((part) => part.isNotEmpty)
      .toList();
  if (parts.isEmpty) return 'MD';
  if (parts.length == 1) return parts.first.characters2();
  return '${parts.first.characters2()}${parts.last.characters2()}'
      .toUpperCase();
}

extension on String {
  String characters2() => substring(0, length < 2 ? length : 2).toUpperCase();
}
