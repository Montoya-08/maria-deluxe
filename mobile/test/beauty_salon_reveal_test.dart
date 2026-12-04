import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:maria_deluxe/game/beauty_salon_engine.dart';
import 'package:maria_deluxe/widgets/beauty_salon_reveal.dart';
import 'package:maria_deluxe/widgets/beauty_salon_stage.dart';

BeautySalonEngine _completedEngine() {
  final engine = BeautySalonEngine();
  final session = engine.session;
  for (final step in HairStep.values) {
    session.treatment.hair[step] = 100;
  }
  for (final step in FacialStep.values) {
    session.treatment.face[step] = 100;
  }
  session.treatment.removedBlemishes.addAll(
    blemishPoints.map((point) => point.id),
  );
  for (final tool in MakeupTool.values) {
    session.makeupCoverage[tool] = 1;
  }
  session.look
    ..hairColorId = 'chestnut'
    ..hairstyleId = 'waves'
    ..lipstickId = 'rose-lip'
    ..blushId = 'petal'
    ..eyeshadowId = 'champagne';
  session.stage = SalonStage.makeup;
  expect(engine.advance(), isTrue);
  expect(engine.session.stage, SalonStage.reveal);
  return engine;
}

void main() {
  testWidgets('la revelación muestra antes/después y resultados',
      (tester) async {
    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final engine = _completedEngine();
    final key = GlobalKey();
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SalonRevealView(
            engine: engine,
            revealKey: key,
            fraction: .58,
            onFractionChanged: (_) {},
            onNext: () {},
            onReplay: () {},
            onShare: () {},
            sharing: false,
          ),
        ),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));

    expect(find.text('Quedó espectacular.'), findsOneWidget);
    expect(find.text('ANTES'), findsOneWidget);
    expect(find.text('DESPUÉS'), findsOneWidget);
    expect(find.text('SIGUIENTE CLIENTA'), findsOneWidget);
    expect(find.text('COMPARTIR'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('las estaciones facial y maquillaje se pintan sin errores',
      (tester) async {
    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final engine = BeautySalonEngine();
    engine.session.stage = SalonStage.facial;
    engine.session.activeFacialStep = FacialStep.mask;
    engine.session.treatment.face[FacialStep.mask] = 55;

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SizedBox(
            width: 390,
            height: 500,
            child: SalonStageView(
              client: engine.client,
              look: engine.session.look,
              treatment: engine.session.treatment,
              stage: engine.session.stage,
              activeInteraction: engine.activeInteraction,
              activeHairStep: engine.session.activeHairStep,
              activeFacialStep: engine.session.activeFacialStep,
              makeupCoverage: engine.session.makeupCoverage,
              activeMakeupTool: MakeupTool.foundation,
              onEffort: (_) {},
              onBlemish: (_) {},
            ),
          ),
        ),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    expect(tester.takeException(), isNull);

    engine.session.stage = SalonStage.makeup;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SizedBox(
            width: 390,
            height: 500,
            child: SalonStageView(
              client: engine.client,
              look: engine.session.look,
              treatment: engine.session.treatment,
              stage: engine.session.stage,
              activeInteraction: engine.activeInteraction,
              activeHairStep: engine.session.activeHairStep,
              activeFacialStep: engine.session.activeFacialStep,
              makeupCoverage: engine.session.makeupCoverage,
              activeMakeupTool: MakeupTool.foundation,
              onEffort: (_) {},
              onBlemish: (_) {},
            ),
          ),
        ),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    expect(tester.takeException(), isNull);
  });
}
