import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../core/theme.dart';
import '../game/beauty_salon_character.dart';
import '../game/beauty_salon_engine.dart';

class SalonRevealView extends StatelessWidget {
  final BeautySalonEngine engine;
  final GlobalKey revealKey;
  final VoidCallback onNext;
  final VoidCallback onReplay;
  final VoidCallback onShare;
  final bool sharing;

  const SalonRevealView({
    super.key,
    required this.engine,
    required this.revealKey,
    required this.onNext,
    required this.onReplay,
    required this.onShare,
    required this.sharing,
  });

  @override
  Widget build(BuildContext context) {
    final result = engine.session.result;
    if (result == null) {
      return const Center(child: CircularProgressIndicator());
    }
    return LayoutBuilder(
      builder: (context, constraints) {
        final wide = constraints.maxWidth >= 820;
        final reveal = _RevealCard(
          engine: engine,
          revealKey: revealKey,
        );
        final details = _ResultDetails(
          engine: engine,
          result: result,
          onNext: onNext,
          onReplay: onReplay,
          onShare: onShare,
          sharing: sharing,
        );
        if (wide) {
          return Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(22, 18, 12, 18),
                  child: reveal,
                ),
              ),
              SizedBox(
                width: math.min(430, constraints.maxWidth * .4),
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(12, 18, 22, 18),
                  child: details,
                ),
              ),
            ],
          );
        }
        return SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 26),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SizedBox(
                height: math.min(490, constraints.maxWidth * 1.22),
                child: reveal,
              ),
              const SizedBox(height: 14),
              details,
            ],
          ),
        );
      },
    );
  }
}

class _RevealCard extends StatelessWidget {
  final BeautySalonEngine engine;
  final GlobalKey revealKey;

  const _RevealCard({
    required this.engine,
    required this.revealKey,
  });

  @override
  Widget build(BuildContext context) => RepaintBoundary(
        key: revealKey,
        child: Row(
          children: [
            Expanded(
              child: _ComparisonPortrait(
                engine: engine,
                look: engine.baseLook,
                before: true,
                label: 'ANTES',
                darkLabel: true,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _ComparisonPortrait(
                engine: engine,
                look: engine.session.look,
                before: false,
                label: 'DESPUÉS',
                darkLabel: false,
              ),
            ),
          ],
        ),
      );
}

class _ComparisonPortrait extends StatelessWidget {
  final BeautySalonEngine engine;
  final SalonLook look;
  final bool before;
  final String label;
  final bool darkLabel;

  const _ComparisonPortrait({
    required this.engine,
    required this.look,
    required this.before,
    required this.label,
    required this.darkLabel,
  });

  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(23),
        child: DecoratedBox(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                Color(0xFFFFF4F7),
                Color(0xFFF2E6F7),
                Color(0xFFF8EEE2),
              ],
            ),
          ),
          child: Stack(
            fit: StackFit.expand,
            children: [
              CustomPaint(painter: _RevealBackdropPainter()),
              Positioned.fill(
                child: SalonCharacterArt(
                  client: engine.client,
                  look: look,
                  treatment: engine.session.treatment,
                  makeupCoverage:
                      before ? const {} : engine.session.makeupCoverage,
                  before: before,
                  stage: SalonStage.reveal,
                ),
              ),
              Positioned(
                left: 8,
                right: 8,
                top: 10,
                child: Center(
                  child: _CompareLabel(text: label, dark: darkLabel),
                ),
              ),
            ],
          ),
        ),
      );
}

class _CompareLabel extends StatelessWidget {
  final String text;
  final bool dark;

  const _CompareLabel({required this.text, required this.dark});

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: dark
              ? const Color(0xFF3A2638).withValues(alpha: .58)
              : Colors.white.withValues(alpha: .82),
          borderRadius: BorderRadius.circular(999),
        ),
        child: Text(
          text,
          style: TextStyle(
            color: dark ? Colors.white : const Color(0xFF6E3E80),
            fontSize: 8,
            fontWeight: FontWeight.w800,
            letterSpacing: 1.4,
          ),
        ),
      );
}

