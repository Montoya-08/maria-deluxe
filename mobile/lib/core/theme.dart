import 'package:material_ui/material_ui.dart';

class MdColors {
  static const ivory = Color(0xFFFCF9F5);
  static const beige = Color(0xFFF5EDE4);
  static const line = Color(0xFFEBD5C8);
  static const pinkSoft = Color(0xFFF7DCE4);
  static const pink = Color(0xFFE8A5B8);
  static const roseDeep = Color(0xFFB56279);
  static const gold = Color(0xFFC9A465);
  static const goldDeep = Color(0xFF9C763B);
  static const goldSoft = Color(0xFFE4CBA0);
  static const charcoal = Color(0xFF1D181A);
  static const muted = Color(0xFF6C5D62);
  static const success = Color(0xFF226B45);
  static const error = Color(0xFFA23535);
}

ThemeData buildMdTheme() {
  final base = ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    scaffoldBackgroundColor: MdColors.ivory,
    colorScheme: ColorScheme.fromSeed(
      seedColor: MdColors.roseDeep,
      brightness: Brightness.light,
      primary: MdColors.charcoal,
      secondary: MdColors.roseDeep,
      surface: MdColors.ivory,
      error: MdColors.error,
    ),
    fontFamily: 'PlusJakartaSans',
  );

  return base.copyWith(
    textTheme: base.textTheme.apply(
      fontFamily: 'PlusJakartaSans',
      bodyColor: MdColors.charcoal,
      displayColor: MdColors.charcoal,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: MdColors.ivory,
      foregroundColor: MdColors.charcoal,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      centerTitle: false,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 15),
      hintStyle: const TextStyle(color: MdColors.muted, fontSize: 13),
      labelStyle: const TextStyle(color: MdColors.muted, fontSize: 13),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: MdColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: MdColors.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: MdColors.gold, width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: MdColors.error),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: MdColors.error, width: 1.5),
      ),
    ),
    dividerColor: MdColors.line,
    cardColor: Colors.white,
    snackBarTheme: SnackBarThemeData(
      backgroundColor: MdColors.charcoal,
      contentTextStyle: const TextStyle(color: Colors.white, fontSize: 13),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: MdColors.charcoal,
        foregroundColor: Colors.white,
        minimumSize: const Size(0, 50),
        textStyle: const TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          letterSpacing: 1.2,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: MdColors.charcoal,
        minimumSize: const Size(0, 50),
        side: const BorderSide(color: MdColors.charcoal),
        textStyle: const TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          letterSpacing: 1.2,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
      ),
    ),
    chipTheme: base.chipTheme.copyWith(
      backgroundColor: Colors.white,
      selectedColor: MdColors.charcoal,
      labelStyle: const TextStyle(
        fontSize: 11,
        fontWeight: FontWeight.w600,
        letterSpacing: 0.3,
      ),
      secondaryLabelStyle: const TextStyle(
        color: MdColors.roseDeep,
        fontSize: 11,
      ),
      side: const BorderSide(color: MdColors.line),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    ),
  );
}

TextStyle serifStyle({
  double size = 32,
  FontWeight weight = FontWeight.w600,
  Color color = MdColors.charcoal,
  double? height,
  FontStyle style = FontStyle.normal,
}) =>
    TextStyle(
      fontFamily: 'CormorantGaramond',
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
      fontStyle: style,
    );

TextStyle labelStyle({
  double size = 10,
  Color color = MdColors.goldDeep,
  FontWeight weight = FontWeight.w700,
}) =>
    TextStyle(
      fontSize: size,
      color: color,
      fontWeight: weight,
      letterSpacing: 2.1,
    );

extension MdContext on BuildContext {
  double get width => MediaQuery.sizeOf(this).width;
  bool get isCompact => MediaQuery.sizeOf(this).width < 390;
}
