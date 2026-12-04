import type {
  BlushOption,
  ClientDefinition,
  EyelinerOption,
  FaceDetailOption,
  FaceProgress,
  FacialStep,
  HairColor,
  HairStep,
  HairStyle,
  LipstickOption,
  MakeupOption,
  MascaraOption,
  MaskOption,
  SkinTone,
  WardrobeCategory,
  WardrobeItem,
} from '../types';

export const SKIN_TONES: SkinTone[] = [
  { id: 'porcelain', name: 'Porcelana', hex: '#F7DDD1', shade: '#E8B9AA', light: '#FFF3ED' },
  { id: 'ivory', name: 'Marfil', hex: '#F2CDB8', shade: '#DDA88F', light: '#FFF0E8' },
  { id: 'light', name: 'Arena', hex: '#EAB99B', shade: '#CF9473', light: '#FFE9DC' },
  { id: 'honey', name: 'Miel', hex: '#D99A72', shade: '#B77651', light: '#F9CFB5' },
  { id: 'caramel', name: 'Caramelo', hex: '#B9764F', shade: '#945635', light: '#E7A47D' },
  { id: 'cocoa', name: 'Cacao', hex: '#8A5236', shade: '#653824', light: '#B97B5A' },
  { id: 'deep', name: 'Noche', hex: '#673C29', shade: '#492719', light: '#95644B' },
];

export const HAIR_COLORS: HairColor[] = [
  { id: 'black', name: 'Negro azabache', hex: '#291F1E', dark: '#120E0E', light: '#574442', tags: ['classic', 'elegant', 'bold'] },
  { id: 'espresso', name: 'Espresso', hex: '#4A2F25', dark: '#291813', light: '#7E5748', tags: ['classic', 'elegant'] },
  { id: 'chestnut', name: 'Castaño', hex: '#704634', dark: '#48271B', light: '#A97453', tags: ['classic', 'romantic'] },
  { id: 'honey', name: 'Miel', hex: '#B78243', dark: '#7D5323', light: '#E2B873', tags: ['romantic', 'fresh'] },
  { id: 'caramel', name: 'Caramelo', hex: '#C98F54', dark: '#91602F', light: '#EDBF86', tags: ['romantic', 'glam'] },
  { id: 'rose', name: 'Rosa cuarzo', hex: '#C47B90', dark: '#8C4C60', light: '#EAB4C3', tags: ['romantic', 'feminine', 'editorial'] },
  { id: 'lilac', name: 'Lila', hex: '#A58AC4', dark: '#70588F', light: '#D5C2EC', tags: ['editorial', 'bold', 'glam'] },
  { id: 'platinum', name: 'Platino', hex: '#E9D9C7', dark: '#BFA890', light: '#FFF6EC', tags: ['bridal', 'glam', 'elegant'] },
  { id: 'copper', name: 'Cobre', hex: '#B95E3E', dark: '#833820', light: '#E69A75', tags: ['bold', 'glam'] },
  { id: 'burgundy', name: 'Borgoña', hex: '#7A2F48', dark: '#4C172B', light: '#B15C75', tags: ['bold', 'glam', 'editorial'] },
];

export const HAIRSTYLES: HairStyle[] = [
  { id: 'waves', name: 'Ondas de cine', description: 'Ondas suaves con movimiento', tags: ['romantic', 'glam', 'classic'], unlockLevel: 1 },
  { id: 'bob', name: 'Bob chic', description: 'Corte recto y moderno', tags: ['modern', 'editorial', 'elegant'], unlockLevel: 1 },
  { id: 'ponytail', name: 'Coleta alta', description: 'Fresca y con energía', tags: ['fresh', 'modern', 'casual'], unlockLevel: 1 },
  { id: 'bun', name: 'Moño de gala', description: 'Recogido pulido y elegante', tags: ['elegant', 'classic', 'bridal'], unlockLevel: 2 },
  { id: 'curls', name: 'Rizos de fuego', description: 'Volumen con carácter', tags: ['romantic', 'bold', 'glam'], unlockLevel: 2 },
  { id: 'pixie', name: 'Pixie audaz', description: 'Corto, texturizado y editorial', tags: ['modern', 'bold', 'editorial'], unlockLevel: 3 },
  { id: 'braid', name: 'Trenza corona', description: 'Trenza lateral de inspiración boho', tags: ['romantic', 'boho', 'bridal'], unlockLevel: 2, cost: 80 },
  { id: 'hollywood', name: 'Ondas Hollywood', description: 'Glamour de alfombra roja', tags: ['glam', 'classic', 'bridal'], unlockLevel: 3, cost: 120 },
];

