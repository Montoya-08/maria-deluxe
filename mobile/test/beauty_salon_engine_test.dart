import 'package:flutter_test/flutter_test.dart';
import 'package:maria_deluxe/game/beauty_salon_engine.dart';

void main() {
  group('BeautySalonEngine', () {
    test('progreso inicial y bloqueo de clientas', () {
      final engine = BeautySalonEngine();
      expect(engine.session.stage, SalonStage.welcome);
      expect(engine.clientIndex, 0);
      expect(engine.isClientUnlocked(0), isTrue);
      expect(engine.isClientUnlocked(1), isFalse);
      expect(engine.progress.coins, 0);
      expect(engine.canAdvance, isTrue);
    });

    test('el ritual completo avanza por todas las estaciones y puntúa', () {
      final engine = BeautySalonEngine();

      expect(engine.advance(), isTrue);
      expect(engine.session.stage, SalonStage.hair);
      for (final step in HairStep.values) {
        engine.selectHairStep(step);
        engine.addHairProgress(100);
      }
      expect(engine.hairComplete, isTrue);
      expect(engine.advance(), isTrue);
      expect(engine.session.stage, SalonStage.facial);

      for (final step in FacialStep.values) {
        if (step == FacialStep.extract) {
          for (final point in blemishPoints) {
            expect(engine.removeBlemish(point.id), isTrue);
          }
        } else {
          engine.selectFacialStep(step);
          engine.addFacialProgress(100);
        }
      }
      expect(engine.faceComplete, isTrue);
      expect(engine.advance(), isTrue);
      expect(engine.session.stage, SalonStage.makeup);

      engine.setMakeupOption(MakeupTool.foundation, 'foundation-ivory');
      engine.setMakeupOption(MakeupTool.blush, 'petal');
      engine.setMakeupOption(MakeupTool.eyeshadow, 'champagne');
      engine.setMakeupOption(MakeupTool.lipstick, 'rose-lip');
      engine.setMakeupOption(MakeupTool.eyeliner, 'wing');
      for (final tool in [
        MakeupTool.foundation,
        MakeupTool.blush,
        MakeupTool.eyeshadow,
        MakeupTool.lipstick,
        MakeupTool.eyeliner,
      ]) {
        engine.addMakeupProgress(tool, .8);
      }
      expect(engine.makeupComplete, isTrue);
      expect(engine.advance(), isTrue);
      expect(engine.session.stage, SalonStage.reveal);

      final result = engine.session.result;
      expect(result, isNotNull);
      expect(result!.score, greaterThanOrEqualTo(70));
      expect(result.stars, greaterThanOrEqualTo(3));
      expect(result.coins, greaterThan(0));
      expect(engine.progress.completed.containsKey(engine.client.id), isTrue);
      expect(engine.progress.coins, result.coins);
      expect(engine.playerLevel, 2);
      expect(engine.isClientUnlocked(1), isTrue);
    });

    test('los pasos tap y los gestos actualizan el tratamiento', () {
      final engine = BeautySalonEngine();
      engine.advance();
      engine.addHairProgress(4);
      expect(engine.session.treatment.hair[HairStep.wet], 4);
      engine.selectHairStep(HairStep.shampoo);
      engine.addHairProgress(30);
      expect(engine.session.treatment.hair[HairStep.shampoo], 30);
      expect(
        engine.session.treatment.hair[HairStep.wet],
        4,
        reason: 'cada paso guarda su propio progreso',
      );

      engine.advance();
      expect(engine.session.stage, SalonStage.hair);
    });

    test('la espuma desaparece progresivamente durante el enjuague', () {
      final engine = BeautySalonEngine();
      engine.advance();
      engine.session.treatment.hair[HairStep.shampoo] = 100;

      expect(engine.shampooFoamOpacity, 1);
      engine.session.treatment.hair[HairStep.rinse] = 40;
      expect(engine.shampooFoamOpacity, closeTo(.6, .001));
      engine.session.treatment.hair[HairStep.rinse] = 100;
      expect(engine.shampooFoamOpacity, 0);
    });

    test('un gesto completado no cambia de herramienta sin pulsar siguiente',
        () {
      final engine = BeautySalonEngine();
      engine.advance();

      engine.addHairProgress(100);
      expect(engine.session.activeHairStep, HairStep.wet);
      expect(engine.session.treatment.hair[HairStep.shampoo], 0);
      expect(engine.advanceHairStep(), isTrue);
      expect(engine.session.activeHairStep, HairStep.shampoo);
      for (final step in HairStep.values) {
        engine.selectHairStep(step);
        engine.addHairProgress(100);
      }

      expect(engine.advance(), isTrue);
      expect(engine.session.stage, SalonStage.facial);
      engine.addFacialProgress(100);
      expect(engine.session.activeFacialStep, FacialStep.cleanse);
      expect(engine.session.treatment.face[FacialStep.scrub], 0);
      expect(engine.advanceFacialStep(), isTrue);
      expect(engine.session.activeFacialStep, FacialStep.scrub);
    });

    test('el progreso se serializa y recupera', () {
      final progress = SalonProgress(
        coins: 240,
        completed: {
          'valentina': CompletedClient(
            score: 94,
            bestScore: 96,
            stars: 5,
            coinsEarned: 132,
            completedAt: DateTime.utc(2026, 1, 2, 3, 4),
          ),
        },
        unlockedItems: {'hair:braid', 'item:dress-black'},
      );
      final restored = SalonProgress.decode(progress.encode());
      expect(restored.coins, 240);
      expect(restored.completed['valentina']!.bestScore, 96);
      expect(restored.completed['valentina']!.stars, 5);
      expect(restored.unlockedItems, contains('hair:braid'));
      expect(restored.unlockedItems, contains('item:dress-black'));

      final broken = SalonProgress.decode('{no es json');
      expect(broken.coins, 0);
      expect(broken.completed, isEmpty);
    });

    test('el cabello inicial conserva su silueta suelta', () {
      final engine = BeautySalonEngine();
      expect(engine.session.look.hairstyleId, 'waves');
    });
  });
}
