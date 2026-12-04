import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart' show HapticFeedback;
import 'package:material_ui/material_ui.dart';

import '../game/beauty_salon_character.dart';
import '../game/beauty_salon_engine.dart';

// ---------------------------------------------------------------------------
// Escenario jugable: salón, personaje, gestos y partículas.
// ---------------------------------------------------------------------------

class SalonStageView extends StatefulWidget {
  final ClientDefinition client;
  final SalonLook look;
  final SalonTreatment treatment;
  final SalonStage stage;
  final StageInteraction? activeInteraction;
  final HairStep activeHairStep;
  final FacialStep activeFacialStep;
  final Map<MakeupTool, double> makeupCoverage;
  final MakeupTool activeMakeupTool;
  final ValueChanged<double> onEffort;
  final ValueChanged<String> onBlemish;
  final bool showClientChip;

  const SalonStageView({
    super.key,
    required this.client,
    required this.look,
    required this.treatment,
    required this.stage,
    required this.activeInteraction,
    required this.activeHairStep,
    required this.activeFacialStep,
    required this.makeupCoverage,
    required this.activeMakeupTool,
    required this.onEffort,
    required this.onBlemish,
    this.showClientChip = true,
  });

  @override
  State<SalonStageView> createState() => _SalonStageViewState();
}