export const BLUSHES: BlushOption[] = [
  { id: 'petal', name: 'Pétalo', color: '#F2A6B8', tags: ['romantic', 'feminine'] },
  { id: 'peach', name: 'Durazno', color: '#F0AE8D', tags: ['fresh', 'romantic'] },
  { id: 'rose', name: 'Rosa', color: '#D97A92', tags: ['romantic', 'glam'] },
  { id: 'berry', name: 'Berry', color: '#B84E6E', tags: ['bold', 'editorial'] },
  { id: 'coral', name: 'Coral', color: '#EE8D7B', tags: ['fresh', 'glam'] },
];

export const EYESHADOWS: MakeupOption[] = [
  { id: 'champagne', name: 'Champagne', color: '#E5C59D', tags: ['bridal', 'classic', 'romantic'] },
  { id: 'rose', name: 'Rosa seda', color: '#D99AAE', tags: ['romantic', 'feminine'] },
  { id: 'mauve', name: 'Malva', color: '#B98BA8', tags: ['elegant', 'romantic'] },
  { id: 'lilac', name: 'Lila', color: '#C4B0E0', tags: ['editorial', 'modern'] },
  { id: 'bronze', name: 'Bronce', color: '#B87945', tags: ['glam', 'classic'] },
  { id: 'emerald', name: 'Esmeralda', color: '#5E8E76', tags: ['bold', 'editorial'] },
  { id: 'midnight', name: 'Medianoche', color: '#4C4A76', tags: ['bold', 'glam'] },
  { id: 'gold', name: 'Oro líquido', color: '#D9B45B', tags: ['glam', 'bridal'] },
];

export const EYELINERS: EyelinerOption[] = [
  { id: 'none', name: 'Sin delineado', color: '#2B1D1B', type: 'none', tags: [] },
  { id: 'soft', name: 'Trazo suave', color: '#5B4038', type: 'fine', tags: ['natural', 'classic'] },
  { id: 'wing', name: 'Wing clásico', color: '#271B18', type: 'wing', tags: ['classic', 'glam'] },
  { id: 'graphic', name: 'Gráfico', color: '#3B2340', type: 'graphic', tags: ['editorial', 'bold'] },
  { id: 'smoke', name: 'Smoky', color: '#3A2B2D', type: 'smoke', tags: ['glam', 'bold'] },
];

export const MASCARAS: MascaraOption[] = [
  { id: 'none', name: 'Natural', type: 'none', tags: [] },
  { id: 'natural', name: 'Definición', type: 'natural', tags: ['natural', 'classic'] },
  { id: 'volume', name: 'Volumen', type: 'volume', tags: ['romantic', 'glam'] },
  { id: 'drama', name: 'Drama', type: 'drama', tags: ['bold', 'editorial'] },
];

