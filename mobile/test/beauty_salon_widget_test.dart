import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:maria_deluxe/game/beauty_salon_engine.dart';
import 'package:maria_deluxe/widgets/beauty_salon_game.dart';

void main() {
  testWidgets('la pantalla móvil recupera recepción y flujo de tratamientos',
      (tester) async {
    SharedPreferences.setMockInitialValues({});
    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const MaterialApp(home: BeautySalonGamePage()));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));

    expect(find.text('BEAUTY SALON'), findsOneWidget);
    expect(find.text('RECEPCIÓN'), findsWidgets);
    expect(find.text('RECIBIR CLIENTA'), findsOneWidget);
    expect(find.text('CREA TU MUÑECA'), findsNothing);
    expect(tester.takeException(), isNull);

    await tester.tap(find.text('RECIBIR CLIENTA'));
    await tester.pump();
    expect(find.text('RITUAL CAPILAR'), findsWidgets);
    expect(find.text('PASOS DEL CABELLO'), findsOneWidget);
    expect(find.text('COMPLETA EL RITUAL'), findsOneWidget);

    // A tap on the stage control is not allowed to advance the session.
    expect(find.text('Tratamiento facial'), findsNothing);
    expect(tester.takeException(), isNull);
  });

  test('the treatment model still requires explicit stage progression', () {
    final engine = BeautySalonEngine();
    expect(engine.session.stage, SalonStage.welcome);
    expect(engine.advance(), isTrue);
    expect(engine.session.stage, SalonStage.hair);
    engine.addHairProgress(100);
    expect(engine.session.stage, SalonStage.hair);
    expect(engine.advance(), isFalse);
  });
}
