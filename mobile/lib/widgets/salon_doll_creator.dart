import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'dart:ui' as ui show ImageByteFormat;

import 'package:flutter/rendering.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:share_plus/share_plus.dart';

const _designKey = 'md_mobile_doll_creator_v1';
const _savedDesignsKey = 'md_mobile_doll_saved_looks_v1';
const _salonPurple = Color(0xFF9058A7);
const _salonInk = Color(0xFF21191D);

enum _DollCategory { face, makeup, skin, hair, clothes, accessories, nails }

const _categoryLabels = <_DollCategory, String>{
  _DollCategory.face: 'Rostro',
  _DollCategory.makeup: 'Maquillaje',
  _DollCategory.skin: 'Piel',
  _DollCategory.hair: 'Cabello',
  _DollCategory.clothes: 'Ropa',
  _DollCategory.accessories: 'Accesorios',
  _DollCategory.nails: 'Uñas',
};

const _palette = <Color>[
  Color(0xFF2C1720),
  Color(0xFF553329),
  Color(0xFF8B583E),
  Color(0xFFC69A70),
  Color(0xFFE4C29C),
  Color(0xFFB27DA4),
  Color(0xFFDA587D),
  Color(0xFFEA7897),
  Color(0xFF9B5DB0),
  Color(0xFF714D9A),
  Color(0xFF536F9D),
  Color(0xFF478A79),
  Color(0xFFDAA63C),
  Color(0xFFF2D8C9),
  Color(0xFF342A59),
  Color(0xFFCE4A4A),
];

class _DollDesign {
  int face;
  int hairstyle;
  int hairColor;
  int makeupTool;
  int eyeshadow;
  int blush;
  int lipstick;
  int eyeliner;
  int garment;
  int garmentColor;
  int earrings;
  int necklace;
  int glasses;
  int hairAccessory;
  int nailColor;

  _DollDesign({
    this.face = 0,
    this.hairstyle = 0,
    this.hairColor = 0,
    this.makeupTool = 0,
    this.eyeshadow = 14,
    this.blush = 7,
    this.lipstick = 6,
    this.eyeliner = 0,
    this.garment = 0,
    this.garmentColor = 6,
    this.earrings = 0,
    this.necklace = 0,
    this.glasses = 0,
    this.hairAccessory = 0,
    this.nailColor = 6,
  });

  _DollDesign copy() => _DollDesign.fromJson(toJson());
  Map<String, int> toJson() => {
        'face': face,
        'hairstyle': hairstyle,
        'hairColor': hairColor,
        'makeupTool': makeupTool,
        'eyeshadow': eyeshadow,
        'blush': blush,
        'lipstick': lipstick,
        'eyeliner': eyeliner,
        'garment': garment,
        'garmentColor': garmentColor,
        'earrings': earrings,
        'necklace': necklace,
        'glasses': glasses,
        'hairAccessory': hairAccessory,
        'nailColor': nailColor,
      };

  factory _DollDesign.fromJson(Object? raw) {
    final map = raw is Map ? raw : const <Object?, Object?>{};
    int get(String key, int fallback, int max) =>
        ((map[key] as num?)?.toInt() ?? fallback).clamp(0, max).toInt();
    return _DollDesign(
      face: get('face', 0, 9),
      hairstyle: get('hairstyle', 0, 7),
      hairColor: get('hairColor', 0, 15),
      makeupTool: get('makeupTool', 0, 3),
      eyeshadow: get('eyeshadow', 14, 15),
      blush: get('blush', 7, 15),
      lipstick: get('lipstick', 6, 15),
      eyeliner: get('eyeliner', 0, 15),
      garment: get('garment', 0, 5),
      garmentColor: get('garmentColor', 6, 15),
      earrings: get('earrings', 0, 5),
      necklace: get('necklace', 0, 5),
      glasses: get('glasses', 0, 3),
      hairAccessory: get('hairAccessory', 0, 4),
      nailColor: get('nailColor', 6, 15),
    );
  }
}

class BeautySalonGamePage extends StatefulWidget {
  const BeautySalonGamePage({super.key});

  @override
  State<BeautySalonGamePage> createState() => _BeautySalonGamePageState();
}

class _BeautySalonGamePageState extends State<BeautySalonGamePage> {
  final _portraitKey = GlobalKey();
  final List<_DollDesign> _undo = [];
  final List<_DollDesign> _redo = [];
  _DollDesign _design = _DollDesign();
  _DollCategory _category = _DollCategory.face;
  bool _loading = true;
  bool _busy = false;
  Timer? _saveDebounce;

  @override
  void initState() {
    super.initState();
    _loadDesign();
  }