export const LIPSTICKS: LipstickOption[] = [
  { id: 'nude', name: 'Nude seda', color: '#C78E80', tags: ['bridal', 'natural', 'classic'] },
  { id: 'peach', name: 'Durazno', color: '#E19A83', tags: ['fresh', 'romantic'] },
  { id: 'rose', name: 'Rosa eterno', color: '#D9879D', tags: ['romantic', 'feminine'] },
  { id: 'pink', name: 'Chicle', color: '#E89AAE', tags: ['romantic', 'modern'] },
  { id: 'fuchsia', name: 'Fucsia', color: '#D65C8C', tags: ['bold', 'glam'] },
  { id: 'berry', name: 'Berry', color: '#A84A68', tags: ['editorial', 'elegant'] },
  { id: 'red', name: 'Rojo icono', color: '#C42F45', tags: ['bold', 'glam', 'classic'] },
  { id: 'wine', name: 'Vino', color: '#7D2E42', tags: ['bold', 'editorial', 'glam'] },
  { id: 'brown', name: 'Nuez', color: '#9A5B4D', tags: ['natural', 'elegant'] },
  { id: 'lilac', name: 'Lila', color: '#B58AC8', tags: ['editorial', 'modern'] },
];

export const FACE_DETAILS: FaceDetailOption[] = [
  { id: 'none', name: 'Piel limpia', color: 'transparent', tags: [] },
  { id: 'freckles', name: 'Pecas', color: '#9A5D45', tags: ['natural', 'fresh', 'romantic'] },
  { id: 'glitter', name: 'Glitter', color: '#E8C26D', tags: ['glam', 'editorial'] },
  { id: 'gems', name: 'Cristales', color: '#DFF1F7', tags: ['glam', 'bridal', 'editorial'] },
  { id: 'beauty', name: 'Lunar', color: '#6B4035', tags: ['classic', 'elegant'] },
];

export const MASKS: MaskOption[] = [
  { id: 'rose', name: 'Rosa hidratante', color: '#ECA8B8', glow: '#FFDDE5', description: 'Suaviza y aporta luminosidad.' },
  { id: 'gold', name: 'Oro luminoso', color: '#D9B45B', glow: '#FFF0BE', description: 'Ilumina y nutre la piel.' },
  { id: 'cucumber', name: 'Pepino calma', color: '#9FC49A', glow: '#DDF4D8', description: 'Calma y refresca.' },
  { id: 'clay', name: 'Arcilla rosada', color: '#C78A86', glow: '#F4D5D1', description: 'Purifica y afina la textura.' },
];

export const ROBE_COLORS = ['#F4E7E2', '#E9D9E9', '#E5E9F0', '#F0E4D5'];