class _ResultDetails extends StatelessWidget {
  final BeautySalonEngine engine;
  final SalonResult result;
  final VoidCallback onNext;
  final VoidCallback onReplay;
  final VoidCallback onShare;
  final bool sharing;

  const _ResultDetails({
    required this.engine,
    required this.result,
    required this.onNext,
    required this.onReplay,
    required this.onShare,
    required this.sharing,
  });

  @override
  Widget build(BuildContext context) {
    final client = engine.client;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            const Icon(Icons.auto_awesome_rounded,
                size: 16, color: Color(0xFFC9A465)),
            const SizedBox(width: 6),
            Text(
              'TRANSFORMACIÓN COMPLETADA',
              style: labelStyle(size: 9, color: const Color(0xFF9C763B)),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Text('Quedó espectacular.', style: serifStyle(size: 38, height: .98)),
        const SizedBox(height: 8),
        Text(
          '${client.name} · ${client.title}',
          style: const TextStyle(
            color: Color(0xFF8A7180),
            fontSize: 11,
            fontWeight: FontWeight.w700,
            letterSpacing: .5,
          ),
        ),
        const SizedBox(height: 10),
        Text(
          result.reaction,
          style: const TextStyle(
            color: Color(0xFF6E5A68),
            fontSize: 12,
            height: 1.45,
          ),
        ),
        const SizedBox(height: 14),
        _Stars(stars: result.stars),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: _StatBox(
                label: 'PUNTUACIÓN',
                value: '${result.score}',
                suffix: '/100',
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _StatBox(
                label: 'RECOMPENSA',
                value: '+${result.coins}',
                suffix: 'monedas',
                accent: true,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _StatBox(
                label: 'NIVEL',
                value: '${engine.playerLevel}',
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        _Breakdown(label: 'Ritual de belleza', value: result.treatmentScore),
        _Breakdown(label: 'Maquillaje', value: result.makeupScore),
        _Breakdown(label: 'Peinado', value: result.hairScore),
        if (result.matchedHints.isNotEmpty) ...[
          const SizedBox(height: 12),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final hint in result.matchedHints)
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF4EAE0),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: const Color(0xFFE8D6C5)),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.check_rounded,
                          size: 11, color: Color(0xFF4C9A72)),
                      const SizedBox(width: 3),
                      Text(
                        hint,
                        style: const TextStyle(
                          color: Color(0xFF7B5E50),
                          fontSize: 9,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ],
        const SizedBox(height: 18),
        SizedBox(
          height: 52,
          child: FilledButton.icon(
            onPressed: onNext,
            icon: const Icon(Icons.arrow_forward_rounded, size: 18),
            label: const Text('SIGUIENTE CLIENTA'),
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFF8E5AAA),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(999)),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: onReplay,
                icon: const Icon(Icons.refresh_rounded, size: 16),
                label: const Text('MEJORAR LOOK'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: const Color(0xFF6E3E80),
                  side: const BorderSide(color: Color(0xFFD9C4DD)),
                  minimumSize: const Size(0, 46),
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: sharing ? null : onShare,
                icon: sharing
                    ? const SizedBox(
                        width: 14,
                        height: 14,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.ios_share_rounded, size: 15),
                label: const Text('COMPARTIR'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: const Color(0xFF6E3E80),
                  side: const BorderSide(color: Color(0xFFD9C4DD)),
                  minimumSize: const Size(0, 46),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.cloud_done_outlined,
                size: 13, color: Color(0xFF9C8996)),
            const SizedBox(width: 5),
            Text(
              'Progreso guardado automáticamente',
              style: TextStyle(
                color: const Color(0xFF9C8996).withValues(alpha: .95),
                fontSize: 9,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _Stars extends StatelessWidget {
  final int stars;

  const _Stars({required this.stars});

  @override
  Widget build(BuildContext context) => Row(
        children: [
          for (var i = 0; i < 5; i++)
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: 1),
              duration: Duration(milliseconds: 420 + i * 110),
              curve: Curves.elasticOut,
              builder: (context, value, child) => Transform.scale(
                scale: value,
                child: child,
              ),
              child: Padding(
                padding: const EdgeInsets.only(right: 4),
                child: Icon(
                  Icons.star_rounded,
                  size: 32,
                  color: i < stars
                      ? const Color(0xFFD9A93A)
                      : const Color(0xFFE6DAE5),
                  shadows: i < stars
                      ? const [
                          Shadow(
                            color: Color(0x33A88430),
                            blurRadius: 5,
                            offset: Offset(0, 2),
                          ),
                        ]
                      : null,
                ),
              ),
            ),
          const Spacer(),
          Text(
            '$stars/5',
            style: const TextStyle(
              color: Color(0xFF9C763B),
              fontSize: 11,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      );
}

class _StatBox extends StatelessWidget {
  final String label;
  final String value;
  final String? suffix;
  final bool accent;

  const _StatBox({
    required this.label,
    required this.value,
    this.suffix,
    this.accent = false,
  });

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(9, 9, 9, 9),
        decoration: BoxDecoration(
          color: accent ? const Color(0xFFFFF5DB) : const Color(0xFFFFFCF9),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: accent ? const Color(0xFFE9D19C) : const Color(0xFFEEDDE6),
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                color: Color(0xFF9B8996),
                fontSize: 7,
                fontWeight: FontWeight.w800,
                letterSpacing: .7,
              ),
            ),
            const SizedBox(height: 3),
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  value,
                  style: TextStyle(
                    color: accent
                        ? const Color(0xFF9C763B)
                        : const Color(0xFF4B354C),
                    fontSize: 20,
                    height: 1,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                if (suffix != null) ...[
                  const SizedBox(width: 2),
                  Expanded(
                    child: Text(
                      suffix!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Color(0xFF9B8996),
                        fontSize: 7.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ],
        ),
      );
}

class _Breakdown extends StatelessWidget {
  final String label;
  final int value;

  const _Breakdown({required this.label, required this.value});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(
          children: [
            SizedBox(
              width: 108,
              child: Text(
                label,
                style: const TextStyle(
                  color: Color(0xFF7E6978),
                  fontSize: 10,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(999),
                child: LinearProgressIndicator(
                  value: value / 100,
                  minHeight: 6,
                  backgroundColor: const Color(0xFFF0E5EC),
                  color: const Color(0xFFA76BC0),
                ),
              ),
            ),
            const SizedBox(width: 7),
            SizedBox(
              width: 25,
              child: Text(
                '$value',
                textAlign: TextAlign.right,
                style: const TextStyle(
                  color: Color(0xFF6E3E80),
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ],
        ),
      );
}

class _RevealBackdropPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final arch = RRect.fromRectAndCorners(
      Rect.fromCenter(
        center: Offset(size.width / 2, size.height * .47),
        width: size.width * .68,
        height: size.height * .78,
      ),
      topLeft: Radius.circular(size.width * .34),
      topRight: Radius.circular(size.width * .34),
      bottomLeft: const Radius.circular(20),
      bottomRight: const Radius.circular(20),
    );
    canvas.drawRRect(
      arch,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFFFFCF6), Color(0xFFEADBF0)],
        ).createShader(Offset.zero & size),
    );
    canvas.drawRRect(
      arch,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4
        ..color = const Color(0xFFD7B77E).withValues(alpha: .7),
    );
    for (var i = 0; i < 6; i++) {
      final angle = math.pi * 1.02 + math.pi * .96 * i / 5;
      canvas.drawCircle(
        Offset(
          size.width / 2 + math.cos(angle) * size.width * .35,
          size.height * .47 + math.sin(angle) * size.height * .39,
        ),
        3,
        Paint()..color = const Color(0xFFFFF1C8),
      );
    }
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset(size.width / 2, size.height * .93),
        width: size.width * .62,
        height: size.height * .07,
      ),
      Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0x332E1B2A),
            Colors.transparent,
          ],
        ).createShader(Offset.zero & size),
    );
  }

  @override
  bool shouldRepaint(_RevealBackdropPainter oldDelegate) => false;
}
