export type HairStyleId =
  | 'ondas'
  | 'melena'
  | 'lacio'
  | 'bob'
  | 'coleta'
  | 'trenzas'
  | 'trenza'
  | 'rizos'
  | 'afro'
  | 'mono'
  | 'recogido';

export type EyeShape = 'almendra' | 'redondo' | 'felino' | 'suave';
export type BrowStyle = 'arco' | 'recta' | 'suave' | 'gruesa' | 'fina';
export type LashStyle = 'natural' | 'volumen' | 'drama';
export type NoseStyle = 'suave' | 'boton' | 'definida';
export type LipShape = 'llenos' | 'corazon' | 'arco' | 'fino';
export type Expression = 'serena' | 'sonrisa' | 'beso' | 'guino' | 'sorpresa';
export type FaceDetail = 'none' | 'pecas' | 'lunar';
export type ShadowStyle = 'wash' | 'cut' | 'smoke' | 'glitter';
export type LinerStyle = 'none' | 'fino' | 'cat' | 'grueso';
export type LipFinish = 'matte' | 'satin' | 'gloss';
export type HairAccessory = 'none' | 'lazo' | 'diadema' | 'pinza' | 'flor';
export type NailStyle = 'solido' | 'frances' | 'glitter' | 'ombre';
export type NailShape = 'almendra' | 'cuadrada' | 'stiletto';
export type Zoom = 'face' | 'bust' | 'full' | 'hands';

export interface Look {
  skinId: string;
  skinTint: string | null;
  hairStyle: HairStyleId;
  hairColorId: string;
  hairTint: string | null;
  hairAccessory: HairAccessory;
  eyeShape: EyeShape;
  irisId: string;
  irisTint: string | null;
  brow: BrowStyle;
  browId: string;
  lashes: LashStyle;
  nose: NoseStyle;
  lipShape: LipShape;
  expression: Expression;
  detail: FaceDetail;
  shadowId: string | null;
  shadowStyle: ShadowStyle;
  shadowTint: string | null;
  liner: LinerStyle;
  blushId: string | null;
  blushTint: string | null;
  highlight: boolean;
  lipId: string | null;
  lipTint: string | null;
  lipFinish: LipFinish;
  dressId: string | null;
  topId: string | null;
  bottomId: string | null;
  clothTint: string | null;
  bottomTint: string | null;
  shoesId: string | null;
  shoeTint: string | null;
  earringId: string | null;
  necklaceId: string | null;
  glassesId: string | null;
  bagId: string | null;
  hatId: string | null;
  nailId: string;
  nailTint: string | null;
  nailStyle: NailStyle;
  nailShape: NailShape;
}

export interface Swatch {
  id: string;
  name: string;
  hex: string;
  dark?: string;
  light?: string;
}

export interface SkinTone extends Swatch {
  dark: string;
  light: string;
  blush: string;
}

export interface HairColor extends Swatch {
  dark: string;
  light: string;
}

export interface IrisColor extends Swatch {
  dark: string;
  light: string;
}

export interface Item {
  id: string;
  name: string;
  variant: string;
  color: string;
  secondary: string;
}

export interface StylePreset {
  id: string;
  name: string;
  note: string;
  patch: Partial<Look>;
}

export interface SavedLook {
  id: string;
  name: string;
  createdAt: number;
  look: Look;
}

