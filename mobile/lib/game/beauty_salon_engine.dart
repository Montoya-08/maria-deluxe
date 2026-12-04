import 'dart:convert';
import 'dart:math' as math;
import 'dart:ui' show Color;

/// Motor y datos del juego móvil Beauty Salon.
///
/// Este archivo es exclusivo de la app Flutter (Android/iOS). No se comparte
/// con la versión web y guarda su progreso bajo una clave independiente.

enum SalonStage { welcome, hair, facial, makeup, reveal }

enum HairStep { wet, shampoo, massage, rinse, condition, dry, comb }

enum FacialStep { cleanse, scrub, extract, mask, maskRinse, moisturize }

enum MakeupTool {
  foundation,
  blush,
  eyeshadow,
  eyeliner,
  mascara,
  lipstick,
  highlight,
  detail,
}

enum SalonTarget { hair, face }

enum SalonInteractionMode { hold, move, tap }

enum SalonEffect { water, foam, cream, sparkle, steam, comb, petal }

enum WardrobeCategory {
  dress,
  top,
  skirt,
  shoes,
  necklace,
  earrings,
  bag,
  crown,
}

class SkinTone {
  final String id;
  final String name;
  final Color color;
  final Color shade;
  final Color light;

  const SkinTone(this.id, this.name, this.color, this.shade, this.light);
}

class HairColorOption {
  final String id;
  final String name;
  final Color color;
  final Color dark;
  final Color light;
  final List<String> tags;

  const HairColorOption(
    this.id,
    this.name,
    this.color,
    this.dark,
    this.light,
    this.tags,
  );
}

class HairStyleOption {
  final String id;
  final String name;
  final String description;
  final List<String> tags;
  final int unlockLevel;
  final int cost;

  const HairStyleOption(
    this.id,
    this.name,
    this.description,
    this.tags,
    this.unlockLevel, {
    this.cost = 0,
  });
}

class MakeupOption {
  final String id;
  final String name;
  final Color color;
  final List<String> tags;

  const MakeupOption(this.id, this.name, this.color, this.tags);
}

class EyelinerOption {
  final String id;
  final String name;
  final Color color;
  final String type;
  final List<String> tags;

  const EyelinerOption(
    this.id,
    this.name,
    this.color,
    this.type,
    this.tags,
  );
}

class MascaraOption {
  final String id;
  final String name;
  final String type;
  final List<String> tags;

  const MascaraOption(this.id, this.name, this.type, this.tags);
}

class FaceDetailOption {
  final String id;
  final String name;
  final Color color;
  final List<String> tags;

  const FaceDetailOption(this.id, this.name, this.color, this.tags);
}

class MaskOption {
  final String id;
  final String name;
  final Color color;
  final Color glow;
  final String description;

  const MaskOption(
    this.id,
    this.name,
    this.color,
    this.glow,
    this.description,
  );
}

class WardrobeItem {
  final String id;
  final WardrobeCategory category;
  final String name;
  final Color color;
  final Color secondary;
  final String variant;
  final List<String> tags;
  final int unlockLevel;
  final int cost;

  const WardrobeItem(
    this.id,
    this.category,
    this.name,
    this.color,
    this.secondary,
    this.variant,
    this.tags,
    this.unlockLevel, {
    this.cost = 0,
  });
}

class ClientPreferences {
  final List<String> tags;
  final List<String> styleNotes;
  final List<String> hairColorIds;
  final List<String> hairstyleIds;
  final List<String> lipstickIds;
  final List<String> wardrobeIds;

  const ClientPreferences({
    required this.tags,
    required this.styleNotes,
    required this.hairColorIds,
    required this.hairstyleIds,
    required this.lipstickIds,
    required this.wardrobeIds,
  });
}

class ClientDefinition {
  final String id;
  final String name;
  final int level;
  final String title;
  final String brief;
  final String quoteBefore;
  final String quoteAfter;
  final String skinToneId;
  final String hairColorId;
  final String hairstyleId;
  final Color robeColor;
  final Color eyeColor;
  final int reward;
  final ClientPreferences preferences;

  const ClientDefinition({
    required this.id,
    required this.name,
    required this.level,
    required this.title,
    required this.brief,
    required this.quoteBefore,
    required this.quoteAfter,
    required this.skinToneId,
    required this.hairColorId,
    required this.hairstyleId,
    required this.robeColor,
    required this.eyeColor,
    required this.reward,
    required this.preferences,
  });
}

class CompletedClient {
  final int score;
  final int bestScore;
  final int stars;
  final int coinsEarned;
  final DateTime completedAt;

  const CompletedClient({
    required this.score,
    required this.bestScore,
    required this.stars,
    required this.coinsEarned,
    required this.completedAt,
  });

  Map<String, dynamic> toJson() => {
        'score': score,
        'bestScore': bestScore,
        'stars': stars,
        'coinsEarned': coinsEarned,
        'completedAt': completedAt.toIso8601String(),
      };

  factory CompletedClient.fromJson(Map<String, dynamic> json) {
    return CompletedClient(
      score: (json['score'] as num?)?.toInt() ?? 0,
      bestScore: (json['bestScore'] as num?)?.toInt() ?? 0,
      stars: (json['stars'] as num?)?.toInt() ?? 0,
      coinsEarned: (json['coinsEarned'] as num?)?.toInt() ?? 0,
      completedAt: DateTime.tryParse(json['completedAt'] as String? ?? '') ??
          DateTime.now(),
    );
  }
}

class SalonProgress {
  int coins;
  Map<String, CompletedClient> completed;
  Set<String> unlockedItems;

  SalonProgress({
    this.coins = 0,
    Map<String, CompletedClient>? completed,
    Set<String>? unlockedItems,
  })  : completed = completed ?? <String, CompletedClient>{},
        unlockedItems = unlockedItems ?? <String>{};

  int get completedCount => completed.length;

  Map<String, dynamic> toJson() => {
        'coins': coins,
        'completed':
            completed.map((key, value) => MapEntry(key, value.toJson())),
        'unlockedItems': unlockedItems.toList(),
      };

  static SalonProgress fromJson(Map<String, dynamic> json) {
    final rawCompleted = json['completed'];
    final completed = <String, CompletedClient>{};
    if (rawCompleted is Map) {
      rawCompleted.forEach((key, value) {
        if (value is Map<String, dynamic>) {
          completed[key.toString()] = CompletedClient.fromJson(value);
        } else if (value is Map) {
          completed[key.toString()] =
              CompletedClient.fromJson(Map<String, dynamic>.from(value));
        }
      });
    }
    final rawUnlocked = json['unlockedItems'];
    return SalonProgress(
      coins: (json['coins'] as num?)?.toInt() ?? 0,
      completed: completed,
      unlockedItems: rawUnlocked is List
          ? rawUnlocked.map((item) => item.toString()).toSet()
          : <String>{},
    );
  }

  String encode() => jsonEncode(toJson());

  static SalonProgress decode(String? raw) {
    if (raw == null || raw.isEmpty) return SalonProgress();
    try {
      final decoded = jsonDecode(raw);
      if (decoded is Map<String, dynamic>) {
        return SalonProgress.fromJson(decoded);
      }
      if (decoded is Map) {
        return SalonProgress.fromJson(Map<String, dynamic>.from(decoded));
      }
    } catch (_) {
      // Un guardado antiguo o corrupto no debe romper el juego.
    }
    return SalonProgress();
  }
}

class SalonLook {
  String skinToneId;
  String hairColorId;
  String hairstyleId;
  String? foundationId;
  String? blushId;
  String? eyeshadowId;
  String? eyelinerId;
  String? mascaraId;
  String? lipstickId;
  String? highlightId;
  String? faceDetailId;
  String outfitType;
  String? dressId;
  String? topId;
  String? skirtId;
  String? shoesId;
  String? necklaceId;
  String? earringsId;
  String? bagId;
  String? crownId;