export const WARDROBE_ITEMS: WardrobeItem[] = [
  // Vestidos
  { id: 'dress-rose', category: 'dress', name: 'Vestido Aurora', color: '#E8A5B8', secondary: '#F7D6DE', variant: 'gown', tags: ['romantic', 'feminine', 'classic'], unlockLevel: 1 },
  { id: 'dress-lilac', category: 'dress', name: 'Vestido Lavanda', color: '#B7A0D6', secondary: '#E5DAF7', variant: 'aline', tags: ['elegant', 'romantic'], unlockLevel: 1 },
  { id: 'dress-red', category: 'dress', name: 'Gala Carmesí', color: '#B6273F', secondary: '#EFD2D5', variant: 'mermaid', tags: ['glam', 'bold'], unlockLevel: 2 },
  { id: 'dress-black', category: 'dress', name: 'Noche Noir', color: '#2A2330', secondary: '#C9A465', variant: 'slip', tags: ['editorial', 'bold', 'glam'], unlockLevel: 2, cost: 90 },
  { id: 'dress-white', category: 'dress', name: 'Ensueño Nupcial', color: '#F7EFE8', secondary: '#E7CFC0', variant: 'wedding', tags: ['bridal', 'romantic', 'elegant'], unlockLevel: 3, cost: 130 },
  { id: 'dress-gold', category: 'dress', name: 'Sol de Oro', color: '#D6B26D', secondary: '#FFF0C7', variant: 'gown', tags: ['glam', 'bold'], unlockLevel: 3, cost: 110 },

  // Blusas y tops
  { id: 'top-silk', category: 'top', name: 'Blusa Seda', color: '#F5E5D8', secondary: '#DCC0AA', variant: 'blouse', tags: ['elegant', 'classic', 'bridal'], unlockLevel: 1 },
  { id: 'top-corset', category: 'top', name: 'Corpiño Pétalo', color: '#E8A1B4', secondary: '#F8D7DF', variant: 'corset', tags: ['romantic', 'feminine', 'glam'], unlockLevel: 1 },
  { id: 'top-knit', category: 'top', name: 'Top Lila', color: '#C7B2E3', secondary: '#E9DFF6', variant: 'knit', tags: ['casual', 'fresh', 'modern'], unlockLevel: 1 },
  { id: 'top-blazer', category: 'top', name: 'Blazer Editorial', color: '#332D3B', secondary: '#BFA7C9', variant: 'blazer', tags: ['editorial', 'bold'], unlockLevel: 2 },
  { id: 'top-offshoulder', category: 'top', name: 'Hombros de Luna', color: '#D8B7C8', secondary: '#F4E4EB', variant: 'offshoulder', tags: ['romantic', 'glam'], unlockLevel: 2, cost: 70 },

  // Faldas
  { id: 'skirt-pleated', category: 'skirt', name: 'Falda Plisada', color: '#E9AFC0', secondary: '#F8DCE3', variant: 'pleated', tags: ['romantic', 'feminine'], unlockLevel: 1 },
  { id: 'skirt-pencil', category: 'skirt', name: 'Falda Sirena', color: '#8E3A50', secondary: '#C98296', variant: 'pencil', tags: ['elegant', 'glam'], unlockLevel: 1 },
  { id: 'skirt-tulle', category: 'skirt', name: 'Falda Nube', color: '#D6C3EC', secondary: '#F1E9FB', variant: 'tulle', tags: ['romantic', 'bridal', 'elegant'], unlockLevel: 2 },
  { id: 'skirt-denim', category: 'skirt', name: 'Mini Denim', color: '#7D9AB8', secondary: '#B8CBE0', variant: 'denim', tags: ['casual', 'fresh'], unlockLevel: 1 },
  { id: 'skirt-satin', category: 'skirt', name: 'Satén Champagne', color: '#E5C9A0', secondary: '#FFF1D9', variant: 'satin', tags: ['glam', 'elegant'], unlockLevel: 2, cost: 60 },

  // Zapatos
  { id: 'shoes-nude', category: 'shoes', name: 'Tacón Nude', color: '#D9B6A3', secondary: '#B68F7C', variant: 'heels', tags: ['elegant', 'classic', 'bridal'], unlockLevel: 1 },
  { id: 'shoes-red', category: 'shoes', name: 'Stiletto Rojo', color: '#B72B3C', secondary: '#7C1525', variant: 'stiletto', tags: ['bold', 'glam'], unlockLevel: 2 },
  { id: 'shoes-sneakers', category: 'shoes', name: 'Sneakers Blancas', color: '#F4EFE9', secondary: '#CBBEB2', variant: 'sneakers', tags: ['casual', 'fresh'], unlockLevel: 1 },
  { id: 'shoes-gold', category: 'shoes', name: 'Sandalia Dorada', color: '#D6B26D', secondary: '#A98545', variant: 'sandals', tags: ['glam', 'romantic', 'bridal'], unlockLevel: 2, cost: 55 },
  { id: 'shoes-boots', category: 'shoes', name: 'Botas Nocturnas', color: '#332B34', secondary: '#1D181D', variant: 'boots', tags: ['editorial', 'bold'], unlockLevel: 2, cost: 75 },

  // Collares
  { id: 'necklace-pearl', category: 'necklace', name: 'Perlas Clásicas', color: '#F3E8E0', secondary: '#C9A465', variant: 'pearls', tags: ['classic', 'romantic', 'bridal'], unlockLevel: 1 },
  { id: 'necklace-gold', category: 'necklace', name: 'Cadena Dorada', color: '#D0A75B', secondary: '#9C763B', variant: 'chain', tags: ['glam', 'classic'], unlockLevel: 1 },
  { id: 'necklace-choker', category: 'necklace', name: 'Choker Encaje', color: '#2D2430', secondary: '#C9A465', variant: 'choker', tags: ['editorial', 'bold'], unlockLevel: 2 },
  { id: 'necklace-statement', category: 'necklace', name: 'Gema Statement', color: '#A94E74', secondary: '#E8C26D', variant: 'statement', tags: ['bold', 'glam'], unlockLevel: 2, cost: 65 },

  // Pendientes
  { id: 'earrings-pearl', category: 'earrings', name: 'Aretes Perla', color: '#F4EAE3', secondary: '#C9A465', variant: 'pearls', tags: ['classic', 'romantic', 'bridal'], unlockLevel: 1 },
  { id: 'earrings-hoops', category: 'earrings', name: 'Argollas Oro', color: '#D0A75B', secondary: '#9C763B', variant: 'hoops', tags: ['glam', 'fresh'], unlockLevel: 1 },
  { id: 'earrings-drops', category: 'earrings', name: 'Gotas de Cristal', color: '#D7E6EE', secondary: '#A8C2D0', variant: 'drops', tags: ['elegant', 'bridal', 'glam'], unlockLevel: 2 },
  { id: 'earrings-stars', category: 'earrings', name: 'Estrellas', color: '#E2C98C', secondary: '#B99750', variant: 'stars', tags: ['romantic', 'editorial'], unlockLevel: 2, cost: 50 },

  // Bolsos
  { id: 'bag-clutch', category: 'bag', name: 'Clutch Perla', color: '#F0E4DE', secondary: '#C9A465', variant: 'clutch', tags: ['classic', 'romantic', 'bridal'], unlockLevel: 1 },
  { id: 'bag-mini', category: 'bag', name: 'Mini Bag Rosa', color: '#DE9FB4', secondary: '#B86E86', variant: 'mini', tags: ['feminine', 'romantic'], unlockLevel: 1 },
  { id: 'bag-tote', category: 'bag', name: 'Tote Champagne', color: '#D8B98C', secondary: '#B39163', variant: 'tote', tags: ['casual', 'elegant'], unlockLevel: 2 },
  { id: 'bag-jewel', category: 'bag', name: 'Caja Joya', color: '#A982C0', secondary: '#E2C98C', variant: 'box', tags: ['glam', 'bold'], unlockLevel: 2, cost: 60 },

  // Coronas
  { id: 'crown-tiara', category: 'crown', name: 'Tiara de Cristal', color: '#E3D3A8', secondary: '#F6F1E6', variant: 'tiara', tags: ['bridal', 'glam'], unlockLevel: 2 },
  { id: 'crown-floral', category: 'crown', name: 'Corona Floral', color: '#E9B7C3', secondary: '#9EB58A', variant: 'floral', tags: ['romantic', 'boho'], unlockLevel: 1 },
  { id: 'crown-gold', category: 'crown', name: 'Corona Dorada', color: '#D4AC57', secondary: '#F5DF9B', variant: 'crown', tags: ['glam', 'bold'], unlockLevel: 3, cost: 100 },
  { id: 'crown-veil', category: 'crown', name: 'Velo de Novia', color: '#F4EBE1', secondary: '#DCC8B7', variant: 'veil', tags: ['bridal', 'romantic'], unlockLevel: 3, cost: 140 },
];