class _SalonStageViewState extends State<SalonStageView>
    with SingleTickerProviderStateMixin {
  final List<_Particle> _particles = <_Particle>[];
  late final AnimationController _clock;
  Timer? _holdTimer;
  Offset? _lastPoint;
  Offset? _lastScreenPoint;
  Offset? _toolPoint;
  Offset? _ripple;
  double _rippleLife = 0;
  double _toolTilt = 0;
  bool _holding = false;
  bool _toolVisible = false;
  Size _stageSize = Size.zero;

  SalonCharacterCamera get _camera =>
      SalonCharacterCamera.forStage(widget.stage);

  @override
  void initState() {
    super.initState();
    _clock = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat();
    _clock.addListener(_tickParticles);
  }

  @override
  void dispose() {
    _holdTimer?.cancel();
    _clock
      ..removeListener(_tickParticles)
      ..dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant SalonStageView oldWidget) {
    super.didUpdateWidget(oldWidget);
    final interactionChanged = oldWidget.client.id != widget.client.id ||
        oldWidget.stage != widget.stage ||
        oldWidget.activeHairStep != widget.activeHairStep ||
        oldWidget.activeFacialStep != widget.activeFacialStep ||
        oldWidget.activeMakeupTool != widget.activeMakeupTool;
    if (!interactionChanged) return;

    _holdTimer?.cancel();
    _holdTimer = null;
    _holding = false;
    _lastPoint = null;
    _lastScreenPoint = null;
    _toolPoint = null;
    _toolVisible = false;
    _ripple = null;
    _rippleLife = 0;
    _particles.clear();
  }

  void _tickParticles() {
    if (_ripple != null) {
      _rippleLife += .055;
      if (_rippleLife >= 1) _ripple = null;
    }
    if (_particles.isEmpty) return;
    var changed = false;
    for (final particle in _particles) {
      particle.life += .055;
      if (particle.life >= 1) changed = true;
    }
    _particles.removeWhere((particle) => particle.life >= 1);
    if (changed || _ripple != null) setState(() {});
  }

  void _onDown(PointerDownEvent event) {
    final interaction = widget.activeInteraction;
    if (interaction == null) return;
    _toolPoint = event.localPosition;
    _toolVisible = true;
    final normalized = _camera.toNormalized(event.localPosition, _stageSize);
    if (!_inside(normalized, interaction.target)) {
      setState(() {});
      return;
    }
    _lastPoint = normalized;
    _lastScreenPoint = event.localPosition;
    _ripple = normalized;
    _rippleLife = 0;
    final effect = interaction.effect;

    if (interaction.mode == SalonInteractionMode.tap) {
      if (widget.stage == SalonStage.facial &&
          widget.activeFacialStep == FacialStep.extract) {
        for (final point in blemishPoints) {
          final distance = (Offset(point.x, point.y) - normalized).distance;
          if (distance <= 20) {
            widget.onBlemish(point.id);
            _spawn(Offset(point.x, point.y), SalonEffect.sparkle, 8);
            HapticFeedback.selectionClick();
            setState(() {});
            return;
          }
        }
        return;
      }
      widget.onEffort(.035);
      _spawn(normalized, effect, 5);
      HapticFeedback.selectionClick();
      setState(() {});
      return;
    }

    _holding = true;
    widget.onEffort(.012);
    _spawn(normalized, effect, 4);
    HapticFeedback.selectionClick();
    _holdTimer?.cancel();
    _holdTimer = Timer.periodic(const Duration(milliseconds: 85), (_) {
      if (!_holding || _lastPoint == null) return;
      widget.onEffort(.0055);
      _spawn(_lastPoint!, effect, 1);
    });
    setState(() {});
  }

  void _onMove(PointerMoveEvent event) {
    final interaction = widget.activeInteraction;
    if (interaction == null) return;
    final cursorDistance =
        _toolPoint == null ? 0.0 : (event.localPosition - _toolPoint!).distance;
    if (_toolPoint != null && cursorDistance > .5) {
      final delta = event.localPosition - _toolPoint!;
      _toolTilt = (delta.dx / (delta.distance + 1)).clamp(-.8, .8).toDouble();
    }
    _toolPoint = event.localPosition;
    _toolVisible = true;
    final normalized = _camera.toNormalized(event.localPosition, _stageSize);
    if (_lastPoint == null) {
      if (_inside(normalized, interaction.target)) {
        _lastPoint = normalized;
        _lastScreenPoint = event.localPosition;
      }
      setState(() {});
      return;
    }
    if (!_inside(normalized, interaction.target)) {
      _lastPoint = null;
      setState(() {});
      return;
    }
    final screenDelta = _lastScreenPoint == null
        ? 0.0
        : (event.localPosition - _lastScreenPoint!).distance;
    _lastPoint = normalized;
    _lastScreenPoint = event.localPosition;
    if (interaction.mode != SalonInteractionMode.tap) {
      final effort = (screenDelta / 165).clamp(0.0, .09);
      if (effort > 0) {
        widget.onEffort(effort);
        if (math.Random().nextDouble() < .5) {
          _spawn(normalized, interaction.effect, 1);
        }
      }
    }
    setState(() {});
  }

  void _onUp(PointerUpEvent event) {
    _stopHolding();
    setState(() => _toolVisible = false);
  }

  void _onCancel(PointerCancelEvent event) {
    _stopHolding();
    setState(() => _toolVisible = false);
  }

  void _stopHolding() {
    _holding = false;
    _lastPoint = null;
    _lastScreenPoint = null;
    _holdTimer?.cancel();
    _holdTimer = null;
  }

  bool _inside(Offset point, SalonTarget target) {
    if (target == SalonTarget.hair) {
      return point.dx > 58 && point.dx < 382 && point.dy > 48 && point.dy < 566;
    }
    return point.dx > 98 && point.dx < 342 && point.dy > 250 && point.dy < 600;
  }

  void _spawn(Offset normalized, SalonEffect effect, int count) {
    final random = math.Random();
    for (var i = 0; i < count; i++) {
      final angle = random.nextDouble() * math.pi * 2;
      final speed = 8 + random.nextDouble() * 28;
      _particles.add(
        _Particle(
          position: normalized,
          velocity: Offset(math.cos(angle) * speed, math.sin(angle) * speed),
          life: 0,
          effect: effect,
          size: 4 + random.nextDouble() * 7,
          seed: random.nextDouble(),
        ),
      );
    }
    if (_particles.length > 90) {
      _particles.removeRange(0, _particles.length - 90);
    }
  }

  double get _progress {
    final interaction = widget.activeInteraction;
    if (interaction == null) return 0;
    if (widget.stage == SalonStage.hair) {
      return (widget.treatment.hair[widget.activeHairStep] ?? 0).clamp(0, 100);
    }
    if (widget.stage == SalonStage.facial) {
      if (widget.activeFacialStep == FacialStep.extract) {
        return (widget.treatment.removedBlemishes.length /
                blemishPoints.length *
                100)
            .clamp(0, 100);
      }
      return (widget.treatment.face[widget.activeFacialStep] ?? 0)
          .clamp(0, 100);
    }
    if (widget.stage == SalonStage.makeup) {
      return ((widget.makeupCoverage[widget.activeMakeupTool] ?? 0) * 100)
          .clamp(0, 100);
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final interaction = widget.activeInteraction;
    return LayoutBuilder(
      builder: (context, constraints) {
        _stageSize = Size(constraints.maxWidth, constraints.maxHeight);
        return Listener(
          behavior: HitTestBehavior.opaque,
          onPointerDown: _onDown,
          onPointerMove: _onMove,
          onPointerUp: _onUp,
          onPointerCancel: _onCancel,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(24),
            child: Stack(
              fit: StackFit.expand,
              children: [
                CustomPaint(painter: _SalonBackdropPainter()),
                AnimatedBuilder(
                  animation: _clock,
                  builder: (context, _) => CustomPaint(
                    painter: _SalonAtmospherePainter(_clock.value),
                  ),
                ),
                Positioned.fill(
                  child: SalonCharacterArt(
                    client: widget.client,
                    look: widget.look,
                    treatment: widget.treatment,
                    stage: widget.stage,
                    activeHairStep: widget.activeHairStep,
                    activeFacialStep: widget.activeFacialStep,
                    makeupCoverage: widget.makeupCoverage,
                    zoomed: true,
                  ),
                ),
                AnimatedBuilder(
                  animation: _clock,
                  builder: (context, _) => IgnorePointer(
                    child: CustomPaint(
                      painter: _ParticlePainter(
                        particles: List.of(_particles),
                        ripple: _ripple,
                        rippleLife: _rippleLife,
                        clock: _clock.value,
                        stage: widget.stage,
                      ),
                    ),
                  ),
                ),
                if (_toolPoint != null)
                  Positioned(
                    left: (_toolPoint!.dx + 15)
                        .clamp(0.0, _stageSize.width - 54)
                        .toDouble(),
                    top: (_toolPoint!.dy - 48)
                        .clamp(0.0, _stageSize.height - 54)
                        .toDouble(),
                    child: IgnorePointer(
                      child: AnimatedOpacity(
                        opacity: _toolVisible && interaction != null ? 1 : 0,
                        duration: const Duration(milliseconds: 150),
                        child: AnimatedScale(
                          scale: _toolVisible ? 1 : .72,
                          duration: const Duration(milliseconds: 140),
                          curve: Curves.easeOutBack,
                          child: AnimatedRotation(
                            turns: _toolTilt / (math.pi * 2),
                            duration: const Duration(milliseconds: 90),
                            curve: Curves.easeOut,
                            child: _ActiveSalonTool(
                              icon: _activeToolIcon,
                              color: _activeToolColor,
                              holding: _holding,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                if (widget.showClientChip)
                  Positioned(
                    left: 12,
                    top: 12,
                    child: _ClientChip(
                      client: widget.client,
                      stage: widget.stage,
                    ),
                  ),
                Positioned(
                  right: 12,
                  top: 12,
                  child: _LiveBadge(stage: widget.stage),
                ),
                if (interaction != null)
                  Positioned(
                    left: 12,
                    right: 12,
                    bottom: 12,
                    child: _StageInstruction(
                      interaction: interaction,
                      progress: _progress,
                      stage: widget.stage,
                      facialStep: widget.activeFacialStep,
                      hairStep: widget.activeHairStep,
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }

  IconData get _activeToolIcon {
    if (widget.stage == SalonStage.hair) {
      return switch (widget.activeHairStep) {
        HairStep.wet || HairStep.rinse => Icons.water_drop_rounded,
        HairStep.shampoo => Icons.bubble_chart_rounded,
        HairStep.massage => Icons.back_hand_rounded,
        HairStep.condition => Icons.spa_rounded,
        HairStep.dry => Icons.air_rounded,
        HairStep.comb => Icons.brush_rounded,
      };
    }
    if (widget.stage == SalonStage.facial) {
      return switch (widget.activeFacialStep) {
        FacialStep.cleanse || FacialStep.maskRinse => Icons.water_drop_rounded,
        FacialStep.scrub => Icons.grain_rounded,
        FacialStep.extract => Icons.cleaning_services_rounded,
        FacialStep.mask => Icons.face_retouching_natural_rounded,
        FacialStep.moisturize => Icons.spa_rounded,
      };
    }
    if (widget.stage == SalonStage.makeup) {
      return switch (widget.activeMakeupTool) {
        MakeupTool.foundation ||
        MakeupTool.blush ||
        MakeupTool.eyeshadow ||
        MakeupTool.highlight =>
          Icons.brush_rounded,
        MakeupTool.eyeliner || MakeupTool.detail => Icons.edit_rounded,
        MakeupTool.mascara => Icons.remove_red_eye_rounded,
        MakeupTool.lipstick => Icons.colorize_rounded,
      };
    }
    return Icons.auto_awesome_rounded;
  }

  Color get _activeToolColor => switch (widget.stage) {
        SalonStage.hair => const Color(0xFF78AFC8),
        SalonStage.facial => const Color(0xFFC99AAE),
        SalonStage.makeup => const Color(0xFFC2728F),
        _ => const Color(0xFFB99452),
      };
}

class _ActiveSalonTool extends StatelessWidget {
  final IconData icon;
  final Color color;
  final bool holding;

  const _ActiveSalonTool({
    required this.icon,
    required this.color,
    required this.holding,
  });

  @override
  Widget build(BuildContext context) => AnimatedContainer(
        duration: const Duration(milliseconds: 120),
        width: holding ? 50 : 46,
        height: holding ? 50 : 46,
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: .96),
          shape: BoxShape.circle,
          border: Border.all(color: color.withValues(alpha: .7), width: 2),
          boxShadow: [
            BoxShadow(
              color: color.withValues(alpha: holding ? .38 : .22),
              blurRadius: holding ? 16 : 10,
              spreadRadius: holding ? 2 : 0,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Stack(
          alignment: Alignment.center,
          children: [
            Icon(icon, size: holding ? 27 : 24, color: color),
            if (holding)
              Positioned(
                right: 4,
                top: 4,
                child: Container(
                  width: 8,
                  height: 8,
                  decoration: const BoxDecoration(
                    color: Color(0xFFE8C98D),
                    shape: BoxShape.circle,
                  ),
                ),
              ),
          ],
        ),
      );
}

class _Particle {
  final Offset position;
  final Offset velocity;
  final SalonEffect effect;
  final double size;
  final double seed;
  double life;

  _Particle({
    required this.position,
    required this.velocity,
    required this.effect,
    required this.size,
    required this.seed,
    required this.life,
  });
}

class _ClientChip extends StatelessWidget {
  final ClientDefinition client;
  final SalonStage stage;

  const _ClientChip({required this.client, required this.stage});

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(8, 7, 14, 7),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: .84),
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: Colors.white.withValues(alpha: .9)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x18000000),
              blurRadius: 14,
              offset: Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: findSkinTone(client.skinToneId).color,
                border: Border.all(color: Colors.white, width: 2),
              ),
              child: Icon(
                stage == SalonStage.welcome
                    ? Icons.waving_hand_rounded
                    : Icons.face_3_rounded,
                size: 17,
                color: findHairColor(client.hairColorId).color,
              ),
            ),
            const SizedBox(width: 8),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  client.name,
                  style: const TextStyle(
                    color: Color(0xFF463047),
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  'NIVEL ${client.level} · ${client.title}',
                  style: const TextStyle(
                    color: Color(0xFF957F8F),
                    fontSize: 7.5,
                    fontWeight: FontWeight.w700,
                    letterSpacing: .6,
                  ),
                ),
              ],
            ),
          ],
        ),
      );
}

class _LiveBadge extends StatelessWidget {
  final SalonStage stage;

  const _LiveBadge({required this.stage});

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
        decoration: BoxDecoration(
          color: const Color(0xFF38223D).withValues(alpha: .74),
          borderRadius: BorderRadius.circular(999),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 5,
              height: 5,
              decoration: const BoxDecoration(
                color: Color(0xFFF1D28A),
                shape: BoxShape.circle,
              ),
            ),
            const SizedBox(width: 5),
            Text(
              stageLabel(stage).toUpperCase(),
              style: const TextStyle(
                color: Colors.white,
                fontSize: 7.5,
                fontWeight: FontWeight.w800,
                letterSpacing: .9,
              ),
            ),
          ],
        ),
      );
}

class _StageInstruction extends StatelessWidget {
  final StageInteraction interaction;
  final double progress;
  final SalonStage stage;
  final FacialStep facialStep;
  final HairStep hairStep;

  const _StageInstruction({
    required this.interaction,
    required this.progress,
    required this.stage,
    required this.facialStep,
    required this.hairStep,
  });

  IconData get _icon {
    if (stage == SalonStage.hair) {
      return switch (hairStep) {
        HairStep.wet => Icons.water_drop_outlined,
        HairStep.shampoo => Icons.soap_outlined,
        HairStep.massage => Icons.back_hand_outlined,
        HairStep.rinse => Icons.shower_outlined,
        HairStep.condition => Icons.spa_outlined,
        HairStep.dry => Icons.air_rounded,
        HairStep.comb => Icons.brush_outlined,
      };
    }
    if (stage == SalonStage.facial) {
      return switch (facialStep) {
        FacialStep.cleanse => Icons.water_drop_outlined,
        FacialStep.scrub => Icons.auto_awesome_outlined,
        FacialStep.extract => Icons.my_location_rounded,
        FacialStep.mask => Icons.face_retouching_natural,
        FacialStep.maskRinse => Icons.waves_rounded,
        FacialStep.moisturize => Icons.favorite_border_rounded,
      };
    }
    return Icons.brush_rounded;
  }

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [
              const Color(0xFF38223D).withValues(alpha: .92),
              const Color(0xFF5B315E).withValues(alpha: .9),
            ],
          ),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: Colors.white.withValues(alpha: .16)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x30000000),
              blurRadius: 18,
              offset: Offset(0, 7),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 37,
              height: 37,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: .14),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(_icon, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Text(
                        'TOCA Y DESLIZA',
                        style: TextStyle(
                          color: Color(0xFFE8C98D),
                          fontSize: 7.5,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 1.2,
                        ),
                      ),
                      const Spacer(),
                      Text(
                        '${progress.round()}%',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    interaction.instruction,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      height: 1.25,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 6),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(999),
                    child: LinearProgressIndicator(
                      value: progress / 100,
                      minHeight: 4,
                      backgroundColor: Colors.white.withValues(alpha: .18),
                      color: const Color(0xFFE8C98D),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
}

// ---------------------------------------------------------------------------
// Fondo del salón.
// ---------------------------------------------------------------------------

class _SalonBackdropPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final wall = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Color(0xFFFBEFF3), Color(0xFFF5E7F1), Color(0xFFF9F0E7)],
      ).createShader(Offset.zero & size);
    canvas.drawRect(Offset.zero & size, wall);

    // Luz ambiental.
    canvas.drawCircle(
      Offset(size.width * .5, size.height * .2),
      size.width * .7,
      Paint()
        ..shader = RadialGradient(
          colors: [
            Colors.white.withValues(alpha: .45),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCircle(
            center: Offset(size.width * .5, size.height * .2),
            radius: size.width * .7)),
    );

    // Espejo central con arco.
    final mirrorWidth = size.width * .54;
    final mirrorHeight = size.height * .58;
    final mirrorRect = Rect.fromCenter(
      center: Offset(size.width * .5, size.height * .43),
      width: mirrorWidth,
      height: mirrorHeight,
    );
    final arch = RRect.fromRectAndCorners(
      mirrorRect,
      topLeft: Radius.circular(mirrorWidth / 2),
      topRight: Radius.circular(mirrorWidth / 2),
      bottomLeft: const Radius.circular(14),
      bottomRight: const Radius.circular(14),
    );
    canvas.drawRRect(
      arch.inflate(7),
      _fill(const Color(0xFFD7B77E)),
    );
    canvas.drawRRect(
      arch,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFF6EEF4), Color(0xFFE6D8E5), Color(0xFFF8EEE4)],
        ).createShader(mirrorRect),
    );
    canvas.drawRRect(
      arch,
      _stroke(Colors.white.withValues(alpha: .55), 2),
    );
    // Reflejo del espejo.
    canvas.drawPath(
      Path()
        ..moveTo(mirrorRect.left + 14, mirrorRect.bottom - 20)
        ..lineTo(mirrorRect.left + mirrorWidth * .35, mirrorRect.top + 40)
        ..lineTo(mirrorRect.left + mirrorWidth * .55, mirrorRect.top + 40)
        ..lineTo(mirrorRect.left + 30, mirrorRect.bottom - 20)
        ..close(),
      _fill(Colors.white.withValues(alpha: .16)),
    );

    // Bombillas alrededor del espejo.
    for (var i = 0; i < 8; i++) {
      final angle = math.pi * 1.05 + math.pi * .9 * i / 7;
      final center = Offset(
        mirrorRect.center.dx + math.cos(angle) * mirrorWidth * .58,
        mirrorRect.center.dy + math.sin(angle) * mirrorHeight * .58,
      );
      canvas.drawCircle(
        center,
        6,
        Paint()
          ..color = const Color(0xFFFFF4CF)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6),
      );
      canvas.drawCircle(center, 2.8, _fill(const Color(0xFFFFF9E8)));
    }

    _drawShelf(
      canvas,
      left: size.width * .04,
      top: size.height * .2,
      width: size.width * .17,
    );
    _drawShelf(
      canvas,
      left: size.width * .79,
      top: size.height * .16,
      width: size.width * .17,
    );

    // Encimera y suelo.
    final counterTop = size.height * .73;
    canvas.drawRect(
      Rect.fromLTWH(0, counterTop, size.width, size.height - counterTop),
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFEAD7C4), Color(0xFFD7BEA9)],
        ).createShader(Rect.fromLTWH(0, counterTop, size.width, size.height)),
    );
    canvas.drawRect(
      Rect.fromLTWH(0, counterTop, size.width, 4),
      _fill(const Color(0xFFF7E9DC)),
    );
    for (var i = 0; i < 4; i++) {
      canvas.drawLine(
        Offset(size.width * .1 * (i + 1), counterTop + 12),
        Offset(size.width * .12 * (i + 1), size.height),
        _stroke(const Color(0x1A7B5E53), 1.2),
      );
    }

    // Planta.
    _drawPlant(
      canvas,
      Offset(size.width * .91, size.height * .62),
      size.width * .07,
    );

    // Jarrón y productos.
    _drawBottles(canvas, size, counterTop);

    // Respaldo tapizado de la silla: ocupa el espacio vacío detrás del cuello
    // y los hombros, ocultando la unión entre pared y encimera. La muñeca se
    // pinta encima en el Stack del escenario.
    _drawChairBack(canvas, size);

    // Viñeta suave.
    canvas.drawRect(
      Offset.zero & size,
      Paint()
        ..shader = RadialGradient(
          center: Alignment.center,
          radius: 1.05,
          colors: [Colors.transparent, const Color(0x1A3A2034)],
        ).createShader(Offset.zero & size),
    );
  }

  void _drawShelf(
    Canvas canvas, {
    required double left,
    required double top,
    required double width,
  }) {
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(left, top, width, 6),
        const Radius.circular(3),
      ),
      _fill(const Color(0xFFCDA97B)),
    );
    final bottom = top + 6;
    final colors = [
      const Color(0xFFE6B7C7),
      const Color(0xFFC8B4E2),
      const Color(0xFFD8C19A),
      const Color(0xFFB8D4C6),
    ];
    for (var i = 0; i < 4; i++) {
      final x = left + 5 + i * (width - 10) / 4;
      final h = 17.0 + (i % 3) * 6;
      final w = width * .13;
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(x, bottom - h, w, h),
          const Radius.circular(3),
        ),
        _fill(colors[i]),
      );
      canvas.drawRect(
        Rect.fromLTWH(x + 2, bottom - h * .72, w - 4, 3),
        _fill(Colors.white.withValues(alpha: .5)),
      );
    }
  }

  void _drawChairBack(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final back = Path()
      ..moveTo(w * .28, h * .99)
      ..lineTo(w * .28, h * .72)
      ..cubicTo(w * .28, h * .62, w * .34, h * .56, w * .42, h * .55)
      ..cubicTo(w * .47, h * .54, w * .53, h * .54, w * .58, h * .55)
      ..cubicTo(w * .66, h * .56, w * .72, h * .62, w * .72, h * .72)
      ..lineTo(w * .72, h * .99)
      ..close();
    canvas.drawPath(
      back,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
          colors: [
            const Color(0xFF806481).withValues(alpha: .92),
            const Color(0xFFB69AB7).withValues(alpha: .97),
            const Color(0xFF806481).withValues(alpha: .92),
          ],
        ).createShader(Rect.fromLTWH(w * .28, h * .55, w * .44, h * .44)),
    );
    canvas.drawPath(
      back,
      _stroke(const Color(0xFF705473).withValues(alpha: .8), w * .008),
    );

    final inset = Path()
      ..moveTo(w * .33, h * .96)
      ..lineTo(w * .33, h * .73)
      ..cubicTo(w * .33, h * .65, w * .37, h * .6, w * .43, h * .59)
      ..cubicTo(w * .47, h * .58, w * .53, h * .58, w * .57, h * .59)
      ..cubicTo(w * .63, h * .6, w * .67, h * .65, w * .67, h * .73)
      ..lineTo(w * .67, h * .96);
    canvas.drawPath(
      inset,
      _stroke(const Color(0xFFFFF4F8).withValues(alpha: .48), w * .006),
    );
    canvas.drawLine(
      Offset(w * .37, h * .76),
      Offset(w * .37, h * .94),
      _stroke(const Color(0xFFFFF4F8).withValues(alpha: .25), w * .004),
    );
    canvas.drawLine(
      Offset(w * .63, h * .76),
      Offset(w * .63, h * .94),
      _stroke(const Color(0xFFFFF4F8).withValues(alpha: .25), w * .004),
    );
  }

  void _drawPlant(Canvas canvas, Offset base, double scale) {
    final pot = Path()
      ..moveTo(base.dx - 17 * scale, base.dy - 10)
      ..lineTo(base.dx + 17 * scale, base.dy - 10)
      ..lineTo(base.dx + 12 * scale, base.dy + 24 * scale)
      ..lineTo(base.dx - 12 * scale, base.dy + 24 * scale)
      ..close();
    canvas.drawPath(pot, _fill(const Color(0xFFD8A98D)));
    for (var i = 0; i < 7; i++) {
      final angle = -math.pi / 2 + (i - 3) * .3;
      final length = (34 + (i % 3) * 13) * scale;
      final leaf = Path()
        ..moveTo(base.dx, base.dy - 12)
        ..quadraticBezierTo(
          base.dx + math.cos(angle) * length * .6 - 10,
          base.dy - 12 + math.sin(angle) * length * .6,
          base.dx + math.cos(angle) * length,
          base.dy - 12 + math.sin(angle) * length,
        )
        ..quadraticBezierTo(
          base.dx + math.cos(angle) * length * .55 + 9,
          base.dy - 12 + math.sin(angle) * length * .55,
          base.dx,
          base.dy - 12,
        );
      canvas.drawPath(
        leaf,
        _fill(Color.lerp(
            const Color(0xFF728E6E), const Color(0xFFAEC49F), i / 8)!),
      );
    }
  }

  void _drawBottles(Canvas canvas, Size size, double counterTop) {
    final baseY = counterTop - 3;
    final left = size.width * .13;
    for (var i = 0; i < 3; i++) {
      final w = 8.0 + i * 2;
      final h = 20.0 + i * 8;
      final x = left + i * 12;
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(x, baseY - h, w, h),
          Radius.circular(w / 3),
        ),
        _fill([
          const Color(0xFFE6A9BC),
          const Color(0xFFB39DD8),
          const Color(0xFFE9C98D),
        ][i]),
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(x + w * .28, baseY - h - 4, w * .44, 5),
          const Radius.circular(2),
        ),
        _fill(const Color(0xFFB99750)),
      );
    }
    final right = size.width * .82;
    canvas.drawOval(
      Rect.fromCenter(
          center: Offset(right + 12, baseY - 10), width: 30, height: 26),
      _fill(const Color(0xFFF4E8DC)),
    );
    canvas.drawOval(
      Rect.fromCenter(
          center: Offset(right + 12, baseY - 21), width: 24, height: 12),
      _fill(const Color(0xFFEAD9C9)),
    );
  }

  Paint _fill(Color color) => Paint()..color = color;
  Paint _stroke(Color color, double width) => Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..color = color;

  @override
  bool shouldRepaint(_SalonBackdropPainter oldDelegate) => false;
}