  SalonLook({
    required this.skinToneId,
    required this.hairColorId,
    required this.hairstyleId,
    this.foundationId,
    this.blushId,
    this.eyeshadowId,
    this.eyelinerId,
    this.mascaraId,
    this.lipstickId,
    this.highlightId,
    this.faceDetailId,
    this.outfitType = 'separates',
    this.dressId,
    this.topId,
    this.skirtId,
    this.shoesId,
    this.necklaceId,
    this.earringsId,
    this.bagId,
    this.crownId,
  });

  factory SalonLook.initialFor(ClientDefinition client) => SalonLook(
        skinToneId: client.skinToneId,
        hairColorId: client.hairColorId,
        hairstyleId: 'waves',
      );

  SalonLook copy() => SalonLook(
        skinToneId: skinToneId,
        hairColorId: hairColorId,
        hairstyleId: hairstyleId,
        foundationId: foundationId,
        blushId: blushId,
        eyeshadowId: eyeshadowId,
        eyelinerId: eyelinerId,
        mascaraId: mascaraId,
        lipstickId: lipstickId,
        highlightId: highlightId,
        faceDetailId: faceDetailId,
        outfitType: outfitType,
        dressId: dressId,
        topId: topId,
        skirtId: skirtId,
        shoesId: shoesId,
        necklaceId: necklaceId,
        earringsId: earringsId,
        bagId: bagId,
        crownId: crownId,
      );
}

class SalonTreatment {
  final Map<HairStep, double> hair;
  final Map<FacialStep, double> face;
  final Set<String> removedBlemishes;
  String maskId;

  SalonTreatment({
    Map<HairStep, double>? hair,
    Map<FacialStep, double>? face,
    Set<String>? removedBlemishes,
    this.maskId = 'rose',
  })  : hair = hair ?? {for (final step in HairStep.values) step: 0},
        face = face ?? {for (final step in FacialStep.values) step: 0},
        removedBlemishes = removedBlemishes ?? <String>{};

  SalonTreatment cleanCopy({
    bool keepMask = false,
  }) =>
      SalonTreatment(
        hair: {for (final step in HairStep.values) step: 100},
        face: {
          for (final step in FacialStep.values)
            step: keepMask && step == FacialStep.mask ? face[step] ?? 0 : 100,
        },
        removedBlemishes: blemishPoints.map((point) => point.id).toSet(),
        maskId: maskId,
      );
}

double shampooFoamOpacityFor(SalonTreatment treatment) {
  final shampoo = (treatment.hair[HairStep.shampoo] ?? 0) / 100;
  final massage = (treatment.hair[HairStep.massage] ?? 0) / 100;
  final rinsed = ((treatment.hair[HairStep.rinse] ?? 0) / 100).clamp(0.0, 1.0);
  final lather = math.max(shampoo, massage * .55).clamp(0.0, 1.0);
  return (lather * (1 - rinsed)).clamp(0.0, 1.0).toDouble();
}

class SalonResult {
  final int score;
  final int stars;
  final int coins;
  final int treatmentScore;
  final int makeupScore;
  final int hairScore;
  final List<String> matchedHints;
  final String reaction;

  const SalonResult({
    required this.score,
    required this.stars,
    required this.coins,
    required this.treatmentScore,
    required this.makeupScore,
    required this.hairScore,
    required this.matchedHints,
    required this.reaction,
  });
}

class SalonSession {
  final int clientIndex;
  SalonStage stage;
  HairStep activeHairStep;
  FacialStep activeFacialStep;
  final SalonTreatment treatment;
  final SalonLook look;
  final Map<MakeupTool, double> makeupCoverage;
  SalonResult? result;

  SalonSession({
    required this.clientIndex,
    required this.look,
    required this.treatment,
    this.stage = SalonStage.welcome,
    this.activeHairStep = HairStep.wet,
    this.activeFacialStep = FacialStep.cleanse,
    Map<MakeupTool, double>? makeupCoverage,
    this.result,
  }) : makeupCoverage =
            makeupCoverage ?? {for (final tool in MakeupTool.values) tool: 0};
}

class BlemishPoint {
  final String id;
  final double x;
  final double y;
  final double size;

  const BlemishPoint(this.id, this.x, this.y, this.size);
}

class StageInteraction {
  final SalonTarget target;
  final SalonInteractionMode mode;
  final SalonEffect effect;
  final String instruction;

  const StageInteraction({
    required this.target,
    required this.mode,
    required this.effect,
    required this.instruction,
  });
}

class HairStepInfo {
  final String label;
  final String short;
  final String instruction;
  final SalonInteractionMode mode;
  final SalonEffect effect;

  const HairStepInfo({
    required this.label,
    required this.short,
    required this.instruction,
    required this.mode,
    required this.effect,
  });
}

class FacialStepInfo {
  final String label;
  final String short;
  final String instruction;
  final SalonInteractionMode mode;
  final SalonEffect effect;

  const FacialStepInfo({
    required this.label,
    required this.short,
    required this.instruction,
    required this.mode,
    required this.effect,
  });
}

const skinTones = <SkinTone>[
  SkinTone('porcelain', 'Porcelana', Color(0xFFF7DDD1), Color(0xFFE8B9AA),
      Color(0xFFFFF3ED)),
  SkinTone('ivory', 'Marfil', Color(0xFFF2CDB8), Color(0xFFDDA88F),
      Color(0xFFFFF0E8)),
  SkinTone('light', 'Arena', Color(0xFFEAB99B), Color(0xFFCF9473),
      Color(0xFFFFE9DC)),
  SkinTone(
      'honey', 'Miel', Color(0xFFD99A72), Color(0xFFB77651), Color(0xFFF9CFB5)),
  SkinTone('caramel', 'Caramelo', Color(0xFFB9764F), Color(0xFF945635),
      Color(0xFFE7A47D)),
  SkinTone('cocoa', 'Cacao', Color(0xFF8A5236), Color(0xFF653824),
      Color(0xFFB97B5A)),
  SkinTone(
      'deep', 'Noche', Color(0xFF673C29), Color(0xFF492719), Color(0xFF95644B)),
];

const hairColors = <HairColorOption>[
  HairColorOption('black', 'Negro azabache', Color(0xFF291F1E),
      Color(0xFF120E0E), Color(0xFF574442), ['classic', 'elegant', 'bold']),
  HairColorOption('espresso', 'Espresso', Color(0xFF4A2F25), Color(0xFF291813),
      Color(0xFF7E5748), ['classic', 'elegant']),
  HairColorOption('chestnut', 'Castaño', Color(0xFF704634), Color(0xFF48271B),
      Color(0xFFA97453), ['classic', 'romantic']),
  HairColorOption('honey', 'Miel', Color(0xFFB78243), Color(0xFF7D5323),
      Color(0xFFE2B873), ['romantic', 'fresh']),
  HairColorOption('caramel', 'Caramelo', Color(0xFFC98F54), Color(0xFF91602F),
      Color(0xFFEDBF86), ['romantic', 'glam']),
  HairColorOption('rose', 'Rosa cuarzo', Color(0xFFC47B90), Color(0xFF8C4C60),
      Color(0xFFEAB4C3), ['romantic', 'feminine', 'editorial']),
  HairColorOption('lilac', 'Lila', Color(0xFFA58AC4), Color(0xFF70588F),
      Color(0xFFD5C2EC), ['editorial', 'bold', 'glam']),
  HairColorOption('platinum', 'Platino', Color(0xFFE9D9C7), Color(0xFFBFA890),
      Color(0xFFFFF6EC), ['bridal', 'glam', 'elegant']),
  HairColorOption('copper', 'Cobre', Color(0xFFB95E3E), Color(0xFF833820),
      Color(0xFFE69A75), ['bold', 'glam']),
  HairColorOption('burgundy', 'Borgoña', Color(0xFF7A2F48), Color(0xFF4C172B),
      Color(0xFFB15C75), ['bold', 'glam', 'editorial']),
];

