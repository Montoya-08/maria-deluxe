import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:webview_flutter/webview_flutter.dart';

class Category3DShowcase extends StatefulWidget {
  final ValueChanged<String> onCategorySelected;

  const Category3DShowcase({
    super.key,
    required this.onCategorySelected,
  });

  @override
  State<Category3DShowcase> createState() => _Category3DShowcaseState();
}

class _Category3DShowcaseState extends State<Category3DShowcase> {
  static const _categories = [
    ('Maquillaje', 'maquillaje'),
    ('Accesorios', 'accesorios'),
    ('Capilares', 'capilares'),
    ('Skin Care', 'skin-care'),
    ('Corporales', 'corporales'),
    ('Bloqueadores', 'bloqueadores'),
    ('Uñas', 'unas'),
    ('Niños', 'ninos'),
  ];

  final _flipped = List<bool>.filled(_categories.length, false);
  late final WebViewController _controller;
  bool _ready = false;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController();
    unawaited(_loadShowcase());
  }

  Future<void> _loadShowcase() async {
    try {
      await _controller.setJavaScriptMode(JavaScriptMode.unrestricted);
      await _controller.setBackgroundColor(const Color(0x00000000));
      await _controller.addJavaScriptChannel(
        'Category3DLog',
        onMessageReceived: (message) =>
            debugPrint('Category 3D: ${message.message}'),
      );
      await _controller.setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (url) {
            unawaited(_checkWebGl());
          },
          onWebResourceError: (error) {
            debugPrint('Category 3D resource error: ${error.description}');
          },
        ),
      );
      await _controller.loadFlutterAsset('assets/three/categories.html');
    } catch (_) {
      if (mounted) setState(() => _failed = true);
    }
  }

  Future<void> _checkWebGl() async {
    for (var attempt = 0; attempt < 12; attempt++) {
      try {
        final result = await _controller.runJavaScriptReturningResult(
          'window.categoryShowcaseReady === true',
        );
        final ready = result == true || result.toString().replaceAll('"', '') == 'true';
        if (ready) {
          if (mounted) {
            setState(() {
              _ready = true;
              _failed = false;
            });
          }
          return;
        }
      } catch (error) {
        debugPrint('Category 3D readiness check failed: $error');
      }
      await Future<void>.delayed(const Duration(milliseconds: 250));
    }
    if (mounted) setState(() => _failed = true);
  }

  void _tapCategory(int index) {
    if (_failed) {
      widget.onCategorySelected(_categories[index].$2);
      return;
    }

    if (!_flipped[index]) {
      setState(() => _flipped[index] = true);
      if (_ready) {
        unawaited(_controller.runJavaScript('window.flipCategory($index)'));
      }
      return;
    }

    setState(() => _flipped[index] = false);
    if (_ready) {
      unawaited(_controller.runJavaScript('window.flipCategory($index)'));
    }
    widget.onCategorySelected(_categories[index].$2);
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, constraints) {
          const spacing = 12.0;
          final tileWidth = (constraints.maxWidth - spacing) / 2;
          final tileHeight = tileWidth / 0.8;
          final gridHeight = tileHeight * 4 + spacing * 3;

          return SizedBox(
            height: gridHeight,
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (!_failed)
                  IgnorePointer(child: WebViewWidget(controller: _controller)),
                if (_ready || _failed)
                  GridView.builder(
                    padding: EdgeInsets.zero,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _categories.length,
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      childAspectRatio: 0.8,
                      crossAxisSpacing: spacing,
                      mainAxisSpacing: spacing,
                    ),
                    itemBuilder: (context, index) => Semantics(
                      button: true,
                      label: _flipped[index]
                          ? 'Abrir ${_categories[index].$1}'
                          : 'Ver modelo 3D de ${_categories[index].$1}',
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: () => _tapCategory(index),
                        child: _failed
                            ? _CategoryFallback(name: _categories[index].$1)
                            : const SizedBox.expand(),
                      ),
                    ),
                  ),
                if (!_ready && !_failed)
                  const Center(
                    child: CircularProgressIndicator(
                      color: Color(0xFFC9A465),
                      strokeWidth: 2,
                    ),
                  ),
              ],
            ),
          );
        },
      );
}

class _CategoryFallback extends StatelessWidget {
  final String name;

  const _CategoryFallback({required this.name});

  @override
  Widget build(BuildContext context) => DecoratedBox(
        decoration: BoxDecoration(
          color: const Color(0xFFF5EDE4),
          borderRadius: BorderRadius.circular(26),
          border: Border.all(color: const Color(0xFFEBD5C8)),
        ),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.auto_awesome,
                size: 38,
                color: Color(0xFF9C763B),
              ),
              const SizedBox(height: 12),
              Text(name, style: const TextStyle(fontWeight: FontWeight.w600)),
            ],
          ),
        ),
      );
}