  Future<void> _loadDesign() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_designKey);
      if (raw != null) _design = _DollDesign.fromJson(jsonDecode(raw));
    } catch (_) {
      // Un diseño local dañado no impide abrir el editor.
    }
    if (mounted) setState(() => _loading = false);
  }

  void _edit(void Function(_DollDesign design) update) {
    final next = _design.copy();
    update(next);
    if (jsonEncode(next.toJson()) == jsonEncode(_design.toJson())) return;
    setState(() {
      _undo.add(_design.copy());
      if (_undo.length > 60) _undo.removeAt(0);
      _redo.clear();
      _design = next;
    });
    _saveDebounce?.cancel();
    _saveDebounce = Timer(const Duration(milliseconds: 350), _persist);
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_designKey, jsonEncode(_design.toJson()));
    } catch (_) {
      if (mounted) _message('No se pudo guardar en este dispositivo.');
    }
  }

  void _undoEdit() {
    if (_undo.isEmpty) return;
    setState(() {
      _redo.add(_design.copy());
      _design = _undo.removeLast();
    });
    _persist();
  }

  void _redoEdit() {
    if (_redo.isEmpty) return;
    setState(() {
      _undo.add(_design.copy());
      _design = _redo.removeLast();
    });
    _persist();
  }

  void _reset() {
    _edit((d) {
      final fresh = _DollDesign();
      d.face = fresh.face;
      d.hairstyle = fresh.hairstyle;
      d.hairColor = fresh.hairColor;
      d.makeupTool = fresh.makeupTool;
      d.eyeshadow = fresh.eyeshadow;
      d.blush = fresh.blush;
      d.lipstick = fresh.lipstick;
      d.eyeliner = fresh.eyeliner;
      d.garment = fresh.garment;
      d.garmentColor = fresh.garmentColor;
      d.earrings = fresh.earrings;
      d.necklace = fresh.necklace;
      d.glasses = fresh.glasses;
      d.hairAccessory = fresh.hairAccessory;
      d.nailColor = fresh.nailColor;
    });
    _message('Diseño reiniciado.');
  }

  Future<void> _save() async {
    final controller = TextEditingController(
        text: 'Look ${DateTime.now().millisecondsSinceEpoch % 1000}');
    final name = await showDialog<String>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Guardar look'),
        content: TextField(
          controller: controller,
          autofocus: true,
          maxLength: 28,
          decoration: const InputDecoration(labelText: 'Nombre del diseño'),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('Cancelar')),
          FilledButton(
              onPressed: () => Navigator.pop(dialogContext, controller.text),
              child: const Text('Guardar')),
        ],
      ),
    );
    controller.dispose();
    if (name == null || name.trim().isEmpty) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      final designs = prefs.getStringList(_savedDesignsKey) ?? <String>[];
      designs
          .add(jsonEncode({'name': name.trim(), 'design': _design.toJson()}));
      if (designs.length > 24) designs.removeAt(0);
      await prefs.setStringList(_savedDesignsKey, designs);
      await _persist();
      if (mounted) _message('Diseño guardado en Mis diseños.');
    } catch (_) {
      if (mounted) _message('No se pudo guardar este diseño.');
    }
  }

  Future<void> _showSavedDesigns() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final stored = prefs.getStringList(_savedDesignsKey) ?? <String>[];
      final designs = <Map<String, dynamic>>[];
      for (final item in stored) {
        try {
          final decoded = jsonDecode(item);
          if (decoded is Map<String, dynamic>) designs.add(decoded);
        } catch (_) {
          // Ignore only the broken entry in local saved designs.
        }
      }
      if (!mounted) return;
      if (designs.isEmpty) {
        _message('Aún no tienes diseños guardados.');
        return;
      }
      final selected = await showDialog<Map<String, dynamic>>(
        context: context,
        builder: (dialogContext) => AlertDialog(
          title: const Text('Mis diseños'),
          content: SizedBox(
            width: 380,
            height: 320,
            child: ListView.builder(
              itemCount: designs.length,
              itemBuilder: (_, index) {
                final entry = designs[designs.length - 1 - index];
                return ListTile(
                  leading: const CircleAvatar(
                      backgroundColor: Color(0xFFF2E3F5),
                      child: Icon(Icons.face_3_rounded, color: _salonPurple)),
                  title: Text(entry['name'] as String? ?? 'Look'),
                  subtitle: const Text('Toca para continuar editando'),
                  onTap: () => Navigator.pop(dialogContext, entry),
                );
              },
            ),
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(dialogContext),
                child: const Text('Cerrar')),
          ],
        ),
      );
      if (selected == null || !mounted) return;
      setState(() {
        _undo.add(_design.copy());
        _redo.clear();
        _design = _DollDesign.fromJson(selected['design']);
      });
      await _persist();
      if (mounted) _message('Diseño cargado para seguir editando.');
    } catch (_) {
      if (mounted) _message('No se pudieron cargar los diseños guardados.');
    }
  }

  Future<void> _share() async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await WidgetsBinding.instance.endOfFrame;
      final object = _portraitKey.currentContext?.findRenderObject();
      if (object is! RenderRepaintBoundary) {
        throw StateError('Retrato no disponible');
      }
      final image = await object.toImage(pixelRatio: 2.4);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      image.dispose();
      if (data == null) throw StateError('No se pudo crear la imagen');
      await SharePlus.instance.share(ShareParams(
        title: 'Mi muñeca · María Deluxe',
        text: 'Mira el look que diseñé en Beauty Salon ✨',
        files: [
          XFile.fromData(data.buffer.asUint8List(), mimeType: 'image/png')
        ],
        fileNameOverrides: ['mi-muneca-beauty-salon.png'],
        downloadFallbackEnabled: true,
      ));
    } catch (_) {
      if (mounted) _message('No se pudo compartir el diseño.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _message(String text) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(text)));
  }

  @override
  void dispose() {
    _saveDebounce?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFFFF9F7),
        appBar: AppBar(
          titleSpacing: 4,
          title: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('BEAUTY SALON',
                    style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        color: _salonInk)),
                Text('CREA TU MUÑECA',
                    style: TextStyle(
                        fontSize: 10, letterSpacing: 2, color: _salonInk)),
              ]),
          actions: [
            IconButton(
                tooltip: 'Deshacer',
                onPressed: _undo.isEmpty ? null : _undoEdit,
                icon: const Icon(Icons.undo_rounded)),
            IconButton(
                tooltip: 'Rehacer',
                onPressed: _redo.isEmpty ? null : _redoEdit,
                icon: const Icon(Icons.redo_rounded)),
            PopupMenuButton<String>(
              tooltip: 'Acciones del diseño',
              onSelected: (action) {
                if (action == 'reset') _reset();
                if (action == 'save') _save();
                if (action == 'share') _share();
                if (action == 'saved') _showSavedDesigns();
              },
              itemBuilder: (_) => const [
                PopupMenuItem(
                    value: 'reset',
                    child: ListTile(
                        leading: Icon(Icons.refresh_rounded),
                        title: Text('Reiniciar'))),
                PopupMenuItem(
                    value: 'save',
                    child: ListTile(
                        leading: Icon(Icons.bookmark_add_outlined),
                        title: Text('Guardar diseño'))),
                PopupMenuItem(
                    value: 'saved',
                    child: ListTile(
                        leading: Icon(Icons.collections_bookmark_outlined),
                        title: Text('Mis diseños'))),
                PopupMenuItem(
                    value: 'share',
                    child: ListTile(
                        leading: Icon(Icons.ios_share_rounded),
                        title: Text('Compartir'))),
              ],
            ),
            const SizedBox(width: 4),
          ],
        ),
        body: _loading
            ? const Center(child: CircularProgressIndicator())
            : LayoutBuilder(builder: (context, bounds) {
                final landscape =
                    bounds.maxWidth > bounds.maxHeight && bounds.maxWidth > 620;
                if (landscape) {
                  return Row(children: [
                    Expanded(flex: 5, child: _buildDollStage()),
                    SizedBox(
                        width: mathMin(bounds.maxWidth * .42, 440),
                        child: _buildEditor()),
                  ]);
                }
                return Column(children: [
                  Expanded(flex: 6, child: _buildDollStage()),
                  Expanded(flex: 5, child: _buildEditor()),
                ]);
              }),
      );

  Widget _buildDollStage() => Container(
        margin: const EdgeInsets.fromLTRB(14, 10, 14, 8),
        decoration: BoxDecoration(
          gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Color(0xFFFFF7F7),
                Color(0xFFF8F0F8),
                Color(0xFFF0E7F1)
              ]),
          borderRadius: BorderRadius.circular(30),
          border: Border.all(color: const Color(0xFFE9DEE7)),
        ),
        child: Stack(children: [
          const Positioned.fill(
              child: CustomPaint(painter: _SalonGlowPainter())),
          const Positioned(top: 16, left: 18, child: _SceneSparkles()),
          Positioned.fill(
              child: Padding(
            padding: const EdgeInsets.fromLTRB(22, 12, 22, 8),
            child: RepaintBoundary(
                key: _portraitKey,
                child: Center(
                  child: ConstrainedBox(
                    constraints:
                        const BoxConstraints(maxHeight: 500, maxWidth: 360),
                    child: Container(
                      decoration: BoxDecoration(boxShadow: [
                        BoxShadow(
                          color: const Color(0xFF6C466D).withValues(alpha: .16),
                          blurRadius: 22,
                          offset: const Offset(0, 12),
                        ),
                      ]),
                      child: AspectRatio(
                          aspectRatio: 320 / 410, child: _buildPortrait()),
                    ),
                  ),
                )),
          )),
          Positioned(left: 14, top: 14, child: _faceLabel()),
          Positioned(right: 14, top: 14, child: _levelBadge()),
        ]),
      );

  Widget _faceLabel() => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
            color: Colors.white.withValues(alpha: .88),
            borderRadius: BorderRadius.circular(24)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          const Icon(Icons.face_3_rounded, color: _salonPurple, size: 20),
          const SizedBox(width: 6),
          const Text('Look 7',
              style: TextStyle(
                  color: _salonInk, fontWeight: FontWeight.w700, fontSize: 12)),
        ]),
      );

  Widget _levelBadge() => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
            color: const Color(0xFF56365D),
            borderRadius: BorderRadius.circular(24)),
        child: const Text('CREACIÓN LIBRE',
            style: TextStyle(
                color: Colors.white,
                fontSize: 9,
                fontWeight: FontWeight.w800,
                letterSpacing: 1)),
      );

  Widget _buildPortrait() => Stack(fit: StackFit.expand, children: [
        _hairImage(),
        Image.asset(_faceAsset(_design.face),
            fit: BoxFit.fitWidth,
            alignment: Alignment.topCenter,
            filterQuality: FilterQuality.high),
        ClipRect(
            child: Align(
                alignment: Alignment.topCenter,
                heightFactor: .44,
                child: _hairImage())),
        CustomPaint(painter: _DollWardrobePainter(_design)),
        CustomPaint(painter: _DollMakeupPainter(_design)),
      ]);

  Widget _hairImage() => ColorFiltered(
        colorFilter:
            ColorFilter.mode(_palette[_design.hairColor], BlendMode.modulate),
        child: Image.asset(_hairAsset(_design.hairstyle),
            fit: BoxFit.fitWidth,
            alignment: Alignment.topCenter,
            filterQuality: FilterQuality.high),
      );

  Widget _buildEditor() => Container(
      margin: const EdgeInsets.fromLTRB(10, 2, 10, 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFF0E8EF)),
        boxShadow: [
          BoxShadow(
              color: const Color(0xFF6D5269).withValues(alpha: .07),
              blurRadius: 18,
              offset: const Offset(0, -4)),
        ],
      ),
      child: Column(children: [
        SizedBox(
            height: 62,
            child: ListView.separated(
              padding: const EdgeInsets.fromLTRB(14, 10, 14, 8),
              scrollDirection: Axis.horizontal,
              itemCount: _DollCategory.values.length,
              separatorBuilder: (_, __) => const SizedBox(width: 7),
              itemBuilder: (context, index) {
                final category = _DollCategory.values[index];
                final selected = category == _category;
                return ChoiceChip(
                  label: Text(_categoryLabels[category]!),
                  selected: selected,
                  avatar: Icon(_categoryIcon(category),
                      size: 16, color: selected ? Colors.white : _salonPurple),
                  selectedColor: const Color(0xFF85529A),
                  backgroundColor: const Color(0xFFFFFBFD),
                  side: BorderSide(
                      color: selected
                          ? const Color(0xFF85529A)
                          : const Color(0xFFEAE1E8)),
                  labelStyle: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: selected ? Colors.white : _salonInk),
                  onSelected: (_) => setState(() => _category = category),
                );
              },
            )),
        Expanded(child: _buildOptions()),
        Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 12, 10),
            child: Row(children: [
              const Icon(Icons.touch_app_rounded,
                  size: 18, color: _salonPurple),
              const SizedBox(width: 8),
              Expanded(
                  child: Text(_categoryHint(),
                      style: const TextStyle(
                          color: Color(0xFF716772),
                          fontSize: 11.5,
                          height: 1.25))),
              FilledButton.icon(
                  onPressed: _save,
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF85529A),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                        horizontal: 13, vertical: 10),
                    visualDensity: VisualDensity.compact,
                  ),
                  icon: const Icon(Icons.save_outlined, size: 16),
                  label: const Text('Guardar')),
            ])),
      ]));

  Widget _buildOptions() => AnimatedSwitcher(
        duration: const Duration(milliseconds: 180),
        child: SingleChildScrollView(
            key: ValueKey(_category),
            padding: const EdgeInsets.fromLTRB(16, 7, 16, 6),
            child: _optionsForCategory()),
      );

  Widget _optionsForCategory() => switch (_category) {
        _DollCategory.face => _faceOptions(),
        _DollCategory.makeup => _makeupOptions(),
        _DollCategory.skin => _skinOptions(),
        _DollCategory.hair => _hairOptions(),
        _DollCategory.clothes => _clothesOptions(),
        _DollCategory.accessories => _accessoryOptions(),
        _DollCategory.nails => _nailOptions(),
      };

  Widget _faceOptions() => _optionGrid(
        title: 'ELIGE LOS RASGOS DEL ROSTRO',
        count: 10,
        selected: _design.face,
        child: (index) => Image.asset(_faceAsset(index),
            fit: BoxFit.cover, filterQuality: FilterQuality.high),
        onTap: (index) => _edit((d) => d.face = index),
      );

  Widget _skinOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('TONO DE PIEL'),
        const Text(
            'Los tonos se muestran en distintas ilustraciones de la referencia.',
            style: TextStyle(fontSize: 11, color: Color(0xFF786D75))),
        const SizedBox(height: 12),
        Wrap(spacing: 10, runSpacing: 10, children: [
          for (var i = 0; i < 10; i++)
            GestureDetector(
                onTap: () => _edit((d) => d.face = i),
                child: Container(
                  width: 66,
                  height: 82,
                  padding: const EdgeInsets.all(5),
                  decoration: _selectionDecoration(_design.face == i),
                  child: Image.asset(_faceAsset(i),
                      fit: BoxFit.cover, filterQuality: FilterQuality.high),
                )),
        ]),
      ]);

  Widget _hairOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('PEINADOS DE LA REFERENCIA'),
        const SizedBox(height: 9),
        _optionGrid(
            count: 8,
            selected: _design.hairstyle,
            child: (index) => Image.asset(_hairAsset(index),
                fit: BoxFit.cover, filterQuality: FilterQuality.high),
            onTap: (index) => _edit((d) => d.hairstyle = index)),
        const SizedBox(height: 16),
        _sectionTitle('COLOR DE CABELLO'),
        const SizedBox(height: 10),
        _colorGrid(_design.hairColor, (i) => _edit((d) => d.hairColor = i)),
      ]);

  Widget _makeupOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('ZONA DE MAQUILLAJE'),
        Wrap(spacing: 7, children: [
          for (var i = 0; i < 4; i++)
            ChoiceChip(
              label: Text(['Sombras', 'Rubor', 'Labios', 'Delineado'][i]),
              selected: _design.makeupTool == i,
              selectedColor: const Color(0xFFF2E3F5),
              labelStyle: TextStyle(
                  fontSize: 10,
                  color: _design.makeupTool == i ? _salonPurple : _salonInk),
              onSelected: (_) => setState(() => _design.makeupTool = i),
            ),
        ]),
        const SizedBox(height: 8),
        _sectionTitle('ELIGE EL COLOR'),
        const SizedBox(height: 10),
        _colorGrid(
            _activeMakeupColor,
            (i) => _edit((d) {
                  if (d.makeupTool == 0) d.eyeshadow = i;
                  if (d.makeupTool == 1) d.blush = i;
                  if (d.makeupTool == 2) d.lipstick = i;
                  if (d.makeupTool == 3) d.eyeliner = i;
                })),
        const SizedBox(height: 14),
        _swipeCard(Icons.brush_rounded, 'Aplicación táctil',
            'Elige una paleta y observa el cambio al instante.'),
      ]);

  Widget _clothesOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('PRENDAS PARA EL BUSTO ILUSTRADO'),
        const SizedBox(height: 9),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (var i = 0; i < 6; i++)
            ChoiceChip(
              label: Text(
                  ['Vestido', 'Top', 'Blusa', 'Escote', 'Lazo', 'Blazer'][i]),
              selected: _design.garment == i,
              selectedColor: const Color(0xFFF2E3F5),
              labelStyle: TextStyle(
                  fontSize: 10,
                  color: _design.garment == i ? _salonPurple : _salonInk),
              onSelected: (_) => _edit((d) => d.garment = i),
            ),
        ]),
        const SizedBox(height: 16),
        _sectionTitle('COLOR Y ESTILO'),
        const SizedBox(height: 10),
        _colorGrid(
            _design.garmentColor, (i) => _edit((d) => d.garmentColor = i)),
        const SizedBox(height: 10),
        _swipeCard(Icons.checkroom_rounded, 'Acabado 2D',
            'La ropa se dibuja como una capa sobre los hombros y el pecho visible de la referencia.'),
      ]);

  Widget _accessoryOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('COMPLEMENTOS'),
        const SizedBox(height: 10),
        _accessoryRow('Aretes', Icons.diamond_outlined, _design.earrings, 6,
            (i) => _edit((d) => d.earrings = i)),
        _accessoryRow('Collar', Icons.abc_rounded, _design.necklace, 6,
            (i) => _edit((d) => d.necklace = i)),
        _accessoryRow('Gafas', Icons.remove_red_eye_outlined, _design.glasses,
            4, (i) => _edit((d) => d.glasses = i)),
        _accessoryRow('Cabello', Icons.auto_awesome, _design.hairAccessory, 5,
            (i) => _edit((d) => d.hairAccessory = i)),
        const SizedBox(height: 10),
        _colorGrid(
            _design.garmentColor, (i) => _edit((d) => d.garmentColor = i)),
      ]);

  Widget _nailOptions() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        _sectionTitle('MANICURA'),
        const SizedBox(height: 10),
        Container(
            height: 110,
            decoration: BoxDecoration(
                color: const Color(0xFFFFF4F7),
                borderRadius: BorderRadius.circular(18)),
            child: Center(
                child:
                    Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              for (var i = 0; i < 5; i++)
                Transform.rotate(
                    angle: (i - 2) * .1,
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      width: 24,
                      height: 42,
                      decoration: BoxDecoration(
                          color: const Color(0xFFE8C3B8),
                          borderRadius: BorderRadius.circular(14)),
                      child: Align(
                          alignment: Alignment.topCenter,
                          child: Container(
                              margin: const EdgeInsets.only(top: 5),
                              width: 12,
                              height: 17,
                              decoration: BoxDecoration(
                                  color: _palette[_design.nailColor],
                                  borderRadius: BorderRadius.circular(9),
                                  border: Border.all(
                                      color: Colors.white, width: 1.5)))),
                    )),
            ]))),
        const SizedBox(height: 14),
        _sectionTitle('COLOR DE UÑAS'),
        const SizedBox(height: 10),
        _colorGrid(_design.nailColor, (i) => _edit((d) => d.nailColor = i)),
      ]);

  Widget _optionGrid(
          {required int count,
          required int selected,
          required Widget Function(int) child,
          required ValueChanged<int> onTap,
          String? title}) =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (title != null) ...[
          _sectionTitle(title),
          const SizedBox(height: 10)
        ],
        Wrap(spacing: 9, runSpacing: 9, children: [
          for (var i = 0; i < count; i++)
            GestureDetector(
                onTap: () => onTap(i),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 140),
                  width: 69,
                  height: 88,
                  padding: const EdgeInsets.all(4),
                  decoration: _selectionDecoration(selected == i),
                  child: ClipRRect(
                      borderRadius: BorderRadius.circular(12), child: child(i)),
                )),
        ]),
      ]);

  Widget _colorGrid(int selected, ValueChanged<int> onTap) =>
      Wrap(spacing: 10, runSpacing: 10, children: [
        for (var i = 0; i < _palette.length; i++)
          GestureDetector(
            onTap: () => onTap(i),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 120),
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                  color: _palette[i],
                  shape: BoxShape.circle,
                  border: Border.all(
                      color: selected == i ? _salonPurple : Colors.white,
                      width: selected == i ? 3 : 2),
                  boxShadow: [
                    BoxShadow(
                        color: _salonInk.withValues(alpha: .12),
                        blurRadius: 4,
                        offset: const Offset(0, 2))
                  ]),
              child: selected == i
                  ? const Icon(Icons.check_rounded,
                      size: 17, color: Colors.white)
                  : null,
            ),
          ),
      ]);

  Widget _accessoryRow(String label, IconData icon, int selected, int count,
          ValueChanged<int> onTap) =>
      Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            Icon(icon, size: 17, color: _salonPurple),
            const SizedBox(width: 7),
            Text(label,
                style:
                    const TextStyle(fontWeight: FontWeight.w700, fontSize: 12))
          ]),
          const SizedBox(height: 7),
          Wrap(spacing: 7, children: [
            for (var i = 0; i < count; i++)
              GestureDetector(
                  onTap: () => onTap(i),
                  child: Container(
                    width: 29,
                    height: 29,
                    decoration: BoxDecoration(
                        color: i == 0
                            ? Colors.white
                            : _palette[(i + 5) % _palette.length],
                        shape: BoxShape.circle,
                        border: Border.all(
                            color: selected == i
                                ? _salonPurple
                                : const Color(0xFFE7DDE5),
                            width: selected == i ? 2.5 : 1)),
                    child: i == 0
                        ? const Icon(Icons.remove_rounded,
                            size: 16, color: Color(0xFF948994))
                        : null,
                  )),
          ]),
        ]),
      );

  Widget _sectionTitle(String text) => Text(text,
      style: const TextStyle(
          fontSize: 10,
          letterSpacing: 1.35,
          fontWeight: FontWeight.w800,
          color: Color(0xFF98764B)));
  Widget _swipeCard(IconData icon, String title, String body) => Container(
        margin: const EdgeInsets.only(top: 10),
        padding: const EdgeInsets.all(13),
        decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFFECE1E9))),
        child: Row(children: [
          Icon(icon, color: _salonPurple),
          const SizedBox(width: 10),
          Expanded(
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                Text(title,
                    style: const TextStyle(
                        fontWeight: FontWeight.w700, fontSize: 12)),
                Text(body,
                    style:
                        const TextStyle(fontSize: 10, color: Color(0xFF786D75)))
              ]))
        ]),
      );

  BoxDecoration _selectionDecoration(bool selected) => BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(15),
      border: Border.all(
          color: selected ? _salonPurple : const Color(0xFFE8DDE6),
          width: selected ? 2.5 : 1),
      boxShadow: selected
          ? [
              BoxShadow(
                  color: _salonPurple.withValues(alpha: .14), blurRadius: 8)
            ]
          : null);

  int get _activeMakeupColor => switch (_design.makeupTool) {
        0 => _design.eyeshadow,
        1 => _design.blush,
        2 => _design.lipstick,
        _ => _design.eyeliner
      };
  String _categoryHint() => switch (_category) {
        _DollCategory.face =>
          'Elige entre los rostros ilustrados de la hoja de referencia.',
        _DollCategory.makeup =>
          'Selecciona una zona y aplica el color directamente al retrato.',
        _DollCategory.skin =>
          'Prueba los tonos de piel disponibles en la referencia.',
        _DollCategory.hair =>
          'Combina peinado y color; cada cambio se ve sobre la muñeca.',
        _DollCategory.clothes =>
          'Personaliza el acabado de las prendas visibles en el busto.',
        _DollCategory.accessories =>
          'Activa, quita y recolorea cada complemento.',
        _DollCategory.nails =>
          'La selección de color cambia la muestra de manicura.',
      };

  IconData _categoryIcon(_DollCategory category) => switch (category) {
        _DollCategory.face => Icons.face_3_outlined,
        _DollCategory.makeup => Icons.brush_outlined,
        _DollCategory.skin => Icons.color_lens_outlined,
        _DollCategory.hair => Icons.waves_rounded,
        _DollCategory.clothes => Icons.checkroom_outlined,
        _DollCategory.accessories => Icons.diamond_outlined,
        _DollCategory.nails => Icons.back_hand_outlined,
      };

  String _faceAsset(int index) =>
      'assets/images/doll_layers/face-${(index + 1).toString().padLeft(2, '0')}.png';
  String _hairAsset(int index) =>
      'assets/images/doll_layers/hair-${(index + 1).toString().padLeft(2, '0')}.png';
}