const hairStyles = <HairStyleOption>[
  HairStyleOption('waves', 'Ondas de cine', 'Ondas suaves con movimiento',
      ['romantic', 'glam', 'classic'], 1),
  HairStyleOption('bob', 'Bob chic', 'Corte recto y moderno',
      ['modern', 'editorial', 'elegant'], 1),
  HairStyleOption('ponytail', 'Coleta alta', 'Fresca y con energía',
      ['fresh', 'modern', 'casual'], 1),
  HairStyleOption('bun', 'Moño de gala', 'Recogido pulido y elegante',
      ['elegant', 'classic', 'bridal'], 2),
  HairStyleOption('curls', 'Rizos de fuego', 'Volumen con carácter',
      ['romantic', 'bold', 'glam'], 2),
  HairStyleOption('pixie', 'Pixie audaz', 'Corto, texturizado y editorial',
      ['modern', 'bold', 'editorial'], 3),
  HairStyleOption('braid', 'Trenza corona',
      'Trenza lateral de inspiración boho', ['romantic', 'boho', 'bridal'], 2,
      cost: 80),
  HairStyleOption('hollywood', 'Ondas Hollywood', 'Glamour de alfombra roja',
      ['glam', 'classic', 'bridal'], 3,
      cost: 120),
];

const foundations = <MakeupOption>[
  MakeupOption('foundation-porcelain', 'Porcelana', Color(0xFFF7DDD1),
      ['bridal', 'classic']),
  MakeupOption(
      'foundation-ivory', 'Marfil', Color(0xFFF2CDB8), ['classic', 'natural']),
  MakeupOption(
      'foundation-sand', 'Arena', Color(0xFFEAB99B), ['fresh', 'natural']),
  MakeupOption(
      'foundation-honey', 'Miel', Color(0xFFD99A72), ['glam', 'romantic']),
  MakeupOption(
      'foundation-cocoa', 'Cacao', Color(0xFFB9764F), ['bold', 'glam']),
];

const blushes = <MakeupOption>[
  MakeupOption('petal', 'Pétalo', Color(0xFFF2A6B8), ['romantic', 'feminine']),
  MakeupOption('peach', 'Durazno', Color(0xFFF0AE8D), ['fresh', 'romantic']),
  MakeupOption('rose', 'Rosa', Color(0xFFD97A92), ['romantic', 'glam']),
  MakeupOption('berry', 'Berry', Color(0xFFB84E6E), ['bold', 'editorial']),
  MakeupOption('coral', 'Coral', Color(0xFFEE8D7B), ['fresh', 'glam']),
];

const eyeshadows = <MakeupOption>[
  MakeupOption('champagne', 'Champagne', Color(0xFFE5C59D),
      ['bridal', 'classic', 'romantic']),
  MakeupOption(
      'rose-shadow', 'Rosa seda', Color(0xFFD99AAE), ['romantic', 'feminine']),
  MakeupOption('mauve', 'Malva', Color(0xFFB98BA8), ['elegant', 'romantic']),
  MakeupOption(
      'lilac-shadow', 'Lila', Color(0xFFC4B0E0), ['editorial', 'modern']),
  MakeupOption('bronze', 'Bronce', Color(0xFFB87945), ['glam', 'classic']),
  MakeupOption(
      'emerald', 'Esmeralda', Color(0xFF5E8E76), ['bold', 'editorial']),
  MakeupOption('midnight', 'Medianoche', Color(0xFF4C4A76), ['bold', 'glam']),
  MakeupOption(
      'gold-shadow', 'Oro líquido', Color(0xFFD9B45B), ['glam', 'bridal']),
];

const eyeliners = <EyelinerOption>[
  EyelinerOption('none', 'Sin delineado', Color(0xFF2B1D1B), 'none', []),
  EyelinerOption(
      'soft', 'Trazo suave', Color(0xFF5B4038), 'fine', ['natural', 'classic']),
  EyelinerOption(
      'wing', 'Wing clásico', Color(0xFF271B18), 'wing', ['classic', 'glam']),
  EyelinerOption('graphic', 'Gráfico', Color(0xFF3B2340), 'graphic',
      ['editorial', 'bold']),
  EyelinerOption(
      'smoke', 'Smoky', Color(0xFF3A2B2D), 'smoke', ['glam', 'bold']),
];

const mascaras = <MascaraOption>[
  MascaraOption('none', 'Natural', 'none', []),
  MascaraOption('natural', 'Definición', 'natural', ['natural', 'classic']),
  MascaraOption('volume', 'Volumen', 'volume', ['romantic', 'glam']),
  MascaraOption('drama', 'Drama', 'drama', ['bold', 'editorial']),
];

const lipsticks = <MakeupOption>[
  MakeupOption(
      'nude', 'Nude seda', Color(0xFFC78E80), ['bridal', 'natural', 'classic']),
  MakeupOption(
      'peach-lip', 'Durazno', Color(0xFFE19A83), ['fresh', 'romantic']),
  MakeupOption(
      'rose-lip', 'Rosa eterno', Color(0xFFD9879D), ['romantic', 'feminine']),
  MakeupOption('pink', 'Chicle', Color(0xFFE89AAE), ['romantic', 'modern']),
  MakeupOption('fuchsia', 'Fucsia', Color(0xFFD65C8C), ['bold', 'glam']),
  MakeupOption(
      'berry-lip', 'Berry', Color(0xFFA84A68), ['editorial', 'elegant']),
  MakeupOption(
      'red', 'Rojo icono', Color(0xFFC42F45), ['bold', 'glam', 'classic']),
  MakeupOption(
      'wine', 'Vino', Color(0xFF7D2E42), ['bold', 'editorial', 'glam']),
  MakeupOption('brown', 'Nuez', Color(0xFF9A5B4D), ['natural', 'elegant']),
  MakeupOption('lilac-lip', 'Lila', Color(0xFFB58AC8), ['editorial', 'modern']),
];

const highlights = <MakeupOption>[
  MakeupOption('pearl', 'Perla', Color(0xFFF8E8DA), ['bridal', 'classic']),
  MakeupOption(
      'gold-glow', 'Oro líquido', Color(0xFFF0D28A), ['glam', 'romantic']),
  MakeupOption(
      'rose-glow', 'Rosa luz', Color(0xFFF4B8C8), ['romantic', 'feminine']),
  MakeupOption(
      'bronze-glow', 'Bronce', Color(0xFFD5A071), ['bold', 'editorial']),
];

const faceDetails = <FaceDetailOption>[
  FaceDetailOption('none', 'Piel limpia', Color(0x00000000), []),
  FaceDetailOption(
      'freckles', 'Pecas', Color(0xFF9A5D45), ['natural', 'fresh', 'romantic']),
  FaceDetailOption(
      'glitter', 'Glitter', Color(0xFFE8C26D), ['glam', 'editorial']),
  FaceDetailOption(
      'gems', 'Cristales', Color(0xFFDFF1F7), ['glam', 'bridal', 'editorial']),
  FaceDetailOption(
      'beauty', 'Lunar', Color(0xFF6B4035), ['classic', 'elegant']),
];

const masks = <MaskOption>[
  MaskOption('rose', 'Rosa hidratante', Color(0xFFECA8B8), Color(0xFFFFDDE5),
      'Suaviza y aporta luminosidad.'),
  MaskOption('gold', 'Oro luminoso', Color(0xFFD9B45B), Color(0xFFFFF0BE),
      'Ilumina y nutre la piel.'),
  MaskOption('cucumber', 'Pepino calma', Color(0xFF9FC49A), Color(0xFFDDF4D8),
      'Calma y refresca.'),
  MaskOption('clay', 'Arcilla rosada', Color(0xFFC78A86), Color(0xFFF4D5D1),
      'Purifica y afina la textura.'),
];

