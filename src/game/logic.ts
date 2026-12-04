import type {
  ClientDefinition,
  GameResult,
  Look,
  SalonProgress,
  Session,
} from './types';
import {
  BLEMISH_POINTS,
  BLUSHES,
  EYESHADOWS,
  EYELINERS,
  FACE_DETAILS,
  FACIAL_STEPS,
  HAIR_COLORS,
  HAIR_STEPS,
  HAIRSTYLES,
  LIPSTICKS,
  MASCARAS,
  WARDROBE_ITEMS,
  getHairColor,
  getHairStyle,
  getMakeup,
  getWardrobeItem,
} from './data/catalog';

export function getHairAverage(session: Session) {
  const total = HAIR_STEPS.reduce((sum, step) => sum + (session.hair[step] ?? 0), 0);
  return total / HAIR_STEPS.length;
}

export function getFaceAverage(session: Session) {
  const removed = Math.min(BLEMISH_POINTS.length, session.face.removedBlemishes.length);
  const extract = Math.max(session.face.extract, (removed / BLEMISH_POINTS.length) * 100);
  const total =
    session.face.cleanse +
    session.face.scrub +
    extract +
    session.face.mask +
    session.face.maskRinse +
    session.face.moisturize;
  return total / FACIAL_STEPS.length;
}

export function isHairComplete(session: Session) {
  return HAIR_STEPS.every((step) => (session.hair[step] ?? 0) >= 100);
}

export function isFaceComplete(session: Session) {
  return (
    session.face.cleanse >= 100 &&
    session.face.scrub >= 100 &&
    session.face.removedBlemishes.length >= BLEMISH_POINTS.length &&
    session.face.mask >= 100 &&
    session.face.maskRinse >= 100 &&
    session.face.moisturize >= 100
  );
}

export function hasBodyOutfit(look: Look) {
  if (look.outfitType === 'dress') return Boolean(look.dress);
  return Boolean(look.top && look.skirt);
}

export function getMissingRequirements(session: Session) {
  const missing: { id: string; label: string; stage: string }[] = [];
  if (!isHairComplete(session)) {
    missing.push({ id: 'hair', label: 'Completar el ritual capilar', stage: 'hair' });
  }
  if (!isFaceComplete(session)) {
    missing.push({ id: 'face', label: 'Completar el tratamiento facial', stage: 'facial' });
  }
  if (!session.look.lipstick) {
    missing.push({ id: 'lipstick', label: 'Elegir un labial', stage: 'makeup' });
  }
  if (!session.look.eyeshadow && !session.look.blush) {
    missing.push({ id: 'makeup', label: 'Elegir sombra o rubor', stage: 'makeup' });
  }
  if (!hasBodyOutfit(session.look)) {
    missing.push({ id: 'outfit', label: 'Elegir vestido o conjunto', stage: 'wardrobe' });
  }
  if (!session.look.shoes) {
    missing.push({ id: 'shoes', label: 'Elegir zapatos', stage: 'wardrobe' });
  }
  return missing;
}

function overlap(count: number) {
  return Math.min(1, Math.max(0, count));
}

function hasTag(tags: string[], desired: string[]) {
  return tags.some((tag) => desired.includes(tag));
}

