import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/services.dart' show rootBundle;
import 'package:material_ui/material_ui.dart';

import 'beauty_salon_engine.dart';

const Size salonCharacterCanvas = Size(440, 870);

/// Personaje vectorial del salón. Se usa tanto en el escenario jugable como
/// en la comparación antes/después de la pantalla de resultados.
class SalonCharacterArt extends StatefulWidget {
  final ClientDefinition client;
  final SalonLook look;
  final SalonTreatment treatment;
  final SalonStage stage;
  final HairStep activeHairStep;
  final FacialStep activeFacialStep;
  final Map<MakeupTool, double> makeupCoverage;
  final bool before;
  final bool zoomed;

  const SalonCharacterArt({
    super.key,
    required this.client,
    required this.look,
    required this.treatment,
    this.stage = SalonStage.reveal,
    this.activeHairStep = HairStep.wet,
    this.activeFacialStep = FacialStep.cleanse,
    this.makeupCoverage = const {},
    this.before = false,
    this.zoomed = false,
  });

  @override
  State<SalonCharacterArt> createState() => _SalonCharacterArtState();
}

class _SalonCharacterArtState extends State<SalonCharacterArt> {
  ui.Image? _referenceImage;
  bool _referenceLoadFailed = false;
  int _loadGeneration = 0;

  @override
  void initState() {
    super.initState();
    _loadReferenceImage();
  }

  @override
  void didUpdateWidget(covariant SalonCharacterArt oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.client.id != widget.client.id) {
      _referenceImage?.dispose();
      _referenceImage = null;
      _referenceLoadFailed = false;
      _loadReferenceImage();
    }
  }

  Future<void> _loadReferenceImage() async {
    final generation = ++_loadGeneration;
    // Valentina is drawn directly in 2D from the game's salon character art.
    if (widget.client.id == 'valentina') return;
    try {
      final data = await rootBundle.load(
        'assets/images/beauty_salon_reference.png',
      );
      final codec = await ui.instantiateImageCodec(
        data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes),
      );
      final frame = await codec.getNextFrame();
      codec.dispose();
      if (!mounted || generation != _loadGeneration) {
        frame.image.dispose();
        return;
      }
      setState(() => _referenceImage = frame.image);
    } catch (error, stackTrace) {
      if (mounted) setState(() => _referenceLoadFailed = true);
      FlutterError.reportError(
        FlutterErrorDetails(
          exception: error,
          stack: stackTrace,
          library: 'Beauty Salon',
          context: ErrorDescription('loading the required doll artwork'),
        ),
      );
    }
  }

  @override
  void dispose() {
    _loadGeneration++;
    _referenceImage?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_referenceLoadFailed) {
      return const Center(
        child: Text('No se pudo cargar la imagen de la clienta.'),
      );
    }
    return RepaintBoundary(
      child: CustomPaint(
        painter: SalonCharacterPainter(
          client: widget.client,
          look: widget.look,
          treatment: widget.treatment,
          stage: widget.stage,
          activeFacialStep: widget.activeFacialStep,
          makeupCoverage: widget.makeupCoverage,
          before: widget.before,
          camera: SalonCharacterCamera.forStage(widget.stage),
          referenceImage: _referenceImage,
        ),
        child: const SizedBox.expand(),
      ),
    );
  }
}

class SalonCharacterCamera {
  final double zoom;
  final Offset focus;

  const SalonCharacterCamera(this.zoom, this.focus);

  static SalonCharacterCamera forStage(SalonStage stage) => switch (stage) {
        _ => const SalonCharacterCamera(1.25, Offset(220, 435)),
      };

  double baseScale(Size size) => math.min(
      size.width / salonCharacterCanvas.width,
      size.height / salonCharacterCanvas.height);

  Offset toNormalized(Offset local, Size size) {
    final scale = baseScale(size) * zoom;
    final center = Offset(size.width / 2, size.height / 2);
    return (local - center) / scale + focus;
  }

  Offset fromNormalized(Offset normalized, Size size) {
    final scale = baseScale(size) * zoom;
    final center = Offset(size.width / 2, size.height / 2);
    return (normalized - focus) * scale + center;
  }
}

class SalonCharacterPainter extends CustomPainter {
  final ClientDefinition client;
  final SalonLook look;
  final SalonTreatment treatment;
  final SalonStage stage;
  final FacialStep activeFacialStep;
  final Map<MakeupTool, double> makeupCoverage;
  final bool before;
  final SalonCharacterCamera camera;
  final ui.Image? referenceImage;