export function shadeHex(hex: string, amount: number) {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const num = Number.parseInt(full, 16);
  const mix = (channel: number) => {
    const target = amount < 0 ? 0 : 255;
    return Math.round((target - channel) * Math.abs(amount) + channel);
  };
  const r = mix((num >> 16) & 255);
  const g = mix((num >> 8) & 255);
  const b = mix(num & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function mixHex(a: string, b: string, t: number) {
  const parse = (hex: string) => {
    const raw = hex.replace('#', '');
    const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
    const num = Number.parseInt(full, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  const mix = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `#${[mix(ar, br), mix(ag, bg), mix(ab, bb)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const SKIN_TONES: SkinTone[] = [
  { id: 'porcelana', name: 'Porcelana', hex: '#FBE0D6', dark: '#E7B7A8', light: '#FFF6F2', blush: '#F4B0A4' },
  { id: 'durazno', name: 'Durazno', hex: '#F6CDBD', dark: '#E3A894', light: '#FFF1EA', blush: '#F0A090' },
  { id: 'arena', name: 'Arena', hex: '#E8B898', dark: '#CC9070', light: '#F8D8C4', blush: '#E59280' },
  { id: 'miel', name: 'Miel', hex: '#D9A27C', dark: '#B67B58', light: '#F0C6A6', blush: '#D98470' },
  { id: 'dorado', name: 'Dorado', hex: '#C68658', dark: '#A2663C', light: '#E2B088', blush: '#CC7A62' },
  { id: 'canela', name: 'Canela', hex: '#A86B45', dark: '#814C30', light: '#D09470', blush: '#C47A5C' },
  { id: 'ambar', name: 'Ámbar', hex: '#8E5340', dark: '#6A382C', light: '#C08068', blush: '#C47D68' },
  { id: 'cacao', name: 'Cacao', hex: '#7A4636', dark: '#562E24', light: '#A86A54', blush: '#C47D68' },
  { id: 'caoba', name: 'Caoba', hex: '#5C3428', dark: '#3C2018', light: '#8A5644', blush: '#A86858' },
  { id: 'ebano', name: 'Ébano', hex: '#3E261E', dark: '#261610', light: '#6A4638', blush: '#8A5648' },
];

export const HAIR_COLORS: HairColor[] = [
  { id: 'rubio', name: 'Rubio dorado', hex: '#E4C07A', dark: '#B89050', light: '#FFF0C8' },
  { id: 'platino', name: 'Platino', hex: '#F0E2CF', dark: '#CDB89A', light: '#FFF8EE' },
  { id: 'miel', name: 'Miel', hex: '#C9924A', dark: '#8D6230', light: '#F0C98A' },
  { id: 'fresa', name: 'Fresa', hex: '#C46B62', dark: '#8A3E3A', light: '#F0A8A0' },
  { id: 'cobre', name: 'Cobre', hex: '#B85A32', dark: '#7A3418', light: '#E89870' },
  { id: 'castano', name: 'Castaño', hex: '#6B4030', dark: '#3E2418', light: '#A87860' },
  { id: 'chocolate', name: 'Chocolate', hex: '#3A241C', dark: '#1A100C', light: '#6A4638' },
  { id: 'negro', name: 'Negro', hex: '#1C1412', dark: '#0A0808', light: '#4A3A36' },
  { id: 'borgona', name: 'Borgoña', hex: '#6E2438', dark: '#3E101C', light: '#A85068' },
  { id: 'rosa', name: 'Rosa', hex: '#D4899A', dark: '#A25870', light: '#F4C4D0' },
  { id: 'lila', name: 'Lila', hex: '#A78BC4', dark: '#6E5894', light: '#D4C4EC' },
  { id: 'azul', name: 'Azul noche', hex: '#2C3E68', dark: '#141C38', light: '#6880B0' },
];

export const HAIR_STYLES: { id: HairStyleId; name: string }[] = [
  { id: 'ondas', name: 'Ondas de cine' },
  { id: 'melena', name: 'Melena suelta' },
  { id: 'lacio', name: 'Liso con flequillo' },
  { id: 'bob', name: 'Bob' },
  { id: 'coleta', name: 'Coleta alta' },
  { id: 'trenzas', name: 'Dos trenzas' },
  { id: 'trenza', name: 'Trenza lateral' },
  { id: 'rizos', name: 'Rizos largos' },
  { id: 'afro', name: 'Afro' },
  { id: 'mono', name: 'Moño bajo' },
  { id: 'recogido', name: 'Recogido' },
];

export const HAIR_ACCESSORIES: { id: HairAccessory; name: string }[] = [
  { id: 'none', name: 'Sin accesorio' },
  { id: 'lazo', name: 'Lazo' },
  { id: 'diadema', name: 'Diadema' },
  { id: 'pinza', name: 'Pinza' },
  { id: 'flor', name: 'Flor' },
];

export const EYE_SHAPES: { id: EyeShape; name: string }[] = [
  { id: 'almendra', name: 'Almendra' },
  { id: 'redondo', name: 'Redondo' },
  { id: 'felino', name: 'Felino' },
  { id: 'suave', name: 'Suave' },
];

export const IRISES: IrisColor[] = [
  { id: 'verde', name: 'Verde', hex: '#1F8A45', dark: '#0C4E28', light: '#9BE08A' },
  { id: 'esmeralda', name: 'Esmeralda', hex: '#1C7A62', dark: '#0C4638', light: '#8ED4BE' },
  { id: 'avellana', name: 'Avellana', hex: '#8A6234', dark: '#4E3418', light: '#D8B078' },
  { id: 'miel', name: 'Miel', hex: '#B07A30', dark: '#6A4814', light: '#F0CC80' },
  { id: 'cafe', name: 'Café', hex: '#6A3A24', dark: '#3A1C12', light: '#C08860' },
  { id: 'azul', name: 'Azul', hex: '#3A6FBE', dark: '#1A3870', light: '#A8C8F4' },
  { id: 'cielo', name: 'Cielo', hex: '#6AA4D4', dark: '#2E6494', light: '#D4ECFF' },
  { id: 'gris', name: 'Gris', hex: '#8A8E96', dark: '#4A4E56', light: '#E4E6EA' },
  { id: 'violeta', name: 'Violeta', hex: '#7A58A8', dark: '#3E2868', light: '#D0B8EC' },
];

export const BROWS: { id: BrowStyle; name: string }[] = [
  { id: 'arco', name: 'Arco' },
  { id: 'recta', name: 'Recta' },
  { id: 'suave', name: 'Suave' },
  { id: 'gruesa', name: 'Gruesa' },
  { id: 'fina', name: 'Fina' },
];

export const BROW_COLORS: Swatch[] = [
  { id: 'negro', name: 'Negro', hex: '#1A1412' },
  { id: 'castano', name: 'Castaño', hex: '#4A342C' },
  { id: 'medio', name: 'Medio', hex: '#6B4A3A' },
  { id: 'rubio', name: 'Rubio', hex: '#8A6840' },
  { id: 'ceniza', name: 'Ceniza', hex: '#5C534E' },
];

export const LASHES: { id: LashStyle; name: string }[] = [
  { id: 'natural', name: 'Naturales' },
  { id: 'volumen', name: 'Volumen' },
  { id: 'drama', name: 'Drama' },
];

export const NOSES: { id: NoseStyle; name: string }[] = [
  { id: 'suave', name: 'Suave' },
  { id: 'boton', name: 'Botón' },
  { id: 'definida', name: 'Definida' },
];

export const LIP_SHAPES: { id: LipShape; name: string }[] = [
  { id: 'llenos', name: 'Llenos' },
  { id: 'corazon', name: 'Corazón' },
  { id: 'arco', name: 'Arco' },
  { id: 'fino', name: 'Finos' },
];

export const EXPRESSIONS: { id: Expression; name: string }[] = [
  { id: 'serena', name: 'Serena' },
  { id: 'sonrisa', name: 'Sonrisa' },
  { id: 'beso', name: 'Beso' },
  { id: 'guino', name: 'Guiño' },
  { id: 'sorpresa', name: 'Sorpresa' },
];

export const DETAILS: { id: FaceDetail; name: string }[] = [
  { id: 'none', name: 'Limpio' },
  { id: 'pecas', name: 'Pecas' },
  { id: 'lunar', name: 'Lunar' },
];

export const SHADOWS: Swatch[] = [
  { id: 'champagne', name: 'Champagne', hex: '#E6C7A2' },
  { id: 'rosa', name: 'Rosa seda', hex: '#E3A8B8' },
  { id: 'malva', name: 'Malva', hex: '#C4A0B4' },
  { id: 'bronce', name: 'Bronce', hex: '#C48858' },
  { id: 'oro', name: 'Oro', hex: '#E2C06A' },
  { id: 'esmeralda', name: 'Esmeralda', hex: '#6E9A7A' },
  { id: 'humo', name: 'Humo', hex: '#6A5A68' },
  { id: 'ciruela', name: 'Ciruela', hex: '#8A5078' },
];

export const SHADOW_STYLES: { id: ShadowStyle; name: string }[] = [
  { id: 'wash', name: 'Difuminada' },
  { id: 'cut', name: 'Cut crease' },
  { id: 'smoke', name: 'Ahumada' },
  { id: 'glitter', name: 'Brillo' },
];

export const LINERS: { id: LinerStyle; name: string }[] = [
  { id: 'none', name: 'Sin delineado' },
  { id: 'fino', name: 'Fino' },
  { id: 'cat', name: 'Cat eye' },
  { id: 'grueso', name: 'Grueso' },
];

export const BLUSHES: Swatch[] = [
  { id: 'petal', name: 'Pétalo', hex: '#F2A6B4' },
  { id: 'durazno', name: 'Durazno', hex: '#F0A090' },
  { id: 'rosa', name: 'Rosa', hex: '#E07A92' },
  { id: 'coral', name: 'Coral', hex: '#EE8A78' },
  { id: 'berry', name: 'Berry', hex: '#C45A78' },
  { id: 'terracota', name: 'Terracota', hex: '#C47862' },
];

export const LIPSTICKS: Swatch[] = [
  { id: 'nude', name: 'Nude', hex: '#C98B80' },
  { id: 'rosa', name: 'Rosa eterno', hex: '#C96B73' },
  { id: 'malva', name: 'Malva', hex: '#C47A88' },
  { id: 'fucsia', name: 'Fucsia', hex: '#D45C86' },
  { id: 'rojo', name: 'Rojo', hex: '#C42E42' },
  { id: 'vino', name: 'Vino', hex: '#7C2E42' },
  { id: 'berry', name: 'Berry', hex: '#A34864' },
  { id: 'marron', name: 'Marrón', hex: '#8E4E42' },
];

export const LIP_FINISHES: { id: LipFinish; name: string }[] = [
  { id: 'matte', name: 'Mate' },
  { id: 'satin', name: 'Satén' },
  { id: 'gloss', name: 'Gloss' },
];

export const DRESSES: Item[] = [
  { id: 'strapless', name: 'Strapless negro', variant: 'strapless', color: '#1A1A1E', secondary: '#3A3A42' },
  { id: 'lazo', name: 'Lazo carmesí', variant: 'bow', color: '#E31C3D', secondary: '#A01028' },
  { id: 'slip', name: 'Slip marfil', variant: 'slip', color: '#F3E6D8', secondary: '#E4D0BC' },
  { id: 'column', name: 'Columna noche', variant: 'column', color: '#241C28', secondary: '#C9A465' },
  { id: 'aline', name: 'Corte A rosa', variant: 'aline', color: '#E7A8BA', secondary: '#F6D5DE' },
  { id: 'gala', name: 'Gala dorada', variant: 'column', color: '#D6B26D', secondary: '#F3E2AE' },
];

export const TOPS: Item[] = [
  { id: 'top-strapless', name: 'Bandeau negro', variant: 'strapless', color: '#1A1A1E', secondary: '#3A3A42' },
  { id: 'top-lazo', name: 'Moño rojo', variant: 'bow', color: '#E31C3D', secondary: '#A01028' },
  { id: 'top-blusa', name: 'Blusa seda', variant: 'blouse', color: '#F6E6DC', secondary: '#E4CBB8' },
  { id: 'top-corset', name: 'Corsé', variant: 'corset', color: '#C9A465', secondary: '#8C6A32' },
  { id: 'top-tee', name: 'Top rib', variant: 'tee', color: '#F2C4D0', secondary: '#D89AAB' },
  { id: 'top-bardot', name: 'Bardot', variant: 'bardot', color: '#C45A78', secondary: '#8E3048' },
];

export const BOTTOMS: Item[] = [
  { id: 'lapiz', name: 'Falda lápiz', variant: 'pencil', color: '#8E3A50', secondary: '#C98296' },
  { id: 'plisada', name: 'Falda plisada', variant: 'pleat', color: '#E7A8BA', secondary: '#F7D5DE' },
  { id: 'tul', name: 'Falda de tul', variant: 'tulle', color: '#D7C2EE', secondary: '#F3EBFC' },
  { id: 'mini', name: 'Mini', variant: 'mini', color: '#1A1A1E', secondary: '#3A3A42' },
  { id: 'saten', name: 'Satén champagne', variant: 'satin', color: '#E6C9A4', secondary: '#F8EBD4' },
  { id: 'sastre', name: 'Pantalón sastre', variant: 'trouser', color: '#2C2A32', secondary: '#4A4654' },
  { id: 'jean', name: 'Jeans', variant: 'jean', color: '#6E8CAE', secondary: '#31485E' },
  { id: 'palazzo', name: 'Palazzo', variant: 'palazzo', color: '#F0E2D4', secondary: '#D8C2AE' },
  { id: 'shorts', name: 'Shorts', variant: 'shorts', color: '#E7B7C4', secondary: '#C98A9C' },
];

export const SHOES: Item[] = [
  { id: 'heel', name: 'Tacón nude', variant: 'heel', color: '#E4C2AE', secondary: '#C49884' },
  { id: 'stiletto', name: 'Stiletto rojo', variant: 'stiletto', color: '#C42E42', secondary: '#7A1828' },
  { id: 'sandal', name: 'Sandalia dorada', variant: 'sandal', color: '#E0C07A', secondary: '#A8843C' },
  { id: 'boot', name: 'Botín', variant: 'boot', color: '#2A2428', secondary: '#141012' },
  { id: 'sneaker', name: 'Sneaker', variant: 'sneaker', color: '#F7F4F0', secondary: '#D9D2CA' },
];

export const EARRINGS: Item[] = [
  { id: 'gota', name: 'Gota de cristal', variant: 'drop', color: '#F4FBFF', secondary: '#E7D3A1' },
  { id: 'flor', name: 'Flor dorada', variant: 'flower', color: '#E1B84A', secondary: '#F6DE8A' },
  { id: 'aro', name: 'Aro', variant: 'hoop', color: '#E0C07A', secondary: '#A8843C' },
  { id: 'perla', name: 'Perla', variant: 'pearl', color: '#F6F1EA', secondary: '#E6D3A4' },
  { id: 'estrella', name: 'Estrella', variant: 'star', color: '#F0D48A', secondary: '#C9A465' },
];

export const NECKLACES: Item[] = [
  { id: 'perlas', name: 'Perlas', variant: 'pearls', color: '#F6F1EA', secondary: '#E6D3A4' },
  { id: 'cadena', name: 'Cadena', variant: 'chain', color: '#E0C07A', secondary: '#A8843C' },
  { id: 'choker', name: 'Choker', variant: 'choker', color: '#2A2428', secondary: '#C9A465' },
  { id: 'corazon', name: 'Corazón', variant: 'heart', color: '#E31C3D', secondary: '#E0C07A' },
];

export const GLASSES: Item[] = [
  { id: 'redondas', name: 'Redondas', variant: 'round', color: '#2A241E', secondary: '#C9A465' },
  { id: 'cat', name: 'Cat eye', variant: 'cat', color: '#1A1412', secondary: '#C9A465' },
  { id: 'rectas', name: 'Rectangulares', variant: 'rect', color: '#3A342E', secondary: '#E0C07A' },
];

export const BAGS: Item[] = [
  { id: 'clutch', name: 'Clutch', variant: 'clutch', color: '#F6F1EA', secondary: '#C9A465' },
  { id: 'mini', name: 'Mini bag', variant: 'mini', color: '#E7A8BA', secondary: '#C9A465' },
  { id: 'tote', name: 'Tote', variant: 'tote', color: '#E6C9A4', secondary: '#8C6A32' },
];

export const HATS: Item[] = [
  { id: 'boina', name: 'Boina', variant: 'beret', color: '#2A2428', secondary: '#C9A465' },
  { id: 'pamela', name: 'Pamela', variant: 'brim', color: '#F3E6D8', secondary: '#E0C07A' },
  { id: 'beanie', name: 'Beanie', variant: 'beanie', color: '#C45A78', secondary: '#F6D5DE' },
];

export const NAIL_COLORS: Swatch[] = [
  { id: 'nude', name: 'Nude', hex: '#E8C2B4' },
  { id: 'rosa', name: 'Rosa', hex: '#E7A8BA' },
  { id: 'rojo', name: 'Rojo', hex: '#C42E42' },
  { id: 'negro', name: 'Negro', hex: '#1A1A1E' },
  { id: 'blanco', name: 'Blanco', hex: '#F7F4F0' },
  { id: 'vino', name: 'Vino', hex: '#7C2E42' },
  { id: 'oro', name: 'Oro', hex: '#E0C07A' },
  { id: 'lila', name: 'Lila', hex: '#C4B0E0' },
];

export const NAIL_STYLES: { id: NailStyle; name: string }[] = [
  { id: 'solido', name: 'Sólido' },
  { id: 'frances', name: 'Francés' },
  { id: 'glitter', name: 'Glitter' },
  { id: 'ombre', name: 'Ombré' },
];

export const NAIL_SHAPES: { id: NailShape; name: string }[] = [
  { id: 'almendra', name: 'Almendra' },
  { id: 'cuadrada', name: 'Cuadrada' },
  { id: 'stiletto', name: 'Stiletto' },
];

export const TINTS = [
  '#1B1B1F',
  '#F7F4F0',
  '#E31C3D',
  '#C9A465',
  '#F2C4D0',
  '#6E2438',
  '#2C3E68',
  '#7A4636',
  '#E8A5B8',
  '#E6C9A4',
  '#2E6B4F',
  '#7A58A8',
];

export const VIEWBOX: Record<Zoom, string> = {
  full: '0 0 400 900',
  bust: '24 96 352 500',
  face: '72 128 256 320',
  hands: '20 660 360 180',
};

const BASE: Look = {
  skinId: 'durazno',
  skinTint: null,
  hairStyle: 'ondas',
  hairColorId: 'rubio',
  hairTint: null,
  hairAccessory: 'none',
  eyeShape: 'almendra',
  irisId: 'verde',
  irisTint: null,
  brow: 'arco',
  browId: 'castano',
  lashes: 'drama',
  nose: 'suave',
  lipShape: 'llenos',
  expression: 'serena',
  detail: 'none',
  shadowId: 'champagne',
  shadowStyle: 'wash',
  shadowTint: null,
  liner: 'cat',
  blushId: 'durazno',
  blushTint: null,
  highlight: true,
  lipId: 'rosa',
  lipTint: null,
  lipFinish: 'gloss',
  dressId: 'strapless',
  topId: null,
  bottomId: null,
  clothTint: null,
  bottomTint: null,
  shoesId: 'heel',
  shoeTint: null,
  earringId: 'gota',
  necklaceId: null,
  glassesId: null,
  bagId: null,
  hatId: null,
  nailId: 'nude',
  nailTint: null,
  nailStyle: 'frances',
  nailShape: 'almendra',
};

export const BLONDE: Look = { ...BASE };

export const CRIMSON: Look = {
  ...BASE,
  skinId: 'cacao',
  hairStyle: 'melena',
  hairColorId: 'chocolate',
  irisId: 'cafe',
  browId: 'negro',
  shadowId: 'oro',
  shadowStyle: 'glitter',
  blushId: 'terracota',
  lipId: 'malva',
  dressId: 'lazo',
  earringId: 'flor',
  shoesId: 'sandal',
  nailId: 'rojo',
  nailStyle: 'solido',
};

export const BLANK: Look = {
  ...BASE,
  skinId: 'miel',
  hairStyle: 'lacio',
  hairColorId: 'castano',
  eyeShape: 'suave',
  irisId: 'avellana',
  lashes: 'natural',
  liner: 'none',
  shadowId: null,
  blushId: null,
  highlight: false,
  lipId: null,
  lipFinish: 'satin',
  dressId: null,
  topId: null,
  bottomId: null,
  shoesId: null,
  earringId: null,
  nailId: 'nude',
  nailStyle: 'solido',
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'esmeralda',
    name: 'Esmeralda',
    note: 'Ondas, ojos verdes y strapless',
    patch: {
      hairStyle: 'ondas',
      hairColorId: 'rubio',
      hairTint: null,
      irisId: 'verde',
      irisTint: null,
      lashes: 'drama',
      liner: 'cat',
      shadowId: 'champagne',
      shadowStyle: 'wash',
      blushId: 'durazno',
      highlight: true,
      lipId: 'rosa',
      lipFinish: 'gloss',
      dressId: 'strapless',
      earringId: 'gota',
      shoesId: 'heel',
      nailStyle: 'frances',
    },
  },
  {
    id: 'carmesi',
    name: 'Carmesí',
    note: 'Lazo rojo y flores de oro',
    patch: {
      hairStyle: 'melena',
      hairColorId: 'chocolate',
      hairTint: null,
      irisId: 'cafe',
      lashes: 'drama',
      liner: 'fino',
      shadowId: 'oro',
      shadowStyle: 'glitter',
      blushId: 'terracota',
      highlight: true,
      lipId: 'malva',
      lipFinish: 'gloss',
      dressId: 'lazo',
      earringId: 'flor',
      shoesId: 'sandal',
      nailId: 'rojo',
      nailStyle: 'solido',
    },
  },
  {
    id: 'noche',
    name: 'Noche',
    note: 'Columna, humo y vino',
    patch: {
      hairStyle: 'recogido',
      hairColorId: 'negro',
      lashes: 'drama',
      liner: 'cat',
      shadowId: 'humo',
      shadowStyle: 'smoke',
      blushId: 'berry',
      lipId: 'vino',
      lipFinish: 'matte',
      dressId: 'column',
      earringId: 'gota',
      necklaceId: 'choker',
      shoesId: 'stiletto',
      nailId: 'negro',
      nailStyle: 'solido',
    },
  },
  {
    id: 'romantico',
    name: 'Romántico',
    note: 'Rosa, perlas y ondas',
    patch: {
      hairStyle: 'ondas',
      hairColorId: 'fresa',
      lashes: 'volumen',
      liner: 'fino',
      shadowId: 'rosa',
      shadowStyle: 'wash',
      blushId: 'petal',
      lipId: 'rosa',
      lipFinish: 'satin',
      dressId: 'aline',
      earringId: 'perla',
      necklaceId: 'perlas',
      shoesId: 'heel',
      hairAccessory: 'flor',
      nailId: 'rosa',
      nailStyle: 'solido',
    },
  },
  {
    id: 'dia',
    name: 'Día fresco',
    note: 'Bob, jeans y piel limpia',
    patch: {
      hairStyle: 'bob',
      hairColorId: 'miel',
      lashes: 'natural',
      liner: 'none',
      shadowId: null,
      blushId: 'coral',
      highlight: false,
      lipId: 'nude',
      lipFinish: 'satin',
      dressId: null,
      topId: 'top-tee',
      bottomId: 'jean',
      shoesId: 'sneaker',
      earringId: 'aro',
      necklaceId: null,
      nailId: 'nude',
      nailStyle: 'solido',
    },
  },
  {
    id: 'novia',
    name: 'Novia',
    note: 'Recogido, velo suave y marfil',
    patch: {
      hairStyle: 'recogido',
      hairColorId: 'platino',
      hairAccessory: 'diadema',
      lashes: 'volumen',
      liner: 'fino',
      shadowId: 'champagne',
      shadowStyle: 'glitter',
      blushId: 'petal',
      highlight: true,
      lipId: 'nude',
      lipFinish: 'satin',
      dressId: 'slip',
      earringId: 'gota',
      necklaceId: 'perlas',
      shoesId: 'sandal',
      hatId: null,
      nailId: 'blanco',
      nailStyle: 'frances',
    },
  },
];

export const OUTFITS: { id: string; name: string; patch: Partial<Look> }[] = [
  { id: 'set-negro', name: 'Noche negra', patch: { dressId: 'strapless', shoesId: 'heel', earringId: 'gota', bagId: null } },
  { id: 'set-lazo', name: 'Lazo rojo', patch: { dressId: 'lazo', shoesId: 'sandal', earringId: 'flor', bagId: 'clutch' } },
  { id: 'set-rosa', name: 'Rosa', patch: { dressId: 'aline', shoesId: 'heel', necklaceId: 'perlas', earringId: 'perla' } },
  { id: 'set-dia', name: 'Casual', patch: { dressId: null, topId: 'top-tee', bottomId: 'jean', shoesId: 'sneaker', bagId: 'mini' } },
  { id: 'set-sastre', name: 'Sastre', patch: { dressId: null, topId: 'top-blusa', bottomId: 'sastre', shoesId: 'heel', bagId: 'tote' } },
  { id: 'set-gala', name: 'Gala', patch: { dressId: 'gala', shoesId: 'stiletto', necklaceId: 'corazon', earringId: 'estrella', hatId: null } },
];

export function normalizeLook(input: Partial<Look> | null | undefined): Look {
  return { ...BLONDE, ...(input ?? {}) };
}

export function applyPatch(look: Look, patch: Partial<Look>): Look {
  const next: Look = { ...look, ...patch };
  if ('dressId' in patch && patch.dressId) {
    next.topId = 'topId' in patch ? patch.topId ?? null : null;
    next.bottomId = 'bottomId' in patch ? patch.bottomId ?? null : null;
    if (!('clothTint' in patch)) next.clothTint = null;
  }
  if (('topId' in patch && patch.topId) || ('bottomId' in patch && patch.bottomId)) {
    if (!('dressId' in patch) || !patch.dressId) next.dressId = null;
  }
  if ('topId' in patch && patch.topId && !('clothTint' in patch) && !('dressId' in patch && patch.dressId)) {
    next.clothTint = null;
  }
  if ('bottomId' in patch && patch.bottomId && !('bottomTint' in patch)) next.bottomTint = null;
  if ('shoesId' in patch && !('shoeTint' in patch)) next.shoeTint = null;
  if ('hairColorId' in patch && !('hairTint' in patch)) next.hairTint = null;
  if ('skinId' in patch && !('skinTint' in patch)) next.skinTint = null;
  if ('lipId' in patch && !('lipTint' in patch)) next.lipTint = null;
  if ('shadowId' in patch && !('shadowTint' in patch)) next.shadowTint = null;
  if ('blushId' in patch && !('blushTint' in patch)) next.blushTint = null;
  if ('nailId' in patch && !('nailTint' in patch)) next.nailTint = null;
  if ('irisId' in patch && !('irisTint' in patch)) next.irisTint = null;
  return next;
}

export function resolveSkin(look: Look): SkinTone {
  const base = SKIN_TONES.find((s) => s.id === look.skinId) ?? SKIN_TONES[1];
  if (!look.skinTint) return base;
  const hex = look.skinTint;
  return {
    ...base,
    hex,
    dark: shadeHex(hex, -0.24),
    light: shadeHex(hex, 0.22),
    blush: mixHex(hex, '#E9897C', 0.4),
  };
}

export function resolveHair(look: Look): HairColor {
  const base = HAIR_COLORS.find((s) => s.id === look.hairColorId) ?? HAIR_COLORS[0];
  if (!look.hairTint) return base;
  const hex = look.hairTint;
  return { ...base, hex, dark: shadeHex(hex, -0.32), light: shadeHex(hex, 0.28) };
}

export function resolveIris(look: Look): IrisColor {
  const base = IRISES.find((s) => s.id === look.irisId) ?? IRISES[0];
  if (!look.irisTint) return base;
  const hex = look.irisTint;
  return { ...base, hex, dark: shadeHex(hex, -0.35), light: shadeHex(hex, 0.35) };
}

export function swatchHex(list: Swatch[], id: string | null, tint: string | null, fallback: string | null) {
  if (tint) return tint;
  if (!id) return fallback;
  return list.find((s) => s.id === id)?.hex ?? fallback;
}

export function findItem(list: Item[], id: string | null) {
  if (!id) return undefined;
  return list.find((item) => item.id === id);
}

export function itemColors(item: Item | undefined, tint: string | null) {
  if (!item) return null;
  const color = tint ?? item.color;
  return {
    variant: item.variant,
    color,
    secondary: tint ? shadeHex(color, -0.24) : item.secondary,
  };
}

const ALBUM_KEY = 'md-doll-album-v1';

export function readAlbum(): SavedLook[] {
  try {
    const raw = localStorage.getItem(ALBUM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedLook[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === 'string' && item.look)
      .map((item) => ({ ...item, look: normalizeLook(item.look) }));
  } catch {
    return [];
  }
}

export function writeAlbum(items: SavedLook[]) {
  localStorage.setItem(ALBUM_KEY, JSON.stringify(items.slice(0, 30)));
}