export const WARDROBE_CATEGORIES: { id: WardrobeCategory; label: string }[] = [
  { id: 'dress', label: 'Vestidos' },
  { id: 'top', label: 'Blusas' },
  { id: 'skirt', label: 'Faldas' },
  { id: 'shoes', label: 'Zapatos' },
  { id: 'necklace', label: 'Collares' },
  { id: 'earrings', label: 'Pendientes' },
  { id: 'bag', label: 'Bolsos' },
  { id: 'crown', label: 'Coronas' },
];

export const CLIENTS: ClientDefinition[] = [
  {
    id: 'valentina',
    name: 'Valentina',
    level: 1,
    title: 'Cita de gala',
    brief: 'Quiero sorprender esta noche. Busco un look romántico, con ondas suaves y un rosa luminoso que se sienta muy mío.',
    quoteBefore: 'Ay, no sé ni por dónde empezar. Mi cabello necesita cariño y mi piel está apagada…',
    quoteAfter: '¡Me veo como en una película! Es exactamente la versión de mí que quería encontrar.',
    skinTone: 'ivory',
    hairColor: 'chestnut',
    hairstyle: 'waves',
    robeColor: ROBE_COLORS[0],
    reward: 120,
    preferences: {
      tags: ['romantic', 'feminine', 'classic'],
      styleNotes: ['Ondas suaves', 'Rosa y champagne', 'Perlas y brillo'],
      hairColorIds: ['chestnut', 'caramel', 'rose', 'honey'],
      hairstyleIds: ['waves', 'hollywood', 'braid'],
      lipstickIds: ['rose', 'pink', 'nude', 'peach'],
      wardrobeIds: ['dress-rose', 'dress-lilac', 'top-corset', 'skirt-pleated', 'shoes-nude', 'necklace-pearl', 'earrings-pearl', 'bag-mini', 'crown-floral'],
    },
  },
  {
    id: 'camila',
    name: 'Camila',
    level: 2,
    title: 'Editorial audaz',
    brief: 'Hoy quiero romper el molde. Dame un look editorial, con delineado gráfico, labios intensos y un vestido que se robé la cámara.',
    quoteBefore: 'Necesito un cambio que grite “portada”. Nada de looks tímidos para mí.',
    quoteAfter: 'Sí. Esto es moda. Cada detalle tiene intención y me siento increíblemente poderosa.',
    skinTone: 'honey',
    hairColor: 'black',
    hairstyle: 'bob',
    robeColor: ROBE_COLORS[1],
    reward: 150,
    preferences: {
      tags: ['editorial', 'bold', 'glam'],
      styleNotes: ['Corte moderno', 'Labios berry', 'Editorial en negro'],
      hairColorIds: ['black', 'burgundy', 'lilac', 'copper'],
      hairstyleIds: ['bob', 'pixie', 'hollywood'],
      lipstickIds: ['berry', 'red', 'wine', 'fuchsia'],
      wardrobeIds: ['dress-black', 'dress-red', 'top-blazer', 'skirt-pencil', 'shoes-boots', 'shoes-red', 'necklace-choker', 'earrings-stars', 'bag-jewel', 'crown-gold'],
    },
  },
  {
    id: 'isabella',
    name: 'Isabella',
    level: 3,
    title: 'Ensueño nupcial',
    brief: 'Es un día muy especial. Sueño con un recogido elegante, piel luminosa y un look nupcial suave, de esos que se recuerdan para siempre.',
    quoteBefore: 'Quiero emocionarme cuando me vea al espejo. Algo delicado, pero inolvidable.',
    quoteAfter: 'Se me escapa una lágrima… me siento radiante, serena y profundamente yo. Gracias.',
    skinTone: 'porcelain',
    hairColor: 'honey',
    hairstyle: 'bun',
    robeColor: ROBE_COLORS[2],
    reward: 180,
    preferences: {
      tags: ['bridal', 'romantic', 'elegant'],
      styleNotes: ['Recogido de novia', 'Nude luminoso', 'Cristales y perlas'],
      hairColorIds: ['honey', 'platinum', 'chestnut', 'caramel'],
      hairstyleIds: ['bun', 'braid', 'hollywood', 'waves'],
      lipstickIds: ['nude', 'rose', 'peach', 'brown'],
      wardrobeIds: ['dress-white', 'dress-lilac', 'top-silk', 'skirt-tulle', 'shoes-gold', 'shoes-nude', 'necklace-pearl', 'earrings-drops', 'bag-clutch', 'crown-veil', 'crown-tiara'],
    },
  },
  {
    id: 'renata',
    name: 'Renata',
    level: 4,
    title: 'Noche de alfombra',
    brief: 'Dame drama, volumen y un rojo que se vea desde la otra acera. Quiero llegar a la alfombra y que todos se pregunten quién soy.',
    quoteBefore: 'Que esta noche nadie pueda dejar de mirarme. Confío en tu ojo.',
    quoteAfter: '¡Espectacular! Esto no es un cambio de look, es una declaración de intenciones.',
    skinTone: 'caramel',
    hairColor: 'espresso',
    hairstyle: 'curls',
    robeColor: ROBE_COLORS[3],
    reward: 220,
    preferences: {
      tags: ['glam', 'bold', 'feminine'],
      styleNotes: ['Volumen de estrella', 'Rojo alfombra', 'Oro y drama'],
      hairColorIds: ['espresso', 'burgundy', 'copper', 'black'],
      hairstyleIds: ['curls', 'hollywood', 'waves'],
      lipstickIds: ['red', 'berry', 'fuchsia', 'wine'],
      wardrobeIds: ['dress-red', 'dress-gold', 'top-corset', 'skirt-satin', 'shoes-red', 'shoes-gold', 'necklace-statement', 'earrings-hoops', 'bag-jewel', 'crown-gold'],
    },
  },
];