  SalonCharacterPainter({
    required this.client,
    required this.look,
    required this.treatment,
    required this.stage,
    required this.activeFacialStep,
    required this.makeupCoverage,
    required this.before,
    required this.camera,
    required this.referenceImage,
  });

  HairColorOption get _hairColor => findHairColor(look.hairColorId);

  @override
  void paint(Canvas canvas, Size size) {
    if (client.id == 'valentina') {
      _paintValentina(canvas, size);
      return;
    }
    final image = referenceImage;
    if (image == null) return;

    final scale = camera.baseScale(size) * camera.zoom;
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    canvas.scale(scale);
    canvas.translate(-camera.focus.dx, -camera.focus.dy);

    // The supplied portrait is the character art; the canvas only crops it
    // uniformly at the neckline and never reconstructs its silhouette.
    final cropX = client.skinToneId == 'honey' || client.skinToneId == 'caramel'
        ? 256.0
        : 0.0;
    canvas.drawImageRect(
      image,
      Rect.fromLTWH(cropX, 0, 256, 390),
      const Rect.fromLTWH(0, 90, 440, 670.3125),
      Paint()..filterQuality = FilterQuality.high,
    );
    if (!before && stage == SalonStage.hair) {
      _drawShampooFoam(canvas, cropX);
    }
    if (!before) _drawReferenceMakeup(canvas, cropX);
    canvas.restore();
  }

  @override
  bool shouldRepaint(SalonCharacterPainter oldDelegate) => true;

  void _paintValentina(Canvas canvas, Size size) {
    final scale = camera.baseScale(size) * camera.zoom;
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    canvas.scale(scale);
    canvas.translate(-camera.focus.dx, -camera.focus.dy);

    _drawValentinaHairBack(canvas);
    _drawValentinaHairCurtain(canvas);
    _drawValentinaSideLocks(canvas);
    _drawValentinaNeckAndCape(canvas);
    _drawValentinaEars(canvas);
    _drawValentinaFace(canvas);
    if (!before &&
        stage == SalonStage.facial &&
        (activeFacialStep == FacialStep.mask ||
            activeFacialStep == FacialStep.maskRinse)) {
      _drawValentinaMask(canvas);
    }
    _drawValentinaHairFringe(canvas);
    _drawValentinaFeatures(canvas);
    _drawValentinaHairHighlights(canvas);
    if (!before &&
        stage == SalonStage.facial &&
        activeFacialStep == FacialStep.extract) {
      _drawValentinaBlemishes(canvas);
    }
    if (!before) {
      _drawValentinaMakeup(canvas);
      if (stage == SalonStage.hair) _drawValentinaFoam(canvas);
    }
    canvas.restore();
  }

  void _drawValentinaBlemishes(Canvas canvas) {
    for (final point in blemishPoints) {
      if (treatment.removedBlemishes.contains(point.id)) continue;
      final center = Offset(point.x, point.y);
      canvas.drawCircle(
        center,
        point.size * 1.65,
        Paint()..color = const Color(0xFFF28DA0).withValues(alpha: .22),
      );
      canvas.drawCircle(
        center,
        point.size,
        Paint()..color = const Color(0xFFE8758D),
      );
      canvas.drawCircle(
        center + const Offset(-1.2, -1.2),
        point.size * .28,
        Paint()..color = const Color(0xFFFFE2E7),
      );
    }
  }

  Path get _valentinaFacePath => Path()
    ..moveTo(121, 285)
    ..cubicTo(137, 246, 176, 224, 220, 222)
    ..cubicTo(280, 219, 326, 258, 342, 316)
    ..cubicTo(360, 380, 338, 471, 302, 526)
    ..cubicTo(278, 562, 245, 585, 220, 587)
    ..cubicTo(192, 585, 160, 561, 138, 525)
    ..cubicTo(105, 471, 84, 386, 99, 322)
    ..cubicTo(103, 306, 111, 294, 121, 285)
    ..close();