export function scoreSession(
  session: Session,
  client: ClientDefinition,
  progress: SalonProgress
): GameResult {
  const look = session.look;
  const hairComplete = isHairComplete(session);
  const treatmentScore = Math.round((getHairAverage(session) + getFaceAverage(session)) / 2);
  const matchedHints: string[] = [];
  const desired = client.preferences;

  // Makeup score rewards completion and choices that speak the client's language.
  let makeupScore = 0;
  const lipstick = getMakeup(look.lipstick, LIPSTICKS);
  if (lipstick) {
    makeupScore += 32;
    if (desired.lipstickIds.includes(lipstick.id)) {
      makeupScore += 18;
      matchedHints.push(`Labios ${lipstick.name}`);
    } else if (hasTag(lipstick.tags, desired.tags)) {
      makeupScore += 6;
    }
  }
  const shadow = getMakeup(look.eyeshadow, EYESHADOWS);
  if (shadow) {
    makeupScore += 16;
    if (hasTag(shadow.tags, desired.tags)) {
      makeupScore += 10;
      matchedHints.push(`Sombra ${shadow.name}`);
    }
  }
  const blush = getMakeup(look.blush, BLUSHES);
  if (blush) {
    makeupScore += 12;
    if (hasTag(blush.tags, desired.tags)) makeupScore += 6;
  }
  const eyeliner = EYELINERS.find((option) => option.id === look.eyeliner);
  if (eyeliner && eyeliner.type !== 'none') {
    makeupScore += 10;
    if (hasTag(eyeliner.tags, desired.tags)) makeupScore += 5;
  }
  const mascara = MASCARAS.find((option) => option.id === look.mascara);
  if (mascara && mascara.type !== 'none') {
    makeupScore += 8;
    if (hasTag(mascara.tags, desired.tags)) makeupScore += 4;
  }
  const detail = FACE_DETAILS.find((option) => option.id === look.faceDetail);
  if (detail && detail.id !== 'none') {
    makeupScore += 6;
    if (hasTag(detail.tags, desired.tags)) makeupScore += 4;
  }
  makeupScore = Math.min(100, makeupScore);

  // Hair score blends colour, silhouette and the actual care ritual.
  const hairColor = getHairColor(look.hairColor);
  const hairStyle = getHairStyle(look.hairstyle);
  let hairScore = 0;
  if (hairStyle) {
    hairScore += 45;
    if (desired.hairstyleIds.includes(hairStyle.id)) {
      hairScore += 20;
      matchedHints.push(`Peinado ${hairStyle.name}`);
    } else if (hasTag(hairStyle.tags, desired.tags)) {
      hairScore += 8;
    }
  }
  if (hairColor) {
    hairScore += 15;
    if (desired.hairColorIds.includes(hairColor.id)) {
      hairScore += 15;
      matchedHints.push(`Cabello ${hairColor.name}`);
    } else if (hasTag(hairColor.tags, desired.tags)) {
      hairScore += 5;
    }
  }
  if (hairComplete) hairScore += 10;
  hairScore = Math.min(100, hairScore);

  // Wardrobe score counts silhouette, footwear and finishing accessories.
  const body = look.outfitType === 'dress' ? getWardrobeItem(look.dress) : getWardrobeItem(look.top);
  const skirt = look.outfitType === 'separates' ? getWardrobeItem(look.skirt) : null;
  const shoes = getWardrobeItem(look.shoes);
  const necklace = getWardrobeItem(look.necklace);
  const earrings = getWardrobeItem(look.earrings);
  const bag = getWardrobeItem(look.bag);
  const crown = getWardrobeItem(look.crown);
  const chosenItems = [body, skirt, shoes, necklace, earrings, bag, crown].filter(Boolean);
  let outfitScore = 0;
  if (body) outfitScore += 30;
  if (skirt) outfitScore += 8;
  if (shoes) outfitScore += 12;
  if (necklace) outfitScore += 9;
  if (earrings) outfitScore += 9;
  if (bag) outfitScore += 8;
  if (crown) outfitScore += 7;
  const preferredItems = chosenItems.filter((item) => desired.wardrobeIds.includes(item!.id));
  outfitScore += preferredItems.length * 3;
  const wardrobeTags = chosenItems.flatMap((item) => item!.tags);
  if (wardrobeTags.some((tag) => desired.tags.includes(tag))) outfitScore += 7;
  outfitScore = Math.min(100, outfitScore);
  preferredItems.slice(0, 2).forEach((item) => matchedHints.push(item!.name));

  const rawScore =
    treatmentScore * 0.36 + makeupScore * 0.24 + hairScore * 0.2 + outfitScore * 0.2;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const stars = score >= 92 ? 5 : score >= 82 ? 4 : score >= 70 ? 3 : score >= 55 ? 2 : 1;

  const alreadyCompleted = Boolean(progress.completed[client.id]);
  const newLevel = alreadyCompleted
    ? Math.min(4, 1 + Object.keys(progress.completed).length)
    : Math.min(4, 1 + Object.keys(progress.completed).length + 1);
  const unlockedCount = alreadyCompleted
    ? 0
    : WARDROBE_ITEMS.filter((item) => item.unlockLevel === newLevel && !item.cost).length +
      HAIRSTYLES.filter((style) => style.unlockLevel === newLevel && !style.cost).length;

  const reaction =
    stars >= 5
      ? client.quoteAfter
      : stars === 4
        ? 'Me encanta cómo me veo. Hay un par de detalles que ajustaría, pero salgo feliz a la calle.'
        : stars === 3
          ? 'Estoy muy contenta con el cambio. Se siente fresco, aunque aún no era exactamente mi sueño.'
          : stars === 2
            ? 'Hay cosas bonitas, pero creo que mi estilo pedía otro camino. ¿Lo intentamos de nuevo?'
            : 'Es un comienzo, pero necesitamos escuchar mejor lo que buscaba. Podemos repetirlo.';

  return {
    score,
    stars,
    coins: 0,
    treatmentScore,
    makeupScore,
    hairScore,
    outfitScore,
    matchedHints: matchedHints.filter((hint, index, list) => list.indexOf(hint) === index).slice(0, 6),
    reaction,
    newLevel,
    unlockedCount,
  };
}

export const HAIR_COLOR_HINTS = HAIR_COLORS.map((color) => color.name);
export const normalizeOverlap = overlap;