export const HAIR_STEPS: HairStep[] = ['wet', 'shampoo', 'massage', 'rinse', 'condition', 'dry', 'comb'];
export const FACIAL_STEPS: FacialStep[] = ['cleanse', 'scrub', 'extract', 'mask', 'maskRinse', 'moisturize'];

export const HAIR_STEP_INFO: Record<
  HairStep,
  { label: string; short: string; instruction: string; mode: 'hold' | 'move'; effect: 'water' | 'foam' | 'cream' | 'sparkle' | 'steam' | 'comb' }
> = {
  wet: {
    label: 'Mojar el cabello',
    short: 'Mojar',
    instruction: 'Mantén el rociador sobre el cabello para humedecerlo por completo.',
    mode: 'hold',
    effect: 'water',
  },
  shampoo: {
    label: 'Aplicar champú',
    short: 'Champú',
    instruction: 'Desliza la botella sobre el cabello para repartir la espuma.',
    mode: 'move',
    effect: 'foam',
  },
  massage: {
    label: 'Masajear y limpiar',
    short: 'Masaje',
    instruction: 'Haz movimientos circulares sobre el cuero cabelludo para activar la espuma.',
    mode: 'move',
    effect: 'foam',
  },
  rinse: {
    label: 'Enjuagar',
    short: 'Enjuagar',
    instruction: 'Mantén la ducha sobre el cabello hasta retirar toda la espuma.',
    mode: 'hold',
    effect: 'water',
  },
  condition: {
    label: 'Aplicar acondicionador',
    short: 'Acondicionar',
    instruction: 'Desliza el producto de medios a puntas para sellar la hidratación.',
    mode: 'move',
    effect: 'cream',
  },
  dry: {
    label: 'Secar con secador',
    short: 'Secar',
    instruction: 'Mueve el secador de arriba hacia abajo hasta secar el cabello.',
    mode: 'move',
    effect: 'steam',
  },
  comb: {
    label: 'Peinar',
    short: 'Peinar',
    instruction: 'Peina con trazos largos y descendentes para deshacer los nudos.',
    mode: 'move',
    effect: 'comb',
  },
};