const wardrobeItems = <WardrobeItem>[
  WardrobeItem(
      'dress-rose',
      WardrobeCategory.dress,
      'Vestido Aurora',
      Color(0xFFE8A5B8),
      Color(0xFFF7D6DE),
      'gown',
      ['romantic', 'feminine', 'classic'],
      1),
  WardrobeItem(
      'dress-lilac',
      WardrobeCategory.dress,
      'Vestido Lavanda',
      Color(0xFFB7A0D6),
      Color(0xFFE5DAF7),
      'aline',
      ['elegant', 'romantic'],
      1),
  WardrobeItem('dress-red', WardrobeCategory.dress, 'Gala Carmesí',
      Color(0xFFB6273F), Color(0xFFEFD2D5), 'mermaid', ['glam', 'bold'], 2),
  WardrobeItem(
      'dress-black',
      WardrobeCategory.dress,
      'Noche Noir',
      Color(0xFF2A2330),
      Color(0xFFC9A465),
      'slip',
      ['editorial', 'bold', 'glam'],
      2,
      cost: 90),
  WardrobeItem(
      'dress-white',
      WardrobeCategory.dress,
      'Ensueño Nupcial',
      Color(0xFFF7EFE8),
      Color(0xFFE7CFC0),
      'wedding',
      ['bridal', 'romantic', 'elegant'],
      3,
      cost: 130),
  WardrobeItem('dress-gold', WardrobeCategory.dress, 'Sol de Oro',
      Color(0xFFD6B26D), Color(0xFFFFF0C7), 'gown', ['glam', 'bold'], 3,
      cost: 110),
  WardrobeItem(
      'top-silk',
      WardrobeCategory.top,
      'Blusa Seda',
      Color(0xFFF5E5D8),
      Color(0xFFDCC0AA),
      'blouse',
      ['elegant', 'classic', 'bridal'],
      1),
  WardrobeItem(
      'top-corset',
      WardrobeCategory.top,
      'Corpiño Pétalo',
      Color(0xFFE8A1B4),
      Color(0xFFF8D7DF),
      'corset',
      ['romantic', 'feminine', 'glam'],
      1),
  WardrobeItem('top-knit', WardrobeCategory.top, 'Top Lila', Color(0xFFC7B2E3),
      Color(0xFFE9DFF6), 'knit', ['casual', 'fresh', 'modern'], 1),
  WardrobeItem('top-blazer', WardrobeCategory.top, 'Blazer Editorial',
      Color(0xFF332D3B), Color(0xFFBFA7C9), 'blazer', ['editorial', 'bold'], 2),
  WardrobeItem(
      'top-offshoulder',
      WardrobeCategory.top,
      'Hombros de Luna',
      Color(0xFFD8B7C8),
      Color(0xFFF4E4EB),
      'offshoulder',
      ['romantic', 'glam'],
      2,
      cost: 70),
  WardrobeItem(
      'skirt-pleated',
      WardrobeCategory.skirt,
      'Falda Plisada',
      Color(0xFFE9AFC0),
      Color(0xFFF8DCE3),
      'pleated',
      ['romantic', 'feminine'],
      1),
  WardrobeItem('skirt-pencil', WardrobeCategory.skirt, 'Falda Sirena',
      Color(0xFF8E3A50), Color(0xFFC98296), 'pencil', ['elegant', 'glam'], 1),
  WardrobeItem(
      'skirt-tulle',
      WardrobeCategory.skirt,
      'Falda Nube',
      Color(0xFFD6C3EC),
      Color(0xFFF1E9FB),
      'tulle',
      ['romantic', 'bridal', 'elegant'],
      2),
  WardrobeItem('skirt-denim', WardrobeCategory.skirt, 'Mini Denim',
      Color(0xFF7D9AB8), Color(0xFFB8CBE0), 'denim', ['casual', 'fresh'], 1),
  WardrobeItem('skirt-satin', WardrobeCategory.skirt, 'Satén Champagne',
      Color(0xFFE5C9A0), Color(0xFFFFF1D9), 'satin', ['glam', 'elegant'], 2,
      cost: 60),
  WardrobeItem(
      'shoes-nude',
      WardrobeCategory.shoes,
      'Tacón Nude',
      Color(0xFFD9B6A3),
      Color(0xFFB68F7C),
      'heels',
      ['elegant', 'classic', 'bridal'],
      1),
  WardrobeItem('shoes-red', WardrobeCategory.shoes, 'Stiletto Rojo',
      Color(0xFFB72B3C), Color(0xFF7C1525), 'stiletto', ['bold', 'glam'], 2),
  WardrobeItem('shoes-sneakers', WardrobeCategory.shoes, 'Sneakers Blancas',
      Color(0xFFF4EFE9), Color(0xFFCBBEB2), 'sneakers', ['casual', 'fresh'], 1),
  WardrobeItem(
      'shoes-gold',
      WardrobeCategory.shoes,
      'Sandalia Dorada',
      Color(0xFFD6B26D),
      Color(0xFFA98545),
      'sandals',
      ['glam', 'romantic', 'bridal'],
      2,
      cost: 55),
  WardrobeItem('shoes-boots', WardrobeCategory.shoes, 'Botas Nocturnas',
      Color(0xFF332B34), Color(0xFF1D181D), 'boots', ['editorial', 'bold'], 2,
      cost: 75),
  WardrobeItem(
      'necklace-pearl',
      WardrobeCategory.necklace,
      'Perlas Clásicas',
      Color(0xFFF3E8E0),
      Color(0xFFC9A465),
      'pearls',
      ['classic', 'romantic', 'bridal'],
      1),
  WardrobeItem('necklace-gold', WardrobeCategory.necklace, 'Cadena Dorada',
      Color(0xFFD0A75B), Color(0xFF9C763B), 'chain', ['glam', 'classic'], 1),
  WardrobeItem('necklace-choker', WardrobeCategory.necklace, 'Choker Encaje',
      Color(0xFF2D2430), Color(0xFFC9A465), 'choker', ['editorial', 'bold'], 2),
  WardrobeItem(
      'necklace-statement',
      WardrobeCategory.necklace,
      'Gema Statement',
      Color(0xFFA94E74),
      Color(0xFFE8C26D),
      'statement',
      ['bold', 'glam'],
      2,
      cost: 65),
  WardrobeItem(
      'earrings-pearl',
      WardrobeCategory.earrings,
      'Aretes Perla',
      Color(0xFFF4EAE3),
      Color(0xFFC9A465),
      'pearls',
      ['classic', 'romantic', 'bridal'],
      1),
  WardrobeItem('earrings-hoops', WardrobeCategory.earrings, 'Argollas Oro',
      Color(0xFFD0A75B), Color(0xFF9C763B), 'hoops', ['glam', 'fresh'], 1),
  WardrobeItem(
      'earrings-drops',
      WardrobeCategory.earrings,
      'Gotas de Cristal',
      Color(0xFFD7E6EE),
      Color(0xFFA8C2D0),
      'drops',
      ['elegant', 'bridal', 'glam'],
      2),
  WardrobeItem(
      'earrings-stars',
      WardrobeCategory.earrings,
      'Estrellas',
      Color(0xFFE2C98C),
      Color(0xFFB99750),
      'stars',
      ['romantic', 'editorial'],
      2,
      cost: 50),
  WardrobeItem(
      'bag-clutch',
      WardrobeCategory.bag,
      'Clutch Perla',
      Color(0xFFF0E4DE),
      Color(0xFFC9A465),
      'clutch',
      ['classic', 'romantic', 'bridal'],
      1),
  WardrobeItem(
      'bag-mini',
      WardrobeCategory.bag,
      'Mini Bag Rosa',
      Color(0xFFDE9FB4),
      Color(0xFFB86E86),
      'mini',
      ['feminine', 'romantic'],
      1),
  WardrobeItem('bag-tote', WardrobeCategory.bag, 'Tote Champagne',
      Color(0xFFD8B98C), Color(0xFFB39163), 'tote', ['casual', 'elegant'], 2),
  WardrobeItem('bag-jewel', WardrobeCategory.bag, 'Caja Joya',
      Color(0xFFA982C0), Color(0xFFE2C98C), 'box', ['glam', 'bold'], 2,
      cost: 60),
  WardrobeItem('crown-tiara', WardrobeCategory.crown, 'Tiara de Cristal',
      Color(0xFFE3D3A8), Color(0xFFF6F1E6), 'tiara', ['bridal', 'glam'], 2),
  WardrobeItem('crown-floral', WardrobeCategory.crown, 'Corona Floral',
      Color(0xFFE9B7C3), Color(0xFF9EB58A), 'floral', ['romantic', 'boho'], 1),
  WardrobeItem('crown-gold', WardrobeCategory.crown, 'Corona Dorada',
      Color(0xFFD4AC57), Color(0xFFF5DF9B), 'crown', ['glam', 'bold'], 3,
      cost: 100),
  WardrobeItem('crown-veil', WardrobeCategory.crown, 'Velo de Novia',
      Color(0xFFF4EBE1), Color(0xFFDCC8B7), 'veil', ['bridal', 'romantic'], 3,
      cost: 140),
];