double mathMin(double a, double b) => a < b ? a : b;

class _SalonGlowPainter extends CustomPainter {
  const _SalonGlowPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final glow = Rect.fromCenter(
      center: Offset(size.width * .5, size.height * .52),
      width: size.width * .78,
      height: size.height * .88,
    );
    canvas.drawOval(
      glow,
      Paint()
        ..shader = const RadialGradient(
          colors: [Color(0xFFFFFDFC), Color(0x55FFFFFF), Color(0x00FFFFFF)],
          stops: [0, .58, 1],
        ).createShader(glow),
    );
  }

  @override
  bool shouldRepaint(covariant _SalonGlowPainter oldDelegate) => false;
}

class _SceneSparkles extends StatelessWidget {
  const _SceneSparkles();
  @override
  Widget build(BuildContext context) => const Icon(Icons.auto_awesome_rounded,
      size: 22, color: Color(0xFFD6B05D));
}

class _DollWardrobePainter extends CustomPainter {
  final _DollDesign design;
  const _DollWardrobePainter(this.design);

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 320;
    canvas.save();
    canvas.scale(scale);
    final color = _palette[design.garmentColor];
    final garment = Path()
      ..moveTo(0, 349)
      ..quadraticBezierTo(40, 337, 77, 348)
      ..quadraticBezierTo(102, 357, 119, 369)
      ..quadraticBezierTo(133, 380, 145, 383)
      ..lineTo(175, 383)
      ..quadraticBezierTo(189, 380, 201, 369)
      ..quadraticBezierTo(222, 351, 246, 346)
      ..quadraticBezierTo(280, 338, 320, 351)
      ..lineTo(320, 410)
      ..lineTo(0, 410)
      ..close();
    canvas.drawPath(garment, Paint()..color = color);
    canvas.drawPath(
        garment,
        Paint()
          ..color = Colors.white.withValues(alpha: .34)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2);
    final neckline = Paint()
      ..color = color.computeLuminance() > .45
          ? const Color(0xFF714050)
          : Colors.white.withValues(alpha: .85)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;
    if (design.garment == 3) {
      canvas.drawArc(const Rect.fromLTWH(109, 343, 102, 55), math.pi, math.pi,
          false, neckline);
    } else if (design.garment == 4) {
      final bow = Paint()
        ..color = _palette[(design.garmentColor + 7) % _palette.length];
      canvas.drawOval(
          Rect.fromCenter(center: Offset(160, 374), width: 38, height: 20),
          bow);
      canvas.drawCircle(const Offset(160, 374), 6, Paint()..color = color);
    } else {
      canvas.drawPath(
          Path()
            ..moveTo(119, 368)
            ..quadraticBezierTo(160, 393, 201, 368),
          neckline);
    }
    if (design.garment == 2 || design.garment == 5) {
      final seam = Paint()
        ..color = Colors.white.withValues(alpha: .65)
        ..strokeWidth = 2;
      canvas.drawLine(const Offset(160, 382), const Offset(160, 410), seam);
      if (design.garment == 5) {
        canvas.drawLine(const Offset(132, 366), const Offset(160, 397), seam);
        canvas.drawLine(const Offset(188, 366), const Offset(160, 397), seam);
      }
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _DollWardrobePainter oldDelegate) =>
      oldDelegate.design != design;
}