class _SalonAtmospherePainter extends CustomPainter {
  final double clock;
  const _SalonAtmospherePainter(this.clock);

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFFFFF3D2).withValues(alpha: .45)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5);
    for (var i = 0; i < 7; i++) {
      final angle = clock * math.pi * 2 + i * math.pi * 2 / 7;
      canvas.drawCircle(
        Offset(
          size.width * .5 + math.cos(angle) * size.width * .36,
          size.height * .36 + math.sin(angle) * size.height * .28,
        ),
        1.5 + (i % 3),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(_SalonAtmospherePainter oldDelegate) =>
      oldDelegate.clock != clock;
}

// ---------------------------------------------------------------------------
// Partículas.
// ---------------------------------------------------------------------------

class _ParticlePainter extends CustomPainter {
  final List<_Particle> particles;
  final Offset? ripple;
  final double rippleLife;
  final double clock;
  final SalonStage stage;

  _ParticlePainter({
    required this.particles,
    required this.ripple,
    required this.rippleLife,
    required this.clock,
    required this.stage,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final stageCamera = SalonCharacterCamera.forStage(stage);
    if (ripple != null) {
      final center = stageCamera.fromNormalized(ripple!, size);
      final radius = 8 + rippleLife * 46;
      canvas.drawCircle(
        center,
        radius,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2
          ..color =
              const Color(0xFFFFF4D4).withValues(alpha: (1 - rippleLife) * .6),
      );
    }
    for (final particle in particles) {
      final center = stageCamera.fromNormalized(
        particle.position +
            particle.velocity * particle.life +
            Offset(0, -particle.life * particle.life * 18),
        size,
      );
      final opacity = (1 - particle.life).clamp(0.0, 1.0);
      switch (particle.effect) {
        case SalonEffect.water:
          final paint = Paint()
            ..color = const Color(0xFF9ED8F2).withValues(alpha: .7 * opacity);
          canvas.drawOval(
            Rect.fromCenter(
                center: center,
                width: particle.size,
                height: particle.size * 1.7),
            paint,
          );
          break;
        case SalonEffect.foam:
          canvas.drawCircle(
            center,
            particle.size * (.7 + particle.seed * .7),
            Paint()..color = Colors.white.withValues(alpha: .8 * opacity),
          );
          canvas.drawCircle(
            center + Offset(-particle.size * .25, -particle.size * .25),
            particle.size * .25,
            Paint()..color = Colors.white.withValues(alpha: .9 * opacity),
          );
          break;
        case SalonEffect.cream:
          canvas.drawOval(
            Rect.fromCenter(
                center: center,
                width: particle.size,
                height: particle.size * .6),
            Paint()
              ..color = const Color(0xFFFFE9D8).withValues(alpha: .8 * opacity),
          );
          break;
        case SalonEffect.steam:
          canvas.drawCircle(
            center,
            particle.size * (1 + particle.life),
            Paint()
              ..color = Colors.white.withValues(alpha: .18 * opacity)
              ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5),
          );
          break;
        case SalonEffect.comb:
          canvas.drawLine(
            center,
            center + Offset(0, particle.size * 2.3),
            Paint()
              ..strokeWidth = 1.1
              ..color = const Color(0xFF8C6A5D).withValues(alpha: .4 * opacity),
          );
          break;
        case SalonEffect.petal:
          _petal(canvas, center, particle.size, opacity);
          break;
        case SalonEffect.sparkle:
          _spark(canvas, center, particle.size, opacity);
          break;
      }
    }
  }

  void _spark(Canvas canvas, Offset center, double size, double opacity) {
    final paint = Paint()
      ..color = const Color(0xFFE9C87B).withValues(alpha: .9 * opacity);
    final path = Path();
    for (var i = 0; i < 8; i++) {
      final angle = -math.pi / 2 + i * math.pi / 4;
      final r = i.isEven ? size * .8 : size * .22;
      final x = center.dx + math.cos(angle) * r;
      final y = center.dy + math.sin(angle) * r;
      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    path.close();
    canvas.drawPath(path, paint);
  }

  void _petal(Canvas canvas, Offset center, double size, double opacity) {
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(clock * math.pi * 4);
    canvas.drawOval(
      Rect.fromCenter(center: Offset.zero, width: size, height: size * .55),
      Paint()..color = const Color(0xFFE7A6B8).withValues(alpha: .75 * opacity),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_ParticlePainter oldDelegate) => true;
}