const clients = <ClientDefinition>[
  ClientDefinition(
    id: 'valentina',
    name: 'Valentina',
    level: 1,
    title: 'Cita de gala',
    brief:
        'Quiero sorprender esta noche. Busco un look romántico, con ondas suaves y un rosa luminoso que se sienta muy mío.',
    quoteBefore:
        'Ay, no sé ni por dónde empezar. Mi cabello necesita cariño y mi piel está apagada…',
    quoteAfter:
        '¡Me veo como en una película! Es exactamente la versión de mí que quería encontrar.',
    skinToneId: 'ivory',
    hairColorId: 'chestnut',
    hairstyleId: 'waves',
    robeColor: Color(0xFFF4E7E2),
    eyeColor: Color(0xFF6E8F83),
    reward: 120,
    preferences: ClientPreferences(
      tags: ['romantic', 'feminine', 'classic'],
      styleNotes: ['Ondas suaves', 'Rosa y champagne', 'Perlas y brillo'],
      hairColorIds: ['chestnut', 'caramel', 'rose', 'honey'],
      hairstyleIds: ['waves', 'hollywood', 'braid'],
      lipstickIds: ['rose-lip', 'pink', 'nude', 'peach-lip'],
      wardrobeIds: [
        'dress-rose',
        'dress-lilac',
        'top-corset',
        'skirt-pleated',
        'shoes-nude',
        'necklace-pearl',
        'earrings-pearl',
        'bag-mini',
        'crown-floral',
      ],
    ),
  ),
  ClientDefinition(
    id: 'camila',
    name: 'Camila',
    level: 2,
    title: 'Editorial audaz',
    brief:
        'Hoy quiero romper el molde. Dame un look editorial, con delineado gráfico, labios intensos y un vestido que se robe la cámara.',
    quoteBefore:
        'Necesito un cambio que grite “portada”. Nada de looks tímidos para mí.',
    quoteAfter:
        'Sí. Esto es moda. Cada detalle tiene intención y me siento increíblemente poderosa.',
    skinToneId: 'honey',
    hairColorId: 'black',
    hairstyleId: 'bob',
    robeColor: Color(0xFFE9D9E9),
    eyeColor: Color(0xFF6C4A32),
    reward: 150,
    preferences: ClientPreferences(
      tags: ['editorial', 'bold', 'glam'],
      styleNotes: ['Corte moderno', 'Labios berry', 'Editorial en negro'],
      hairColorIds: ['black', 'burgundy', 'lilac', 'copper'],
      hairstyleIds: ['bob', 'pixie', 'hollywood'],
      lipstickIds: ['berry-lip', 'red', 'wine', 'fuchsia'],
      wardrobeIds: [
        'dress-black',
        'dress-red',
        'top-blazer',
        'skirt-pencil',
        'shoes-boots',
        'shoes-red',
        'necklace-choker',
        'earrings-stars',
        'bag-jewel',
        'crown-gold',
      ],
    ),
  ),
  ClientDefinition(
    id: 'isabella',
    name: 'Isabella',
    level: 3,
    title: 'Ensueño nupcial',
    brief:
        'Es un día muy especial. Sueño con un recogido elegante, piel luminosa y un look nupcial suave, de esos que se recuerdan para siempre.',
    quoteBefore:
        'Quiero emocionarme cuando me vea al espejo. Algo delicado, pero inolvidable.',
    quoteAfter:
        'Se me escapa una lágrima… me siento radiante, serena y profundamente yo. Gracias.',
    skinToneId: 'porcelain',
    hairColorId: 'honey',
    hairstyleId: 'bun',
    robeColor: Color(0xFFE5E9F0),
    eyeColor: Color(0xFF7A9AB3),
    reward: 180,
    preferences: ClientPreferences(
      tags: ['bridal', 'romantic', 'elegant'],
      styleNotes: ['Recogido de novia', 'Nude luminoso', 'Cristales y perlas'],
      hairColorIds: ['honey', 'platinum', 'chestnut', 'caramel'],
      hairstyleIds: ['bun', 'braid', 'hollywood', 'waves'],
      lipstickIds: ['nude', 'rose-lip', 'peach-lip', 'brown'],
      wardrobeIds: [
        'dress-white',
        'dress-lilac',
        'top-silk',
        'skirt-tulle',
        'shoes-gold',
        'shoes-nude',
        'necklace-pearl',
        'earrings-drops',
        'bag-clutch',
        'crown-veil',
        'crown-tiara',
      ],
    ),
  ),
  ClientDefinition(
    id: 'renata',
    name: 'Renata',
    level: 4,
    title: 'Noche de alfombra',
    brief:
        'Dame drama, volumen y un rojo que se vea desde la otra acera. Quiero llegar a la alfombra y que todos se pregunten quién soy.',
    quoteBefore:
        'Que esta noche nadie pueda dejar de mirarme. Confío en tu ojo.',
    quoteAfter:
        '¡Espectacular! Esto no es un cambio de look, es una declaración de intenciones.',
    skinToneId: 'caramel',
    hairColorId: 'espresso',
    hairstyleId: 'curls',
    robeColor: Color(0xFFF0E4D5),
    eyeColor: Color(0xFF4A3328),
    reward: 220,
    preferences: ClientPreferences(
      tags: ['glam', 'bold', 'feminine'],
      styleNotes: ['Volumen de estrella', 'Rojo alfombra', 'Oro y drama'],
      hairColorIds: ['espresso', 'burgundy', 'copper', 'black'],
      hairstyleIds: ['curls', 'hollywood', 'waves'],
      lipstickIds: ['red', 'berry-lip', 'fuchsia', 'wine'],
      wardrobeIds: [
        'dress-red',
        'dress-gold',
        'top-corset',
        'skirt-satin',
        'shoes-red',
        'shoes-gold',
        'necklace-statement',
        'earrings-hoops',
        'bag-jewel',
        'crown-gold',
      ],
    ),
  ),
];

const blemishPoints = <BlemishPoint>[
  BlemishPoint('b1', 144, 435, 5.2),
  BlemishPoint('b2', 296, 435, 5.2),
  BlemishPoint('b3', 158, 465, 5.2),
  BlemishPoint('b4', 282, 465, 5.2),
  BlemishPoint('b5', 220, 478, 5.2),
];

const hairStepInfo = <HairStep, HairStepInfo>{
  HairStep.wet: HairStepInfo(
    label: 'Mojar el cabello',
    short: 'Mojar',
    instruction:
        'Mantén el rociador sobre el cabello para humedecerlo por completo.',
    mode: SalonInteractionMode.hold,
    effect: SalonEffect.water,
  ),
  HairStep.shampoo: HairStepInfo(
    label: 'Aplicar champú',
    short: 'Champú',
    instruction: 'Desliza la botella sobre el cabello para repartir la espuma.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.foam,
  ),
  HairStep.massage: HairStepInfo(
    label: 'Masajear y limpiar',
    short: 'Masaje',
    instruction:
        'Haz movimientos circulares sobre el cuero cabelludo para activar la espuma.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.foam,
  ),
  HairStep.rinse: HairStepInfo(
    label: 'Enjuagar',
    short: 'Enjuagar',
    instruction:
        'Mantén la ducha sobre el cabello hasta retirar toda la espuma.',
    mode: SalonInteractionMode.hold,
    effect: SalonEffect.water,
  ),
  HairStep.condition: HairStepInfo(
    label: 'Aplicar acondicionador',
    short: 'Acondicionar',
    instruction:
        'Desliza el producto de medios a puntas para sellar la hidratación.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.cream,
  ),
  HairStep.dry: HairStepInfo(
    label: 'Secar con secador',
    short: 'Secar',
    instruction:
        'Mueve el secador de arriba hacia abajo hasta secar el cabello.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.steam,
  ),
  HairStep.comb: HairStepInfo(
    label: 'Peinar',
    short: 'Peinar',
    instruction:
        'Peina con trazos largos y descendentes para deshacer los nudos.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.comb,
  ),
};

