export type GameStage = 'hair' | 'facial' | 'makeup' | 'hairstyle' | 'wardrobe';

export type HairStep =
  | 'wet'
  | 'shampoo'
  | 'massage'
  | 'rinse'
  | 'condition'
  | 'dry'
  | 'comb';

export type FacialStep =
  | 'cleanse'
  | 'scrub'
  | 'extract'
  | 'mask'
  | 'maskRinse'
  | 'moisturize';

export type WardrobeCategory =
  | 'dress'
  | 'top'
  | 'skirt'
  | 'shoes'
  | 'necklace'
  | 'earrings'
  | 'bag'
  | 'crown';

export type LipFinish = 'matte' | 'gloss';

export type FaceDetail = 'none' | 'freckles' | 'glitter' | 'gems' | 'beauty';

export type CharacterCrop = 'full' | 'head' | 'bust' | 'outfit';

export interface Look {
  skinTone: string;
  hairColor: string;
  hairstyle: string;
  eyeshadow: string | null;
  eyeliner: string;
  mascara: string;
  lipstick: string | null;
  lipFinish: LipFinish;
  blush: string | null;
  faceDetail: FaceDetail;
  outfitType: 'dress' | 'separates';
  dress: string | null;
  top: string | null;
  skirt: string | null;
  shoes: string | null;
  necklace: string | null;
  earrings: string | null;
  bag: string | null;
  crown: string | null;
}

export type HairProgress = Record<HairStep, number>;

export interface FaceProgress {
  cleanse: number;
  scrub: number;
  extract: number;
  mask: number;
  maskRinse: number;
  moisturize: number;
  removedBlemishes: string[];
  maskId: string;
}

export interface TreatmentState {
  hair: HairProgress;
  face: FaceProgress;
}

export interface GameResult {
  score: number;
  stars: number;
  coins: number;
  treatmentScore: number;
  makeupScore: number;
  hairScore: number;
  outfitScore: number;
  matchedHints: string[];
  reaction: string;
  newLevel: number;
  unlockedCount: number;
}

export interface Session {
  version: 1;
  clientId: string;
  stage: GameStage;
  activeHairStep: HairStep;
  activeFacialStep: FacialStep;
  hair: HairProgress;
  face: FaceProgress;
  look: Look;
  startedAt: number;
  finished: boolean;
  result?: GameResult;
}

export interface SkinTone {
  id: string;
  name: string;
  hex: string;
  shade: string;
  light: string;
}

export interface HairColor {
  id: string;
  name: string;
  hex: string;
  dark: string;
  light: string;
  tags: string[];
}

export interface HairStyle {
  id: string;
  name: string;
  description: string;
  tags: string[];
  unlockLevel: number;
  cost?: number;
}

export interface MakeupOption {
  id: string;
  name: string;
  color: string;
  tags: string[];
}

export type BlushOption = MakeupOption;
export type LipstickOption = MakeupOption;

export interface EyelinerOption {
  id: string;
  name: string;
  color: string;
  type: 'none' | 'fine' | 'wing' | 'graphic' | 'smoke';
  tags: string[];
}

export interface MascaraOption {
  id: string;
  name: string;
  type: 'none' | 'natural' | 'volume' | 'drama';
  tags: string[];
}

export interface FaceDetailOption {
  id: FaceDetail;
  name: string;
  color: string;
  tags: string[];
}

export interface MaskOption {
  id: string;
  name: string;
  color: string;
  glow: string;
  description: string;
}

export interface WardrobeItem {
  id: string;
  category: WardrobeCategory;
  name: string;
  color: string;
  secondary: string;
  variant: string;
  tags: string[];
  unlockLevel: number;
  cost?: number;
}

export interface ClientPreferences {
  tags: string[];
  styleNotes: string[];
  hairColorIds: string[];
  hairstyleIds: string[];
  lipstickIds: string[];
  wardrobeIds: string[];
}

export interface ClientDefinition {
  id: string;
  name: string;
  level: number;
  title: string;
  brief: string;
  quoteBefore: string;
  quoteAfter: string;
  skinTone: string;
  hairColor: string;
  hairstyle: string;
  robeColor: string;
  reward: number;
  preferences: ClientPreferences;
}

export interface CompletedClient {
  score: number;
  bestScore: number;
  stars: number;
  coinsEarned: number;
  completedAt: string;
}

export interface SalonProgress {
  coins: number;
  completed: Record<string, CompletedClient>;
  unlockedItems: string[];
  soundOn: boolean;
  tutorialSeen: boolean;
}

export type SoundName =
  | 'click'
  | 'pop'
  | 'coin'
  | 'sparkle'
  | 'success'
  | 'error'
  | 'unlock'
  | 'swatch'
  | 'swoosh'
  | 'spray'
  | 'bubble'
  | 'comb'
  | 'applause';

export type StageInteraction =
  | {
      kind: 'hair';
      step: HairStep;
      mode: 'hold' | 'move';
      target: 'hair';
      effect: 'water' | 'foam' | 'cream' | 'sparkle' | 'steam' | 'comb';
      instruction: string;
    }
  | {
      kind: 'face';
      step: FacialStep;
      mode: 'hold' | 'move' | 'tap';
      target: 'face';
      effect: 'foam' | 'cream' | 'water' | 'sparkle' | 'petal';
      instruction: string;
    }
  | null;