class _DollMakeupPainter extends CustomPainter {
  final _DollDesign design;
  const _DollMakeupPainter(this.design);
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 320;
    canvas.save();
    canvas.scale(s);
    _paintSoftColor(canvas, const Offset(112, 141), const Size(62, 28),
        _palette[design.eyeshadow], .42);
    _paintSoftColor(canvas, const Offset(208, 141), const Size(62, 28),
        _palette[design.eyeshadow], .42);
    _paintSoftColor(canvas, const Offset(83, 197), const Size(58, 38),
        _palette[design.blush], .46);
    _paintSoftColor(canvas, const Offset(237, 197), const Size(58, 38),
        _palette[design.blush], .46);
    final lip = Path()
      ..moveTo(139, 250)
      ..cubicTo(145, 242, 153, 240, 160, 246)
      ..cubicTo(167, 240, 175, 242, 181, 250)
      ..cubicTo(175, 261, 167, 266, 160, 264)
      ..cubicTo(153, 266, 145, 261, 139, 250)
      ..close();
    canvas.drawPath(
        lip,
        Paint()
          ..color = _palette[design.lipstick].withValues(alpha: .36)
          ..blendMode = BlendMode.softLight
          ..isAntiAlias = true);
    if (design.eyeliner > 0) {
      final liner = Paint()
        ..color = _palette[design.eyeliner]
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.8
        ..strokeCap = StrokeCap.round;
      canvas.drawArc(const Rect.fromLTWH(82, 132, 60, 23), math.pi * 1.04,
          math.pi * .88, false, liner);
      canvas.drawArc(const Rect.fromLTWH(178, 132, 60, 23), math.pi * 1.08,
          math.pi * .88, false, liner);
    }
    _paintAccessories(canvas);
    canvas.restore();
  }

  void _paintSoftColor(
      Canvas canvas, Offset center, Size size, Color color, double opacity) {
    final rect =
        Rect.fromCenter(center: center, width: size.width, height: size.height);
    final gradient = RadialGradient(
      center: Alignment.center,
      radius: 1,
      colors: [
        color.withValues(alpha: opacity),
        color.withValues(alpha: opacity * .62),
        color.withValues(alpha: opacity * .22),
        color.withValues(alpha: 0),
      ],
      stops: const [0, .38, .72, 1],
    ).createShader(rect);
    canvas.drawOval(
      rect,
      Paint()
        ..shader = gradient
        ..blendMode = BlendMode.softLight
        ..isAntiAlias = true,
    );
  }

  void _paintAccessories(Canvas canvas) {
    final gold = Paint()
      ..color = _palette[(design.garmentColor + 12) % _palette.length];
    if (design.earrings > 0) {
      final style = design.earrings % 3;
      if (style == 1) {
        canvas.drawCircle(
            const Offset(34, 195), 8, Paint()..color = Colors.white);
        canvas.drawCircle(
            const Offset(286, 195), 8, Paint()..color = Colors.white);
      } else {
        canvas.drawOval(
            Rect.fromCenter(
                center: Offset(34, 205),
                width: style == 2 ? 13 : 7,
                height: 23),
            gold);
        canvas.drawOval(
            Rect.fromCenter(
                center: Offset(286, 205),
                width: style == 2 ? 13 : 7,
                height: 23),
            gold);
      }
    }
    if (design.necklace > 0) {
      final necklace = Paint()
        ..color = gold.color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2;
      canvas.drawArc(const Rect.fromLTWH(105, 287, 110, 86), .18, math.pi - .36,
          false, necklace);
      canvas.drawCircle(
          const Offset(160, 364), 4 + (design.necklace % 3).toDouble(), gold);
    }
    if (design.glasses > 0) {
      final glasses = Paint()
        ..color = _palette[(design.glasses * 3) % _palette.length]
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3;
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              const Rect.fromLTWH(73, 132, 68, 43), const Radius.circular(17)),
          glasses);
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              const Rect.fromLTWH(179, 132, 68, 43), const Radius.circular(17)),
          glasses);
      canvas.drawLine(const Offset(141, 150), const Offset(179, 150), glasses);
    }
    if (design.hairAccessory > 0) {
      final ornament = Paint()
        ..color = _palette[(design.hairAccessory + 11) % _palette.length];
      if (design.hairAccessory == 1) {
        canvas.drawCircle(const Offset(93, 43), 9, ornament);
        canvas.drawCircle(const Offset(105, 37), 6, ornament);
      } else if (design.hairAccessory == 2) {
        canvas.drawPath(
            Path()
              ..moveTo(125, 33)
              ..lineTo(160, 4)
              ..lineTo(195, 33)
              ..close(),
            ornament);
      } else {
        canvas.drawCircle(
            Offset(90 + design.hairAccessory * 8, 29), 7, ornament);
        canvas.drawCircle(
            Offset(99 + design.hairAccessory * 8, 29), 7, ornament);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _DollMakeupPainter oldDelegate) => true;
}