const facialStepInfo = <FacialStep, FacialStepInfo>{
  FacialStep.cleanse: FacialStepInfo(
    label: 'Limpiar el rostro',
    short: 'Limpiar',
    instruction:
        'Desliza la esponja de limpieza por el rostro para retirar las impurezas.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.foam,
  ),
  FacialStep.scrub: FacialStepInfo(
    label: 'Exfoliar',
    short: 'Exfoliar',
    instruction:
        'Haz pequeños círculos con el exfoliante para renovar la piel.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.cream,
  ),
  FacialStep.extract: FacialStepInfo(
    label: 'Eliminar imperfecciones',
    short: 'Imperfecciones',
    instruction: 'Toca cada punto rosado del rostro para tratarlo uno a uno.',
    mode: SalonInteractionMode.tap,
    effect: SalonEffect.sparkle,
  ),
  FacialStep.mask: FacialStepInfo(
    label: 'Aplicar mascarilla',
    short: 'Mascarilla',
    instruction:
        'Elige una mascarilla y pincela el rostro hasta cubrirlo por completo.',
    mode: SalonInteractionMode.move,
    effect: SalonEffect.cream,
  ),
  FacialStep.maskRinse: FacialStepInfo(
    label: 'Retirar mascarilla',
    short: 'Retirar',
    instruction:
        'Pasa la esponja húmeda por el rostro hasta retirar la mascarilla.',
    mode: SalonInteractionMode.hold,
    effect: SalonEffect.water,
  ),
  FacialStep.moisturize: FacialStepInfo(
    label: 'Hidratar y preparar',
    short: 'Hidratar',
    instruction:
        'Da toquecitos suaves por el rostro para sellar la hidratación.',
    mode: SalonInteractionMode.tap,
    effect: SalonEffect.petal,
  ),
};

class BeautySalonEngine {
  SalonProgress progress;
  int clientIndex;
  late SalonSession session;

  BeautySalonEngine({
    SalonProgress? progress,
    this.clientIndex = 0,
  }) : progress = progress ?? SalonProgress() {
    startClient(clientIndex, keepProgress: true);
  }

  ClientDefinition get client =>
      clients[clientIndex.clamp(0, clients.length - 1)];

  int get playerLevel =>
      math.min(clients.length, 1 + progress.completed.length);

  bool isClientUnlocked(int index) =>
      index <= progress.completed.length && index < clients.length;

  SalonLook get baseLook => SalonLook.initialFor(client);

  bool get hairComplete => HairStep.values
      .every((step) => (session.treatment.hair[step] ?? 0) >= 99.5);

  bool get activeHairStepComplete =>
      (session.treatment.hair[session.activeHairStep] ?? 0) >= 99.5;

  bool get faceComplete => FacialStep.values.every((step) {
        if (step == FacialStep.extract) {
          return session.treatment.removedBlemishes.length >=
              blemishPoints.length;
        }
        return (session.treatment.face[step] ?? 0) >= 99.5;
      });

  bool get activeFacialStepComplete {
    if (session.activeFacialStep == FacialStep.extract) {
      return session.treatment.removedBlemishes.length >= blemishPoints.length;
    }
    return (session.treatment.face[session.activeFacialStep] ?? 0) >= 99.5;
  }

  double get hairAverage {
    final total = HairStep.values.fold<double>(
      0,
      (sum, step) => sum + (session.treatment.hair[step] ?? 0),
    );
    return total / HairStep.values.length;
  }

  double get faceAverage {
    final total = FacialStep.values.fold<double>(0, (sum, step) {
      if (step == FacialStep.extract) {
        return sum +
            (session.treatment.removedBlemishes.length / blemishPoints.length) *
                100;
      }
      return sum + (session.treatment.face[step] ?? 0);
    });
    return total / FacialStep.values.length;
  }

  /// Amount of shampoo foam still visible in the hair. It remains while the
  /// client is being lathered and is removed in proportion to rinse progress.
  double get shampooFoamOpacity => shampooFoamOpacityFor(session.treatment);

  bool get makeupComplete {
    final required = [
      MakeupTool.foundation,
      MakeupTool.blush,
      MakeupTool.eyeshadow,
      MakeupTool.lipstick,
    ];
    return required.every((tool) => makeupCoverage(tool) >= 0.55) &&
        (makeupCoverage(MakeupTool.eyeliner) >= 0.45 ||
            makeupCoverage(MakeupTool.mascara) >= 0.45);
  }

  bool get outfitComplete => hasBodyOutfit && session.look.shoesId != null;

  bool get hasBodyOutfit => session.look.outfitType == 'dress'
      ? session.look.dressId != null
      : session.look.topId != null && session.look.skirtId != null;

  double makeupCoverage(MakeupTool tool) => session.makeupCoverage[tool] ?? 0;

  bool isToolApplied(MakeupTool tool) => makeupCoverage(tool) >= 0.55;

  HairStepInfo hairInfo(HairStep step) => hairStepInfo[step]!;

  FacialStepInfo facialInfo(FacialStep step) => facialStepInfo[step]!;

  StageInteraction? get activeInteraction {
    if (session.stage == SalonStage.hair) {
      final info = hairInfo(session.activeHairStep);
      return StageInteraction(
        target: SalonTarget.hair,
        mode: info.mode,
        effect: info.effect,
        instruction: info.instruction,
      );
    }
    if (session.stage == SalonStage.facial) {
      final info = facialInfo(session.activeFacialStep);
      return StageInteraction(
        target: SalonTarget.face,
        mode: info.mode,
        effect: info.effect,
        instruction: info.instruction,
      );
    }
    if (session.stage == SalonStage.makeup) {
      return const StageInteraction(
        target: SalonTarget.face,
        mode: SalonInteractionMode.move,
        effect: SalonEffect.sparkle,
        instruction: 'Desliza sobre el rostro para aplicar el producto.',
      );
    }
    return null;
  }

  void startClient(int index, {bool keepProgress = true}) {
    final safeIndex = index.clamp(0, clients.length - 1);
    if (!keepProgress && !isClientUnlocked(safeIndex)) return;
    clientIndex = safeIndex;
    final current = clients[clientIndex];
    session = SalonSession(
      clientIndex: clientIndex,
      look: SalonLook.initialFor(current),
      treatment: SalonTreatment(),
    );
  }

  void beginTreatment() {
    if (session.stage == SalonStage.welcome) {
      session.stage = SalonStage.hair;
    }
  }

  void selectHairStep(HairStep step) {
    if (session.stage != SalonStage.hair) return;
    session.activeHairStep = step;
  }

  void addHairProgress(double amount) {
    if (session.stage != SalonStage.hair || amount <= 0) return;
    final current = session.activeHairStep;
    final value =
        math.min(100.0, (session.treatment.hair[current] ?? 0) + amount);
    session.treatment.hair[current] = value;
  }

  bool advanceHairStep() {
    if (session.stage != SalonStage.hair || !activeHairStepComplete) {
      return false;
    }
    final currentIndex = HairStep.values.indexOf(session.activeHairStep);
    for (var offset = 1; offset <= HairStep.values.length; offset++) {
      final step =
          HairStep.values[(currentIndex + offset) % HairStep.values.length];
      if ((session.treatment.hair[step] ?? 0) < 99.5) {
        session.activeHairStep = step;
        return true;
      }
    }
    return false;
  }