export const FACIAL_STEP_INFO: Record<
  FacialStep,
  { label: string; short: string; instruction: string; mode: 'hold' | 'move' | 'tap'; effect: 'foam' | 'cream' | 'water' | 'sparkle' | 'petal' }
> = {
  cleanse: {
    label: 'Limpiar el rostro',
    short: 'Limpiar',
    instruction: 'Desliza la esponja de limpieza por el rostro para retirar las impurezas.',
    mode: 'move',
    effect: 'foam',
  },
  scrub: {
    label: 'Exfoliar',
    short: 'Exfoliar',
    instruction: 'Haz pequeños círculos con el exfoliante para renovar la piel.',
    mode: 'move',
    effect: 'cream',
  },
  extract: {
    label: 'Eliminar imperfecciones',
    short: 'Imperfecciones',
    instruction: 'Toca cada punto rojo del rostro para tratarlo uno a uno.',
    mode: 'tap',
    effect: 'sparkle',
  },
  mask: {
    label: 'Aplicar mascarilla',
    short: 'Mascarilla',
    instruction: 'Elige una mascarilla y pincela el rostro hasta cubrirlo por completo.',
    mode: 'move',
    effect: 'cream',
  },
  maskRinse: {
    label: 'Retirar mascarilla',
    short: 'Retirar',
    instruction: 'Pasa la esponja húmeda por el rostro hasta retirar la mascarilla.',
    mode: 'hold',
    effect: 'water',
  },
  moisturize: {
    label: 'Hidratar y preparar',
    short: 'Hidratar',
    instruction: 'Da toquecitos suaves por el rostro para sellar la hidratación.',
    mode: 'tap',
    effect: 'petal',
  },
};

