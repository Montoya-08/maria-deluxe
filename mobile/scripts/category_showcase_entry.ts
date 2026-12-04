import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CATEGORY_SHOWCASES } from '../../src/components/three/categoryShowcaseModels';
import { buildCosmeticModel } from '../../src/components/three/cosmeticModels';

Object.assign(window, {
  MDCategoryShowcase: {
    THREE,
    RoomEnvironment,
    categories: CATEGORY_SHOWCASES,
    buildCosmeticModel,
  },
});