  void selectFacialStep(FacialStep step) {
    if (session.stage != SalonStage.facial) return;
    session.activeFacialStep = step;
  }

  void addFacialProgress(double amount) {
    if (session.stage != SalonStage.facial || amount <= 0) return;
    final current = session.activeFacialStep;
    if (current == FacialStep.extract) return;
    final value =
        math.min(100.0, (session.treatment.face[current] ?? 0) + amount);
    session.treatment.face[current] = value;
  }

  bool advanceFacialStep() {
    if (session.stage != SalonStage.facial || !activeFacialStepComplete) {
      return false;
    }
    final currentIndex = FacialStep.values.indexOf(session.activeFacialStep);
    for (var offset = 1; offset <= FacialStep.values.length; offset++) {
      final step =
          FacialStep.values[(currentIndex + offset) % FacialStep.values.length];
      final done = step == FacialStep.extract
          ? session.treatment.removedBlemishes.length >= blemishPoints.length
          : (session.treatment.face[step] ?? 0) >= 99.5;
      if (!done) {
        session.activeFacialStep = step;
        return true;
      }
    }
    return false;
  }

  void setMask(String maskId) {
    if (masks.any((mask) => mask.id == maskId)) {
      session.treatment.maskId = maskId;
    }
  }

  bool removeBlemish(String id) {
    final point = blemishPoints.where((point) => point.id == id);
    if (point.isEmpty) return false;
    final added = session.treatment.removedBlemishes.add(id);
    if (!added) return false;
    final coverage =
        session.treatment.removedBlemishes.length / blemishPoints.length * 100;
    session.treatment.face[FacialStep.extract] = coverage;
    return true;
  }

  void setHairColor(String id) {
    if (hairColors.any((color) => color.id == id)) {
      session.look.hairColorId = id;
    }
  }

  void setHairstyle(String id) {
    if (hairStyles.any((style) => style.id == id)) {
      session.look.hairstyleId = id;
    }
  }

  void setMakeupOption(MakeupTool tool, String id) {
    switch (tool) {
      case MakeupTool.foundation:
        session.look.foundationId = id;
      case MakeupTool.blush:
        session.look.blushId = id;
      case MakeupTool.eyeshadow:
        session.look.eyeshadowId = id;
      case MakeupTool.eyeliner:
        session.look.eyelinerId = id;
      case MakeupTool.mascara:
        session.look.mascaraId = id;
      case MakeupTool.lipstick:
        session.look.lipstickId = id;
      case MakeupTool.highlight:
        session.look.highlightId = id;
      case MakeupTool.detail:
        session.look.faceDetailId = id;
    }
  }

  void addMakeupProgress(MakeupTool tool, double amount) {
    if (session.stage != SalonStage.makeup || amount <= 0) return;
    final current = session.makeupCoverage[tool] ?? 0;
    session.makeupCoverage[tool] = math.min(1.0, current + amount);
  }

  void selectWardrobe(WardrobeItem item) {
    final look = session.look;
    switch (item.category) {
      case WardrobeCategory.dress:
        look.outfitType = 'dress';
        look.dressId = item.id;
        look.topId = null;
        look.skirtId = null;
      case WardrobeCategory.top:
        look.outfitType = 'separates';
        look.topId = item.id;
        look.dressId = null;
      case WardrobeCategory.skirt:
        look.outfitType = 'separates';
        look.skirtId = item.id;
        look.dressId = null;
      case WardrobeCategory.shoes:
        look.shoesId = item.id;
      case WardrobeCategory.necklace:
        look.necklaceId = item.id;
      case WardrobeCategory.earrings:
        look.earringsId = item.id;
      case WardrobeCategory.bag:
        look.bagId = item.id;
      case WardrobeCategory.crown:
        look.crownId = item.id;
    }
  }

  void clearWardrobeCategory(WardrobeCategory category) {
    final look = session.look;
    switch (category) {
      case WardrobeCategory.dress:
        look.dressId = null;
        if (look.topId == null && look.skirtId == null) {
          look.outfitType = 'separates';
        }
      case WardrobeCategory.top:
        look.topId = null;
      case WardrobeCategory.skirt:
        look.skirtId = null;
      case WardrobeCategory.shoes:
        look.shoesId = null;
      case WardrobeCategory.necklace:
        look.necklaceId = null;
      case WardrobeCategory.earrings:
        look.earringsId = null;
      case WardrobeCategory.bag:
        look.bagId = null;
      case WardrobeCategory.crown:
        look.crownId = null;
    }
  }

  bool isHairstyleAvailable(HairStyleOption style) {
    if (playerLevel < style.unlockLevel) return false;
    if (style.cost <= 0) return true;
    return progress.unlockedItems.contains('hair:${style.id}');
  }

  bool isWardrobeAvailable(WardrobeItem item) {
    if (playerLevel < item.unlockLevel) return false;
    if (item.cost <= 0) return true;
    return progress.unlockedItems.contains('item:${item.id}');
  }

  bool purchaseHairstyle(HairStyleOption style) {
    if (isHairstyleAvailable(style)) return true;
    if (playerLevel < style.unlockLevel || style.cost <= 0) return false;
    if (progress.coins < style.cost) return false;
    progress.coins -= style.cost;
    progress.unlockedItems.add('hair:${style.id}');
    return true;
  }

  bool purchaseWardrobe(WardrobeItem item) {
    if (isWardrobeAvailable(item)) return true;
    if (playerLevel < item.unlockLevel || item.cost <= 0) return false;
    if (progress.coins < item.cost) return false;
    progress.coins -= item.cost;
    progress.unlockedItems.add('item:${item.id}');
    return true;
  }

  bool get canAdvance {
    switch (session.stage) {
      case SalonStage.welcome:
        return true;
      case SalonStage.hair:
        return hairComplete;
      case SalonStage.facial:
        return faceComplete;
      case SalonStage.makeup:
        return makeupComplete;
      case SalonStage.reveal:
        return true;
    }
  }

  String get advanceLabel {
    switch (session.stage) {
      case SalonStage.welcome:
        return 'RECIBIR CLIENTA';
      case SalonStage.hair:
        return hairComplete ? 'IR AL TRATAMIENTO FACIAL' : 'COMPLETA EL RITUAL';
      case SalonStage.facial:
        return faceComplete ? 'IR AL MAQUILLAJE' : 'COMPLETA EL FACIAL';
      case SalonStage.makeup:
        return makeupComplete
            ? 'VER LA TRANSFORMACIÓN'
            : 'COMPLETA EL MAQUILLAJE';
      case SalonStage.reveal:
        return 'SIGUIENTE CLIENTA';
    }
  }

  bool advance() {
    if (!canAdvance) return false;
    switch (session.stage) {
      case SalonStage.welcome:
        session.stage = SalonStage.hair;
      case SalonStage.hair:
        session.stage = SalonStage.facial;
      case SalonStage.facial:
        session.stage = SalonStage.makeup;
      case SalonStage.makeup:
        session.stage = SalonStage.reveal;
        _finishSession();
      case SalonStage.reveal:
        _goToNextClient();
    }
    return true;
  }

  void _goToNextClient() {
    final next = (clientIndex + 1) % clients.length;
    startClient(next);
  }

  void _finishSession() {
    final result = _scoreSession();
    session.result = result;
    progress.coins += result.coins;
    final previous = progress.completed[client.id];
    progress.completed[client.id] = CompletedClient(
      score: result.score,
      bestScore: math.max(previous?.bestScore ?? 0, result.score),
      stars: math.max(previous?.stars ?? 0, result.stars),
      coinsEarned: (previous?.coinsEarned ?? 0) + result.coins,
      completedAt: DateTime.now(),
    );
  }

