import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../core/theme.dart';
import '../game/beauty_salon_engine.dart';
import 'beauty_salon_reveal.dart';
import 'beauty_salon_stage.dart';

/// The mobile salon game flow. This replaces the recent free-doll editor and
/// reconnects the original client, treatment, touch-tool and reveal screens.
class BeautySalonGamePage extends StatefulWidget {
  const BeautySalonGamePage({super.key});

  @override
  State<BeautySalonGamePage> createState() => _BeautySalonGamePageState();
}

class _BeautySalonGamePageState extends State<BeautySalonGamePage> {
  static const _progressKey = 'md_beauty_salon_progress_v1';
  static const _makeupSequence = [
    MakeupTool.foundation,
    MakeupTool.blush,
    MakeupTool.eyeshadow,
    MakeupTool.lipstick,
    MakeupTool.eyeliner,
  ];
  late BeautySalonEngine _engine;
  bool _ready = false;
  bool _sharing = false;
  Timer? _saveDebounce;
  final _revealKey = GlobalKey();
  MakeupTool _makeupTool = MakeupTool.foundation;

  @override
  void initState() {
    super.initState();
    _engine = BeautySalonEngine();
    _restore();
  }

  Future<void> _restore() async {
    final prefs = await SharedPreferences.getInstance();
    if (!mounted) return;
    setState(() {
      _engine = BeautySalonEngine(
        progress: SalonProgress.decode(prefs.getString(_progressKey)),
      );
      _ready = true;
    });
  }