export const BLEMISH_POINTS = [
  { id: 'b1', x: 0.455, y: 0.207, size: 4.4 },
  { id: 'b2', x: 0.548, y: 0.262, size: 3.8 },
  { id: 'b3', x: 0.407, y: 0.298, size: 4.2 },
  { id: 'b4', x: 0.594, y: 0.31, size: 3.6 },
  { id: 'b5', x: 0.517, y: 0.365, size: 4.6 },
];

export const INITIAL_FACE: FaceProgress = {
  cleanse: 0,
  scrub: 0,
  extract: 0,
  mask: 0,
  maskRinse: 0,
  moisturize: 0,
  removedBlemishes: [],
  maskId: 'rose',
};

export const INITIAL_HAIR: Record<HairStep, number> = {
  wet: 0,
  shampoo: 0,
  massage: 0,
  rinse: 0,
  condition: 0,
  dry: 0,
  comb: 0,
};

export const CLEAN_TREATMENT = {
  hair: { wet: 100, shampoo: 100, massage: 100, rinse: 100, condition: 100, dry: 100, comb: 100 },
  face: {
    cleanse: 100,
    scrub: 100,
    extract: 100,
    mask: 0,
    maskRinse: 100,
    moisturize: 100,
    removedBlemishes: BLEMISH_POINTS.map((point) => point.id),
    maskId: 'rose',
  },
};

export const BASE_LOOK = {
  eyeshadow: null,
  eyeliner: 'none',
  mascara: 'none',
  lipstick: null,
  lipFinish: 'matte' as const,
  blush: null,
  faceDetail: 'none' as const,
  outfitType: 'separates' as const,
  dress: null,
  top: null,
  skirt: null,
  shoes: null,
  necklace: null,
  earrings: null,
  bag: null,
  crown: null,
};

export const getSkinTone = (id: string) => SKIN_TONES.find((tone) => tone.id === id) ?? SKIN_TONES[1];
export const getHairColor = (id: string) => HAIR_COLORS.find((color) => color.id === id) ?? HAIR_COLORS[2];
export const getHairStyle = (id: string) => HAIRSTYLES.find((style) => style.id === id) ?? HAIRSTYLES[0];
export const getMakeup = (id: string | null, pool: MakeupOption[]) => pool.find((option) => option.id === id) ?? null;
export const getWardrobeItem = (id: string | null) =>
  id ? WARDROBE_ITEMS.find((item) => item.id === id) ?? null : null;

export const itemsForCategory = (category: WardrobeCategory) =>
  WARDROBE_ITEMS.filter((item) => item.category === category);

export const allItemTags = (ids: (string | null)[]) =>
  ids
    .map((id) => getWardrobeItem(id)?.tags ?? [])
    .flat()
    .filter((tag, index, tags) => tags.indexOf(tag) === index);