  SalonResult _scoreSession() {
    final look = session.look;
    final desired = client.preferences;
    final matchedHints = <String>[];

    final treatmentScore =
        ((hairAverage + faceAverage) / 2).round().clamp(0, 100);

    var makeupScore = 0;
    final lipstick = findMakeup(look.lipstickId, lipsticks);
    if (lipstick != null) {
      makeupScore += 32;
      if (desired.lipstickIds.contains(lipstick.id)) {
        makeupScore += 18;
        matchedHints.add('Labios ${lipstick.name}');
      } else if (_hasTag(lipstick.tags, desired.tags)) {
        makeupScore += 6;
      }
    }
    final shadow = findMakeup(look.eyeshadowId, eyeshadows);
    if (shadow != null) {
      makeupScore += 16;
      if (_hasTag(shadow.tags, desired.tags)) {
        makeupScore += 10;
        matchedHints.add('Sombra ${shadow.name}');
      }
    }
    final blush = findMakeup(look.blushId, blushes);
    if (blush != null) {
      makeupScore += 12;
      if (_hasTag(blush.tags, desired.tags)) makeupScore += 6;
    }
    final eyeliner = eyeliners
        .where((option) => option.id == look.eyelinerId)
        .cast<EyelinerOption?>()
        .firstWhere((_) => true, orElse: () => null);
    if (eyeliner != null && eyeliner.type != 'none') {
      makeupScore += 10;
      if (_hasTag(eyeliner.tags, desired.tags)) makeupScore += 5;
    }
    final mascara = mascaras
        .where((option) => option.id == look.mascaraId)
        .cast<MascaraOption?>()
        .firstWhere((_) => true, orElse: () => null);
    if (mascara != null && mascara.type != 'none') {
      makeupScore += 8;
      if (_hasTag(mascara.tags, desired.tags)) makeupScore += 4;
    }
    if (look.foundationId != null) makeupScore += 10;
    if (look.highlightId != null) makeupScore += 6;
    final detail = faceDetails
        .where((option) => option.id == look.faceDetailId)
        .cast<FaceDetailOption?>()
        .firstWhere((_) => true, orElse: () => null);
    if (detail != null && detail.id != 'none') {
      makeupScore += 6;
      if (_hasTag(detail.tags, desired.tags)) makeupScore += 4;
    }
    makeupScore = math.min(100, makeupScore);

    final hairColor = findHairColor(look.hairColorId);
    var hairScore = 0;
    hairScore += 45;
    hairScore += 15;
    if (desired.hairColorIds.contains(hairColor.id)) {
      hairScore += 15;
      matchedHints.add('Cabello ${hairColor.name}');
    } else if (_hasTag(hairColor.tags, desired.tags)) {
      hairScore += 5;
    }
    if (hairComplete) hairScore += 10;
    hairScore = math.min(100, hairScore);

    final rawScore =
        treatmentScore * 0.45 + makeupScore * 0.30 + hairScore * 0.25;
    final score = rawScore.clamp(0, 100).round();
    final stars = score >= 92
        ? 5
        : score >= 82
            ? 4
            : score >= 70
                ? 3
                : score >= 55
                    ? 2
                    : 1;
    final coins = math.max(
      10,
      ((client.reward * score / 100) * (stars >= 4 ? 1.1 : 1)).round(),
    );
    final reaction = switch (stars) {
      >= 5 => client.quoteAfter,
      4 =>
        'Me encanta cómo me veo. Hay un par de detalles que ajustaría, pero salgo feliz a la calle.',
      3 =>
        'Estoy muy contenta con el cambio. Se siente fresco, aunque aún no era exactamente mi sueño.',
      2 =>
        'Hay cosas bonitas, pero creo que mi estilo pedía otro camino. ¿Lo intentamos de nuevo?',
      _ =>
        'Es un comienzo, pero necesitamos escuchar mejor lo que buscaba. Podemos repetirlo.',
    };

    return SalonResult(
      score: score,
      stars: stars,
      coins: coins,
      treatmentScore: treatmentScore,
      makeupScore: makeupScore,
      hairScore: hairScore,
      matchedHints: matchedHints.toSet().take(6).toList(),
      reaction: reaction,
    );
  }

  static bool _hasTag(List<String> tags, List<String> desired) =>
      tags.any(desired.contains);
}

SkinTone findSkinTone(String id) =>
    skinTones.firstWhere((tone) => tone.id == id, orElse: () => skinTones[1]);

HairColorOption findHairColor(String id) => hairColors
    .firstWhere((color) => color.id == id, orElse: () => hairColors[2]);

HairStyleOption findHairStyle(String id) => hairStyles
    .firstWhere((style) => style.id == id, orElse: () => hairStyles[0]);

MakeupOption? findMakeup(String? id, List<MakeupOption> pool) {
  if (id == null) return null;
  for (final option in pool) {
    if (option.id == id) return option;
  }
  return null;
}

WardrobeItem? findWardrobeItem(String? id) {
  if (id == null) return null;
  for (final item in wardrobeItems) {
    if (item.id == id) return item;
  }
  return null;
}

MaskOption findMask(String id) =>
    masks.firstWhere((mask) => mask.id == id, orElse: () => masks[0]);

EyelinerOption findEyeliner(String? id) => eyeliners
    .firstWhere((option) => option.id == id, orElse: () => eyeliners[0]);

MascaraOption findMascara(String? id) =>
    mascaras.firstWhere((option) => option.id == id, orElse: () => mascaras[0]);

FaceDetailOption findFaceDetail(String? id) => faceDetails
    .firstWhere((option) => option.id == id, orElse: () => faceDetails[0]);

List<WardrobeItem> wardrobeFor(WardrobeCategory category) =>
    wardrobeItems.where((item) => item.category == category).toList();

String wardrobeCategoryLabel(WardrobeCategory category) => switch (category) {
      WardrobeCategory.dress => 'Vestidos',
      WardrobeCategory.top => 'Blusas',
      WardrobeCategory.skirt => 'Faldas',
      WardrobeCategory.shoes => 'Zapatos',
      WardrobeCategory.necklace => 'Collares',
      WardrobeCategory.earrings => 'Aretes',
      WardrobeCategory.bag => 'Bolsos',
      WardrobeCategory.crown => 'Coronas',
    };

String stageLabel(SalonStage stage) => switch (stage) {
      SalonStage.welcome => 'Recepción',
      SalonStage.hair => 'Ritual capilar',
      SalonStage.facial => 'Tratamiento facial',
      SalonStage.makeup => 'Maquillaje',
      SalonStage.reveal => 'Transformación',
    };

String makeupToolLabel(MakeupTool tool) => switch (tool) {
      MakeupTool.foundation => 'Base',
      MakeupTool.blush => 'Rubor',
      MakeupTool.eyeshadow => 'Sombras',
      MakeupTool.eyeliner => 'Delineador',
      MakeupTool.mascara => 'Pestañas',
      MakeupTool.lipstick => 'Labios',
      MakeupTool.highlight => 'Iluminador',
      MakeupTool.detail => 'Detalle',
    };

List<MakeupOption> makeupOptionsFor(MakeupTool tool) => switch (tool) {
      MakeupTool.foundation => foundations,
      MakeupTool.blush => blushes,
      MakeupTool.eyeshadow => eyeshadows,
      MakeupTool.lipstick => lipsticks,
      MakeupTool.highlight => highlights,
      MakeupTool.eyeliner ||
      MakeupTool.mascara ||
      MakeupTool.detail =>
        const [],
    };

List<String> currentMakeupIdList(SalonLook look, MakeupTool tool) =>
    switch (tool) {
      MakeupTool.foundation => [
          if (look.foundationId != null) look.foundationId!
        ],
      MakeupTool.blush => [if (look.blushId != null) look.blushId!],
      MakeupTool.eyeshadow => [if (look.eyeshadowId != null) look.eyeshadowId!],
      MakeupTool.eyeliner => [if (look.eyelinerId != null) look.eyelinerId!],
      MakeupTool.mascara => [if (look.mascaraId != null) look.mascaraId!],
      MakeupTool.lipstick => [if (look.lipstickId != null) look.lipstickId!],
      MakeupTool.highlight => [if (look.highlightId != null) look.highlightId!],
      MakeupTool.detail => [if (look.faceDetailId != null) look.faceDetailId!],
    };