  Future<void> _saveProgress() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_progressKey, _engine.progress.encode());
  }

  void _changed() {
    setState(() {});
    _saveDebounce?.cancel();
    _saveDebounce = Timer(const Duration(milliseconds: 450), _saveProgress);
  }

  void _advance() {
    switch (_engine.session.stage) {
      case SalonStage.welcome:
      case SalonStage.reveal:
        if (!_engine.advance()) return;
        _activateMakeupTool(_makeupSequence.first);
      case SalonStage.hair:
        if (!_engine.activeHairStepComplete) return;
        if (!_engine.advanceHairStep()) {
          if (!_engine.advance()) return;
        }
      case SalonStage.facial:
        if (!_engine.activeFacialStepComplete) return;
        if (!_engine.advanceFacialStep()) {
          if (!_engine.advance()) return;
          _activateMakeupTool(_makeupSequence.first);
        }
      case SalonStage.makeup:
        if (!_canAdvanceCurrent) return;
        final index = _makeupSequence.indexOf(_makeupTool);
        if (index < _makeupSequence.length - 1) {
          _activateMakeupTool(_makeupSequence[index + 1]);
        } else if (!_engine.advance()) {
          return;
        }
    }
    _changed();
  }

  void _activateMakeupTool(MakeupTool tool) {
    _makeupTool = tool;
    if (_selectedMakeupId(tool) != null) return;
    final options = _optionsFor(tool);
    if (options.isEmpty) return;
    final option = tool == MakeupTool.eyeliner
        ? options.firstWhere((item) => item.id != 'none',
            orElse: () => options.first)
        : options.first;
    _engine.setMakeupOption(tool, option.id);
  }

  bool get _canAdvanceCurrent => switch (_engine.session.stage) {
        SalonStage.welcome || SalonStage.reveal => true,
        SalonStage.hair => _engine.activeHairStepComplete,
        SalonStage.facial => _engine.activeFacialStepComplete,
        SalonStage.makeup => _engine.makeupCoverage(_makeupTool) >= .55,
      };

  String get _nextButtonLabel => switch (_engine.session.stage) {
        SalonStage.welcome => 'RECIBIR CLIENTA',
        SalonStage.hair =>
          _engine.session.activeHairStep == HairStep.values.last
              ? 'SIGUIENTE: TRATAMIENTO FACIAL'
              : 'SIGUIENTE PASO',
        SalonStage.facial =>
          _engine.session.activeFacialStep == FacialStep.values.last
              ? 'SIGUIENTE: MAQUILLAJE'
              : 'SIGUIENTE PASO',
        SalonStage.makeup => _makeupTool == _makeupSequence.last
            ? 'VER ANTES Y DESPUÉS'
            : 'SIGUIENTE PASO',
        SalonStage.reveal => 'SIGUIENTE CLIENTA',
      };

  double get _currentCoverage => switch (_engine.session.stage) {
        SalonStage.hair =>
          _engine.session.treatment.hair[_engine.session.activeHairStep] ?? 0,
        SalonStage.facial =>
          _engine.session.activeFacialStep == FacialStep.extract
              ? _engine.session.treatment.removedBlemishes.length /
                  blemishPoints.length *
                  100
              : _engine.session.treatment
                      .face[_engine.session.activeFacialStep] ??
                  0,
        SalonStage.makeup => _engine.makeupCoverage(_makeupTool) * 100,
        _ => 0,
      };

  @override
  Widget build(BuildContext context) {
    if (!_ready) {
      return const Scaffold(
        backgroundColor: Color(0xFFFFF9F7),
        body: Center(child: CircularProgressIndicator()),
      );
    }
    if (_engine.session.stage == SalonStage.reveal) {
      return Scaffold(
        backgroundColor: MdColors.ivory,
        appBar: _appBar(),
        body: SalonRevealView(
          engine: _engine,
          revealKey: _revealKey,
          onNext: _advance,
          onReplay: () {
            _engine.startClient(_engine.clientIndex);
            _changed();
          },
          onShare: _share,
          sharing: _sharing,
        ),
      );
    }
    return Scaffold(
      backgroundColor: MdColors.ivory,
      appBar: _appBar(),
      body: SafeArea(
        top: false,
        child: LayoutBuilder(builder: (context, box) {
          final wide = box.maxWidth > box.maxHeight && box.maxWidth > 600;
          if (wide) {
            return Row(children: [
              Expanded(
                flex: 6,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 10, 8, 14),
                  child: _stage(),
                ),
              ),
              SizedBox(
                  width: math.min(420, box.maxWidth * .42), child: _panel()),
            ]);
          }
          return Column(children: [
            Expanded(
                flex: 6,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(14, 8, 14, 4),
                  child: _stage(),
                )),
            Expanded(flex: 5, child: _panel()),
          ]);
        }),
      ),
    );
  }

  PreferredSizeWidget _appBar() => AppBar(
        backgroundColor: MdColors.ivory,
        titleSpacing: 4,
        title: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('BEAUTY SALON',
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
              Text('MARÍA DELUXE',
                  style: TextStyle(fontSize: 10, letterSpacing: 2)),
            ]),
        actions: [
          Center(
              child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(
                color: const Color(0xFFFFE7A8),
                borderRadius: BorderRadius.circular(24)),
            child: Text('◉ ${_engine.progress.coins}',
                style: const TextStyle(fontWeight: FontWeight.w800)),
          )),
          IconButton(
              tooltip: 'Reiniciar clienta',
              onPressed: () {
                _engine.startClient(_engine.clientIndex);
                _changed();
              },
              icon: const Icon(Icons.refresh_rounded)),
        ],
      );

  Widget _stage() => SalonStageView(
        client: _engine.client,
        look: _engine.session.look,
        treatment: _engine.session.treatment,
        stage: _engine.session.stage,
        activeInteraction: _engine.activeInteraction,
        activeHairStep: _engine.session.activeHairStep,
        activeFacialStep: _engine.session.activeFacialStep,
        makeupCoverage: _engine.session.makeupCoverage,
        activeMakeupTool: _makeupTool,
        onEffort: (amount) {
          switch (_engine.session.stage) {
            case SalonStage.hair:
              _engine.addHairProgress(amount * 100);
              break;
            case SalonStage.facial:
              _engine.addFacialProgress(amount * 100);
              break;
            case SalonStage.makeup:
              _engine.addMakeupProgress(_makeupTool, amount);
              break;
            default:
              return;
          }
          _changed();
        },
        onBlemish: (id) {
          if (_engine.removeBlemish(id)) _changed();
        },
      );

  Widget _panel() => Container(
        margin: const EdgeInsets.only(top: 4),
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 12),
        decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
        child:
            Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(_panelTitle(),
              style: const TextStyle(fontFamily: 'serif', fontSize: 27)),
          const SizedBox(height: 8),
          if (_engine.session.stage == SalonStage.welcome)
            Expanded(child: _welcomePanel())
          else ...[
            _progressCard(),
            const SizedBox(height: 8),
            Expanded(child: SingleChildScrollView(child: _selectors())),
          ],
          const SizedBox(height: 8),
          SizedBox(
              height: 54,
              child: FilledButton.icon(
                onPressed: _canAdvanceCurrent ? _advance : null,
                icon: const Icon(Icons.arrow_forward_rounded),
                label: Text(_nextButtonLabel, textAlign: TextAlign.center),
                style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF9259A7),
                    foregroundColor: Colors.white,
                    disabledBackgroundColor: const Color(0xFFE8DFEB),
                    disabledForegroundColor: const Color(0xFF908795),
                    shape: const StadiumBorder()),
              )),
        ]),
      );

  String _panelTitle() => switch (_engine.session.stage) {
        SalonStage.welcome => 'Hola, soy ${_engine.client.name}',
        SalonStage.hair =>
          _engine.hairInfo(_engine.session.activeHairStep).label,
        SalonStage.facial =>
          _engine.facialInfo(_engine.session.activeFacialStep).label,
        SalonStage.makeup => _makeupName(_makeupTool),
        SalonStage.reveal => 'Tu transformación',
      };

  Widget _welcomePanel() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('NIVEL ${_engine.client.level} · ${_engine.client.title}',
            style: const TextStyle(
                color: Color(0xFF9865A7), fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        Expanded(
            child: SingleChildScrollView(
                child: Text('“${_engine.client.quoteBefore}”',
                    style: const TextStyle(fontSize: 17, height: 1.4)))),
      ]);

  Widget _progressCard() => Container(
        padding: const EdgeInsets.all(13),
        decoration: BoxDecoration(
            color: const Color(0xFFFCF7FD),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: const Color(0xFFE8DDEB))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            const Icon(Icons.touch_app_rounded, color: Color(0xFF9259A7)),
            const SizedBox(width: 8),
            Expanded(
                child: Text(
                    _engine.activeInteraction?.instruction ??
                        'Sigue las indicaciones',
                    maxLines: 2)),
            Text('${_currentCoverage.round()}%',
                style: const TextStyle(
                    color: Color(0xFF9259A7), fontWeight: FontWeight.bold))
          ]),
          const SizedBox(height: 8),
          LinearProgressIndicator(
              value: (_currentCoverage / 100).clamp(0, 1),
              minHeight: 7,
              borderRadius: BorderRadius.circular(9),
              color: const Color(0xFF9259A7),
              backgroundColor: const Color(0xFFEDE4F0)),
        ]),
      );

  Widget _selectors() => switch (_engine.session.stage) {
        SalonStage.hair => _hairSelector(),
        SalonStage.facial => _facialSelector(),
        SalonStage.makeup => _makeupSelector(),
        _ => const SizedBox.shrink(),
      };

  Widget _hairSelector() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('COLOR DE CABELLO', style: _sectionStyle),
        Wrap(
            spacing: 8,
            runSpacing: 8,
            children: hairColors
                .map((c) => _colorDot(
                        c.color, _engine.session.look.hairColorId == c.id, () {
                      _engine.setHairColor(c.id);
                      _changed();
                    }))
                .toList()),
      ]);

  Widget _facialSelector() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (_engine.session.activeFacialStep == FacialStep.mask) ...[
          const SizedBox(height: 12),
          const Text('MASCARILLA', style: _sectionStyle),
          Wrap(
            spacing: 7,
            runSpacing: 7,
            children: masks.map(_maskChoice).toList(),
          ),
        ],
        const SizedBox(height: 10),
        const Text('Avanza manualmente al completar cada paso.',
            style: TextStyle(color: Color(0xFF746D77))),
      ]);

  Widget _makeupSelector() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('TONOS', style: _sectionStyle),
        Wrap(
            spacing: 9,
            runSpacing: 9,
            children: _optionsFor(_makeupTool)
                .map((option) => _colorDot(option.color,
                        _selectedMakeupId(_makeupTool) == option.id, () {
                      _engine.setMakeupOption(_makeupTool, option.id);
                      _changed();
                    }))
                .toList()),
      ]);

  List<MakeupOption> _optionsFor(MakeupTool tool) => switch (tool) {
        MakeupTool.foundation => foundations,
        MakeupTool.blush => blushes,
        MakeupTool.eyeshadow => eyeshadows,
        MakeupTool.lipstick => lipsticks,
        MakeupTool.highlight => highlights,
        MakeupTool.detail => faceDetails
            .map((e) => MakeupOption(e.id, e.name, e.color, e.tags))
            .toList(),
        MakeupTool.eyeliner => eyeliners
            .map((e) => MakeupOption(e.id, e.name, e.color, e.tags))
            .toList(),
        MakeupTool.mascara => mascaras
            .map((e) =>
                MakeupOption(e.id, e.name, const Color(0xFF342333), e.tags))
            .toList(),
      };

  String? _selectedMakeupId(MakeupTool tool) => switch (tool) {
        MakeupTool.foundation => _engine.session.look.foundationId,
        MakeupTool.blush => _engine.session.look.blushId,
        MakeupTool.eyeshadow => _engine.session.look.eyeshadowId,
        MakeupTool.eyeliner => _engine.session.look.eyelinerId,
        MakeupTool.mascara => _engine.session.look.mascaraId,
        MakeupTool.lipstick => _engine.session.look.lipstickId,
        MakeupTool.highlight => _engine.session.look.highlightId,
        MakeupTool.detail => _engine.session.look.faceDetailId,
      };

  Widget _colorDot(Color color, bool selected, VoidCallback onTap) =>
      GestureDetector(
          onTap: onTap,
          child: AnimatedContainer(
              duration: const Duration(milliseconds: 120),
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: color,
                  border: Border.all(
                      color: selected ? const Color(0xFF9259A7) : Colors.white,
                      width: selected ? 3 : 2),
                  boxShadow: const [
                    BoxShadow(color: Color(0x22000000), blurRadius: 4)
                  ])));

  Widget _maskChoice(MaskOption mask) {
    final selected = _engine.session.treatment.maskId == mask.id;
    return GestureDetector(
      onTap: () {
        _engine.setMask(mask.id);
        _changed();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 160),
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 7),
        decoration: BoxDecoration(
          color: selected ? const Color(0xFFF6ECF8) : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: selected ? const Color(0xFF9259A7) : const Color(0xFFE8DDEB),
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 15,
              height: 15,
              decoration: BoxDecoration(
                color: mask.color,
                shape: BoxShape.circle,
                border: Border.all(color: Colors.white, width: 1.5),
              ),
            ),
            const SizedBox(width: 5),
            Text(
              mask.name,
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _share() async {
    if (_sharing) return;
    setState(() => _sharing = true);
    try {
      await WidgetsBinding.instance.endOfFrame;
      final object = _revealKey.currentContext?.findRenderObject();
      if (object is! RenderRepaintBoundary) {
        throw StateError('Resultado todavía no disponible');
      }
      final image = await object.toImage(pixelRatio: 2.4);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      image.dispose();
      if (data == null) throw StateError('No se pudo generar la imagen');
      await SharePlus.instance.share(ShareParams(
        title: 'Beauty Salon · María Deluxe',
        text: 'Mira la transformación que hice en Beauty Salon.',
        files: [
          XFile.fromData(data.buffer.asUint8List(), mimeType: 'image/png')
        ],
        fileNameOverrides: ['beauty-salon.png'],
        downloadFallbackEnabled: true,
      ));
    } catch (_) {
      if (mounted)
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('No se pudo compartir la transformación.')),
        );
    } finally {
      if (mounted) setState(() => _sharing = false);
    }
  }

  @override
  void dispose() {
    _saveDebounce?.cancel();
    super.dispose();
  }

  static const _sectionStyle = TextStyle(
      color: Color(0xFF9A8059),
      letterSpacing: 1.5,
      fontSize: 11,
      fontWeight: FontWeight.w800);
}

String _makeupName(MakeupTool tool) => switch (tool) {
      MakeupTool.foundation => 'Base',
      MakeupTool.blush => 'Rubor',
      MakeupTool.eyeshadow => 'Sombra',
      MakeupTool.eyeliner => 'Delineador',
      MakeupTool.mascara => 'Pestañina',
      MakeupTool.lipstick => 'Labial',
      MakeupTool.highlight => 'Iluminador',
      MakeupTool.detail => 'Detalles',
    };