  void _drawValentinaHairBack(Canvas canvas) {
    final hair = Path()
      ..moveTo(218, 208)
      ..cubicTo(145, 204, 82, 239, 63, 306)
      ..cubicTo(45, 373, 58, 467, 50, 650)
      ..lineTo(20, 870)
      ..lineTo(110, 870)
      ..lineTo(111, 650)
      ..cubicTo(115, 574, 120, 503, 129, 430)
      ..cubicTo(144, 389, 175, 358, 214, 351)
      ..cubicTo(250, 345, 296, 379, 321, 431)
      ..cubicTo(342, 493, 349, 572, 357, 650)
      ..lineTo(330, 870)
      ..lineTo(420, 870)
      ..lineTo(402, 650)
      ..cubicTo(394, 516, 392, 407, 380, 315)
      ..cubicTo(367, 242, 305, 207, 218, 208)
      ..close();
    final sideShade = Paint()
      ..shader = LinearGradient(
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
        colors: [_hairColor.dark, _hairColor.color, _hairColor.dark],
        stops: const [0, .48, 1],
      ).createShader(const Rect.fromLTWH(50, 300, 350, 350));
    canvas.drawPath(hair, sideShade);

    // Broad, soft sheen adds illustrated depth while following the fixed
    // hair silhouette, so changing shades never shifts the character.
    final sheen = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [
          _hairColor.light.withValues(alpha: .55),
          _hairColor.color.withValues(alpha: .05),
          _hairColor.dark.withValues(alpha: .28),
        ],
        stops: const [0, .42, 1],
      ).createShader(const Rect.fromLTWH(70, 215, 320, 420));
    canvas.drawPath(hair, sheen);
  }

  void _drawValentinaSideLocks(Canvas canvas) {
    final leftLock = Path()
      ..moveTo(111, 382)
      ..cubicTo(107, 453, 112, 521, 109, 590)
      ..cubicTo(107, 646, 100, 714, 91, 870)
      ..lineTo(119, 870)
      ..cubicTo(128, 765, 132, 682, 129, 596)
      ..cubicTo(127, 520, 124, 449, 130, 408)
      ..close();
    final rightLock = Path()
      ..moveTo(306, 400)
      ..cubicTo(330, 455, 322, 525, 314, 590)
      ..cubicTo(307, 672, 321, 776, 338, 870)
      ..lineTo(390, 870)
      ..cubicTo(380, 745, 370, 640, 367, 574)
      ..cubicTo(365, 510, 364, 452, 349, 406)
      ..close();
    final paint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
        colors: [_hairColor.dark, _hairColor.color, _hairColor.dark],
        stops: const [0, .48, 1],
      ).createShader(const Rect.fromLTWH(90, 390, 290, 480));
    canvas.drawPath(leftLock, paint);
    canvas.drawPath(rightLock, paint);
    final gloss = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.2
      ..strokeCap = StrokeCap.round
      ..color = _hairColor.light.withValues(alpha: .48);
    canvas.drawPath(
      Path()
        ..moveTo(119, 450)
        ..cubicTo(119, 566, 117, 679, 105, 820),
      gloss,
    );
    canvas.drawPath(
      Path()
        ..moveTo(340, 450)
        ..cubicTo(342, 570, 347, 684, 361, 822),
      gloss,
    );
  }

  void _drawValentinaHairCurtain(Canvas canvas) {
    final curtain = Path()
      ..moveTo(126, 485)
      ..cubicTo(111, 568, 86, 704, 52, 870)
      ..lineTo(392, 870)
      ..cubicTo(371, 720, 347, 575, 314, 485)
      ..cubicTo(269, 534, 177, 534, 126, 485)
      ..close();
    canvas.drawPath(
      curtain,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
          colors: [_hairColor.dark, _hairColor.color, _hairColor.dark],
          stops: const [0, .5, 1],
        ).createShader(const Rect.fromLTWH(95, 485, 249, 385)),
    );
    final strand = Paint()
      ..color = _hairColor.light.withValues(alpha: .32)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(
      Path()
        ..moveTo(150, 552)
        ..cubicTo(146, 658, 133, 749, 117, 845),
      strand,
    );
    canvas.drawPath(
      Path()
        ..moveTo(290, 552)
        ..cubicTo(296, 665, 311, 758, 327, 846),
      strand,
    );
  }

  void _drawValentinaNeckAndCape(Canvas canvas) {
    final neck = Path()
      ..moveTo(177, 518)
      ..lineTo(264, 518)
      ..lineTo(278, 616)
      ..cubicTo(260, 636, 181, 636, 163, 616)
      ..close();
    canvas.drawPath(neck, Paint()..color = const Color(0xFFF0C2A8));
    canvas.drawPath(
      neck,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFFD9A58F),
    );

    final cape = Path()
      ..moveTo(177, 586)
      ..cubicTo(159, 598, 146, 619, 137, 650)
      ..lineTo(306, 650)
      ..cubicTo(296, 619, 282, 598, 264, 586)
      ..cubicTo(240, 601, 201, 601, 177, 586)
      ..close();
    canvas.drawPath(cape, Paint()..color = const Color(0xFFF8F4F2));
    canvas.drawPath(
      cape,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFFE4D9D6),
    );
  }

  void _drawValentinaEars(Canvas canvas) {
    final earPaint = Paint()..color = const Color(0xFFF0C2A8);
    final innerPaint = Paint()..color = const Color(0xFFE7AFA0);
    canvas.drawOval(const Rect.fromLTWH(78, 354, 44, 112), earPaint);
    canvas.drawOval(const Rect.fromLTWH(320, 354, 44, 112), earPaint);
    canvas.drawOval(const Rect.fromLTWH(91, 388, 17, 49), innerPaint);
    canvas.drawOval(const Rect.fromLTWH(334, 388, 17, 49), innerPaint);
  }

  void _drawValentinaFace(Canvas canvas) {
    final face = _valentinaFacePath;
    final foundation = findMakeup(look.foundationId, foundations);
    final foundationProgress =
        (makeupCoverage[MakeupTool.foundation] ?? 0).clamp(0.0, 1.0);
    Color foundationTone(Color base) => foundation == null
        ? base
        : Color.lerp(base, foundation.color, foundationProgress * .42)!;
    canvas.drawPath(
      face,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            foundationTone(const Color(0xFFF7D5BE)),
            foundationTone(const Color(0xFFF2C8AE)),
            foundationTone(const Color(0xFFE8B99F)),
          ],
        ).createShader(const Rect.fromLTWH(85, 220, 280, 370)),
    );
    canvas.drawPath(
      face,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFFD9A48E),
    );

    canvas.drawOval(
      const Rect.fromLTWH(208, 435, 24, 48),
      Paint()..color = const Color(0xFFFFE1CB).withValues(alpha: .4),
    );
  }

  void _drawValentinaHairFringe(Canvas canvas) {
    final fringe = _valentinaHairFringePath;
    canvas.drawPath(
      fringe,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [_hairColor.dark, _hairColor.light, _hairColor.color],
          stops: const [0, .4, 1],
        ).createShader(const Rect.fromLTWH(78, 205, 305, 190)),
    );
    canvas.drawPath(
      fringe,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = _hairColor.dark,
    );
  }

  Path get _valentinaHairFringePath => Path()
    ..moveTo(79, 352)
    ..cubicTo(79, 263, 133, 211, 215, 207)
    ..cubicTo(293, 203, 352, 252, 372, 322)
    ..cubicTo(380, 349, 382, 381, 380, 407)
    ..cubicTo(357, 368, 327, 338, 286, 315)
    ..cubicTo(277, 344, 265, 376, 242, 390)
    ..cubicTo(221, 374, 204, 344, 198, 307)
    ..cubicTo(166, 334, 125, 362, 82, 393)
    ..close();

  void _drawValentinaFeatures(Canvas canvas) {
    final browPaint = Paint()
      ..color = const Color(0xFF49332C)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.2
      ..strokeCap = StrokeCap.round;
    final leftBrow = Path()
      ..moveTo(130, 383)
      ..quadraticBezierTo(161, 363, 194, 381);
    final rightBrow = Path()
      ..moveTo(247, 381)
      ..quadraticBezierTo(280, 363, 311, 383);
    canvas.drawPath(leftBrow, browPaint);
    canvas.drawPath(rightBrow, browPaint);

    _drawDollEye(canvas, const Offset(168, 418));
    _drawDollEye(canvas, const Offset(272, 418));

    final nose = Path()
      ..moveTo(220, 429)
      ..cubicTo(217, 451, 206, 468, 212, 476)
      ..quadraticBezierTo(220, 482, 230, 475);
    canvas.drawPath(
      nose,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFFD39B88).withValues(alpha: .7),
    );
    canvas.drawCircle(
      const Offset(213, 475),
      2.2,
      Paint()..color = const Color(0xFFB77C70),
    );
    canvas.drawCircle(
      const Offset(228, 475),
      2.2,
      Paint()..color = const Color(0xFFB77C70),
    );

    final lips = Path()
      ..moveTo(194, 507)
      ..quadraticBezierTo(207, 495, 220, 502)
      ..quadraticBezierTo(235, 494, 248, 507)
      ..quadraticBezierTo(236, 525, 220, 524)
      ..quadraticBezierTo(203, 524, 194, 507)
      ..close();
    canvas.drawPath(lips, Paint()..color = const Color(0xFFC56F7B));
    canvas.drawPath(
      lips,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.8
        ..color = const Color(0xFF8F4B58),
    );
    canvas.drawLine(
      const Offset(198, 507),
      const Offset(243, 507),
      Paint()
        ..strokeWidth = 1.2
        ..color = const Color(0xFF8F4B58),
    );
  }

  void _drawDollEye(Canvas canvas, Offset center) {
    final eye = Path()
      ..moveTo(center.dx - 28, center.dy)
      ..quadraticBezierTo(center.dx, center.dy - 25, center.dx + 29, center.dy)
      ..quadraticBezierTo(center.dx, center.dy + 18, center.dx - 28, center.dy)
      ..close();
    canvas.drawPath(eye, Paint()..color = const Color(0xFFFFF9F3));
    canvas.drawPath(
      eye,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFF5A4841),
    );
    canvas.drawCircle(
      center,
      12.5,
      Paint()..color = const Color(0xFF678C82),
    );
    canvas.drawCircle(
      center,
      6.2,
      Paint()..color = const Color(0xFF24332F),
    );
    canvas.drawCircle(
      center + const Offset(-3, -4),
      2.4,
      Paint()..color = Colors.white,
    );
    final lash = Paint()
      ..color = const Color(0xFF47352E)
      ..strokeWidth = 2.3
      ..strokeCap = StrokeCap.round;
    for (var i = -1; i <= 1; i++) {
      final x = center.dx + i * 13;
      canvas.drawLine(
          Offset(x, center.dy - 13), Offset(x - 3, center.dy - 20), lash);
    }
  }

  void _drawValentinaHairHighlights(Canvas canvas) {
    final highlight = Paint()
      ..color = _hairColor.light.withValues(alpha: .78)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.2
      ..strokeCap = StrokeCap.round;
    final streaks = [
      Path()
        ..moveTo(112, 336)
        ..cubicTo(128, 288, 163, 251, 205, 235),
      Path()
        ..moveTo(92, 424)
        ..cubicTo(91, 488, 84, 565, 77, 631),
      Path()
        ..moveTo(348, 427)
        ..cubicTo(355, 495, 363, 565, 370, 632),
    ];
    for (final streak in streaks) {
      canvas.drawPath(streak, highlight);
    }

    final fineHighlight = Paint()
      ..color = _hairColor.light.withValues(alpha: .42)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(
      Path()
        ..moveTo(124, 327)
        ..cubicTo(143, 286, 174, 258, 202, 246),
      fineHighlight,
    );
    canvas.drawPath(
      Path()
        ..moveTo(101, 450)
        ..cubicTo(104, 511, 96, 570, 88, 618),
      fineHighlight,
    );
    canvas.drawPath(
      Path()
        ..moveTo(340, 450)
        ..cubicTo(345, 507, 354, 567, 362, 619),
      fineHighlight,
    );
  }

  void _drawValentinaMakeup(Canvas canvas) {
    canvas.save();
    canvas.clipPath(_valentinaFacePath);
    // Foundation is blended into the face base in _drawValentinaFace so it
    // cannot tint hair, eyes, or lips here.

    final blush = findMakeup(look.blushId, blushes);
    final blushProgress =
        (makeupCoverage[MakeupTool.blush] ?? 0).clamp(0.0, 1.0);
    if (blush != null && blushProgress > 0) {
      for (final cheekPath in _valentinaCheekPaths) {
        canvas.drawPath(
          cheekPath,
          Paint()
            ..color = blush.color.withValues(alpha: .58 * blushProgress)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 7),
        );
      }
    }
    final lipstick = findMakeup(look.lipstickId, lipsticks);
    final lipProgress =
        (makeupCoverage[MakeupTool.lipstick] ?? 0).clamp(0.0, 1.0);
    if (lipstick != null && lipProgress > 0) {
      final lips = Path()
        ..moveTo(194, 507)
        ..quadraticBezierTo(207, 495, 220, 502)
        ..quadraticBezierTo(235, 494, 248, 507)
        ..quadraticBezierTo(236, 525, 220, 524)
        ..quadraticBezierTo(203, 524, 194, 507)
        ..close();
      canvas.drawPath(
        lips,
        Paint()..color = lipstick.color.withValues(alpha: .96 * lipProgress),
      );
    }
    final shadow = findMakeup(look.eyeshadowId, eyeshadows);
    final shadowProgress =
        (makeupCoverage[MakeupTool.eyeshadow] ?? 0).clamp(0.0, 1.0);
    if (shadow != null && shadowProgress > 0) {
      for (final lid in _valentinaEyeshadowPaths) {
        canvas.drawPath(
          lid,
          Paint()
            ..color = shadow.color.withValues(alpha: .68 * shadowProgress)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3.5),
        );
        canvas.drawPath(
          lid,
          Paint()..color = shadow.color.withValues(alpha: .42 * shadowProgress),
        );
      }
    }

    final eyeliner = eyeliners.firstWhere(
      (option) => option.id == look.eyelinerId,
      orElse: () => eyeliners.first,
    );
    final linerProgress =
        (makeupCoverage[MakeupTool.eyeliner] ?? 0).clamp(0.0, 1.0);
    if (look.eyelinerId != null &&
        eyeliner.type != 'none' &&
        linerProgress > 0) {
      final liner = Paint()
        ..color = eyeliner.color.withValues(alpha: linerProgress)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..strokeCap = StrokeCap.round;
      for (final path in _valentinaEyelinerPaths) {
        canvas.drawPath(path, liner);
      }
    }

    final mascara = mascaras.firstWhere(
      (option) => option.id == look.mascaraId,
      orElse: () => mascaras.first,
    );
    final mascaraProgress =
        (makeupCoverage[MakeupTool.mascara] ?? 0).clamp(0.0, 1.0);
    if (look.mascaraId != null &&
        mascara.type != 'none' &&
        mascaraProgress > 0) {
      final lash = Paint()
        ..color = const Color(0xFF38262B).withValues(alpha: mascaraProgress)
        ..strokeWidth = (mascara.type == 'drama' ? 3.1 : 2.3) * mascaraProgress
        ..strokeCap = StrokeCap.round;
      for (final x in const <double>[150, 162, 174, 186, 254, 266, 278, 290]) {
        final centerX = x < 220 ? 168.0 : 272.0;
        canvas.drawLine(
          Offset(x, 408),
          Offset(x + (x < centerX ? -4 : 4),
              397 - (mascara.type == 'volume' ? 3 : 0)),
          lash,
        );
      }
    }

    final highlight = findMakeup(look.highlightId, highlights);
    final highlightProgress =
        (makeupCoverage[MakeupTool.highlight] ?? 0).clamp(0.0, 1.0);
    if (highlight != null && highlightProgress > 0) {
      final glowPaint = Paint()
        ..color = highlight.color.withValues(alpha: .5 * highlightProgress)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 7);
      for (final center in const [
        Offset(147, 420),
        Offset(293, 420),
        Offset(220, 460)
      ]) {
        canvas.drawCircle(center, 6, glowPaint);
      }
    }
    canvas.restore();
  }

  List<Path> get _valentinaCheekPaths => [
        Path()
          ..moveTo(112, 436)
          ..cubicTo(130, 423, 155, 425, 176, 438)
          ..cubicTo(164, 453, 139, 460, 119, 450)
          ..close(),
        Path()
          ..moveTo(264, 438)
          ..cubicTo(285, 425, 310, 423, 328, 436)
          ..lineTo(321, 450)
          ..cubicTo(301, 460, 276, 453, 264, 438)
          ..close(),
      ];

  List<Path> get _valentinaEyeshadowPaths => [
        Path()
          ..moveTo(138, 411)
          ..cubicTo(150, 393, 181, 391, 198, 407)
          ..cubicTo(183, 403, 153, 402, 138, 411)
          ..close(),
        Path()
          ..moveTo(242, 407)
          ..cubicTo(259, 391, 290, 393, 302, 411)
          ..cubicTo(287, 402, 257, 403, 242, 407)
          ..close(),
      ];

  List<Path> get _valentinaEyelinerPaths => [
        Path()
          ..moveTo(140, 418)
          ..quadraticBezierTo(168, 395, 197, 418)
          ..lineTo(204, 412),
        Path()
          ..moveTo(243, 418)
          ..quadraticBezierTo(272, 395, 300, 418)
          ..lineTo(306, 412),
      ];

  void _drawValentinaMask(Canvas canvas) {
    final coverage = (treatment.face[FacialStep.mask] ?? 0).clamp(0.0, 1.0);
    final rinse = (treatment.face[FacialStep.maskRinse] ?? 0).clamp(0.0, 1.0);
    final opacity =
        activeFacialStep == FacialStep.mask ? coverage * .8 : (1 - rinse) * .8;
    if (opacity <= 0) return;

    final option = findMask(treatment.maskId);
    var maskArea = _valentinaFacePath;
    for (final eye in const [Offset(168, 418), Offset(272, 418)]) {
      maskArea = Path.combine(
        PathOperation.difference,
        maskArea,
        Path()..addOval(Rect.fromCenter(center: eye, width: 72, height: 46)),
      );
    }
    maskArea = Path.combine(
      PathOperation.difference,
      maskArea,
      Path()..addOval(const Rect.fromLTWH(184, 493, 72, 42)),
    );
    canvas.drawPath(
      maskArea,
      Paint()..color = option.color.withValues(alpha: opacity),
    );
    canvas.drawPath(
      maskArea,
      Paint()
        ..shader = RadialGradient(
          colors: [
            option.glow.withValues(alpha: opacity * .48),
            Colors.transparent
          ],
        ).createShader(const Rect.fromLTWH(110, 320, 220, 230)),
    );
  }

  void _drawValentinaFoam(Canvas canvas) {
    final opacity = shampooFoamOpacityFor(treatment);
    if (opacity <= 0) return;
    const scalpBubbles = [
      (Offset(216, 272), 8.0),
      (Offset(130, 299), 11.0),
      (Offset(120, 334), 11.0),
      (Offset(184, 351), 16.0),
      (Offset(291, 317), 11.0),
      (Offset(344, 361), 13.0),
      (Offset(355, 290), 7.0),
    ];
    canvas.save();
    canvas.clipPath(_valentinaHairFringePath);
    _drawFoamBubbles(canvas, scalpBubbles, opacity);
    canvas.restore();

    const sideBubbles = [
      (Offset(66, 445), 8.0),
      (Offset(68, 512), 11.0),
      (Offset(67, 584), 9.0),
      (Offset(70, 655), 12.0),
      (Offset(74, 725), 9.0),
      (Offset(385, 445), 8.0),
      (Offset(385, 512), 11.0),
      (Offset(385, 584), 9.0),
      (Offset(385, 655), 12.0),
      (Offset(385, 725), 9.0),
    ];
    canvas.save();
    final sideHair = Path()
      ..addRect(const Rect.fromLTWH(48, 400, 40, 410))
      ..addRect(const Rect.fromLTWH(366, 400, 48, 410));
    canvas.clipPath(sideHair);
    _drawFoamBubbles(canvas, sideBubbles, opacity);
    canvas.restore();
  }

  void _drawFoamBubbles(
    Canvas canvas,
    List<(Offset, double)> bubbles,
    double opacity,
  ) {
    for (final (center, radius) in bubbles) {
      canvas.drawCircle(
        center,
        radius,
        Paint()..color = Colors.white.withValues(alpha: .82 * opacity),
      );
      canvas.drawCircle(
        center + Offset(-radius * .28, -radius * .3),
        radius * .26,
        Paint()..color = Colors.white.withValues(alpha: .95 * opacity),
      );
    }
  }

  void _drawShampooFoam(Canvas canvas, double cropX) {
    final foam = shampooFoamOpacityFor(treatment);
    if (foam <= 0) return;

    const scale = 440 / 256;
    canvas.save();
    canvas.translate(0, 90);
    canvas.scale(scale);
    canvas.translate(-cropX, 0);

    final hairOnly = Path()
      ..moveTo(cropX, 164)
      ..cubicTo(cropX + 5, 68, cropX + 51, 3, cropX + 128, 0)
      ..cubicTo(cropX + 207, 1, cropX + 250, 63, cropX + 256, 164)
      ..lineTo(cropX + 216, 124)
      ..cubicTo(cropX + 186, 65, cropX + 76, 52, cropX + 39, 132)
      ..close()
      ..addRect(Rect.fromLTWH(cropX, 120, 34, 255))
      ..addRect(Rect.fromLTWH(cropX + 222, 120, 34, 255));
    canvas.clipPath(hairOnly);

    final points = cropX == 0
        ? const [
            (Offset(18, 72), 6.0),
            (Offset(118, 27), 7.0),
            (Offset(179, 42), 6.0),
            (Offset(13, 154), 7.0),
            (Offset(18, 232), 6.5),
            (Offset(238, 163), 7.0),
            (Offset(238, 240), 6.0),
            (Offset(21, 315), 6.5),
          ]
        : const [
            (Offset(274, 72), 6.0),
            (Offset(374, 27), 7.0),
            (Offset(435, 42), 6.0),
            (Offset(269, 154), 7.0),
            (Offset(274, 232), 6.5),
            (Offset(494, 163), 7.0),
            (Offset(494, 240), 6.0),
            (Offset(277, 315), 6.5),
          ];
    for (final (center, radius) in points) {
      canvas.drawCircle(
        center,
        radius,
        Paint()..color = const Color(0xFFFDFEFF).withValues(alpha: .78 * foam),
      );
      canvas.drawCircle(
        center + Offset(-radius * .28, -radius * .3),
        radius * .25,
        Paint()..color = Colors.white.withValues(alpha: .92 * foam),
      );
    }
    canvas.restore();
  }

  void _drawReferenceMakeup(Canvas canvas, double cropX) {
    const scale = 440 / 256;
    canvas.save();
    canvas.translate(0, 90);
    canvas.scale(scale);
    canvas.translate(-cropX, 0);

    final leftPortrait = cropX == 0;
    final eyeLeft =
        leftPortrait ? const Offset(77, 177) : const Offset(331, 187);
    final eyeRight =
        leftPortrait ? const Offset(174, 177) : const Offset(418, 187);
    final cheekLeft =
        leftPortrait ? const Offset(76, 227) : const Offset(331, 229);
    final cheekRight =
        leftPortrait ? const Offset(184, 227) : const Offset(420, 229);
    final mouth =
        leftPortrait ? const Offset(129, 268) : const Offset(374, 270);

    final face = Path()
      ..moveTo(leftPortrait ? 48 : 286, leftPortrait ? 133 : 156)
      ..cubicTo(
          leftPortrait ? 48 : 284,
          leftPortrait ? 90 : 119,
          leftPortrait ? 83 : 319,
          leftPortrait ? 64 : 111,
          leftPortrait ? 128 : 375,
          leftPortrait ? 62 : 112)
      ..cubicTo(
          leftPortrait ? 178 : 432,
          leftPortrait ? 61 : 111,
          leftPortrait ? 211 : 459,
          leftPortrait ? 96 : 133,
          leftPortrait ? 211 : 462,
          leftPortrait ? 145 : 176)
      ..cubicTo(
          leftPortrait ? 213 : 463,
          leftPortrait ? 220 : 232,
          leftPortrait ? 181 : 433,
          leftPortrait ? 278 : 285,
          leftPortrait ? 148 : 405,
          leftPortrait ? 300 : 303)
      ..cubicTo(
          leftPortrait ? 128 : 374,
          leftPortrait ? 314 : 315,
          leftPortrait ? 106 : 343,
          leftPortrait ? 308 : 302,
          leftPortrait ? 88 : 317,
          leftPortrait ? 293 : 282)
      ..cubicTo(
          leftPortrait ? 57 : 291,
          leftPortrait ? 260 : 236,
          leftPortrait ? 48 : 286,
          leftPortrait ? 198 : 197,
          leftPortrait ? 48 : 286,
          leftPortrait ? 133 : 156)
      ..close();

    final foundation = findMakeup(look.foundationId, foundations);
    final foundationProgress =
        (makeupCoverage[MakeupTool.foundation] ?? 0).clamp(0.0, 1.0);
    if (foundation != null && foundationProgress > 0) {
      canvas.save();
      canvas.clipPath(face);
      canvas.drawPath(
        face,
        Paint()
          ..color =
              foundation.color.withValues(alpha: .16 * foundationProgress),
      );
      canvas.restore();
    }

    final shadow = findMakeup(look.eyeshadowId, eyeshadows);
    final shadowProgress =
        (makeupCoverage[MakeupTool.eyeshadow] ?? 0).clamp(0.0, 1.0);
    if (shadow != null && shadowProgress > 0) {
      final paint = Paint()
        ..color = shadow.color.withValues(alpha: .72 * shadowProgress);
      for (final eye in [eyeLeft, eyeRight]) {
        canvas.drawOval(
          Rect.fromCenter(
            center: Offset(eye.dx, eye.dy - 13),
            width: 44,
            height: 13,
          ),
          paint,
        );
      }
    }

    final blush = findMakeup(look.blushId, blushes);
    final blushProgress =
        (makeupCoverage[MakeupTool.blush] ?? 0).clamp(0.0, 1.0);
    if (blush != null && blushProgress > 0) {
      final paint = Paint()
        ..color = blush.color.withValues(alpha: .43 * blushProgress);
      for (final cheek in [cheekLeft, cheekRight]) {
        canvas.drawOval(
          Rect.fromCenter(center: cheek, width: 36, height: 17),
          paint,
        );
      }
    }

    final lipstick = findMakeup(look.lipstickId, lipsticks);
    final lipProgress =
        (makeupCoverage[MakeupTool.lipstick] ?? 0).clamp(0.0, 1.0);
    if (lipstick != null && lipProgress > 0) {
      final lip = Path()
        ..moveTo(mouth.dx - 21, mouth.dy)
        ..quadraticBezierTo(mouth.dx - 8, mouth.dy - 12, mouth.dx, mouth.dy - 4)
        ..quadraticBezierTo(
            mouth.dx + 9, mouth.dy - 12, mouth.dx + 21, mouth.dy)
        ..quadraticBezierTo(mouth.dx + 8, mouth.dy + 13, mouth.dx, mouth.dy + 9)
        ..quadraticBezierTo(
            mouth.dx - 10, mouth.dy + 13, mouth.dx - 21, mouth.dy)
        ..close();
      canvas.drawPath(
        lip,
        Paint()..color = lipstick.color.withValues(alpha: .82 * lipProgress),
      );
    }
    canvas.restore();
  }
}
