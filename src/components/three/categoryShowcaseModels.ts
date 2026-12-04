import type { Model3DType } from '../../types';

export interface CategoryShowcaseModel {
  name: string;
  description: string;
  type: Model3DType;
  shade: string;
  separateParts: boolean;
  productSeparateParts?: boolean;
  catalogCategory: string;
  categorySlugs: string[];
}

export const CATEGORY_SHOWCASES: CategoryShowcaseModel[] = [
  {
    name: 'Maquillaje',
    description: 'Color y estilo para realzar tu esencia en cada ocasión.',
    type: 'lipstick',
    shade: '#D68989',
    separateParts: true,
    catalogCategory: 'maquillaje',
    categorySlugs: [
      'labiales',
      'bases',
      'correctores',
      'polvos',
      'rubores',
      'sombras',
      'mascaras-de-pestanas',
      'iluminadores',
    ],
  },
  {
    name: 'Accesorios',
    description: 'Herramientas y detalles que acompañan tu rutina de belleza.',
    type: 'brush',
    shade: '#D9A7B4',
    separateParts: false,
    catalogCategory: 'accesorios',
    categorySlugs: ['brochas-y-accesorios'],
  },
  {
    name: 'Capilares',
    description: 'Cuida y estiliza tu cabello con tus productos favoritos.',
    type: 'hair_bottle',
    shade: '#C58A7E',
    separateParts: false,
    catalogCategory: 'capilares',
    categorySlugs: ['cabello'],
  },
  {
    name: 'Skin Care',
    description: 'Encuentra esenciales para limpiar, hidratar y cuidar tu piel.',
    type: 'serum',
    shade: '#E8C6A7',
    separateParts: true,
    catalogCategory: 'skin-care',
    categorySlugs: ['skincare'],
  },
  {
    name: 'Corporales',
    description: 'Un momento de cuidado diario para la piel de tu cuerpo.',
    type: 'cream_jar',
    shade: '#E7B7A9',
    separateParts: true,
    catalogCategory: 'corporales',
    categorySlugs: ['corporales'],
  },
  {
    name: 'Bloqueadores',
    description: 'Protección solar para sumar a tu rutina diaria.',
    type: 'perfume',
    shade: '#EFA66C',
    separateParts: false,
    catalogCategory: 'bloqueadores',
    categorySlugs: ['bloqueadores'],
  },
  {
    name: 'Uñas',
    description: 'Color, brillo y cuidado para completar tu estilo.',
    type: 'nail_polish',
    shade: '#D65F8A',
    separateParts: true,
    productSeparateParts: false,
    catalogCategory: 'unas',
    categorySlugs: ['unas'],
  },
  {
    name: 'Niños',
    description: 'Productos para acompañar el cuidado de los más pequeños.',
    type: 'hair_bottle',
    shade: '#91B8D8',
    separateParts: false,
    catalogCategory: 'ninos',
    categorySlugs: ['ninos'],
  },
];

export function getCategoryShowcaseModel(categorySlug: string) {
  return CATEGORY_SHOWCASES.find((category) => category.categorySlugs.includes(categorySlug));
}
