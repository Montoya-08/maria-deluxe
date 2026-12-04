import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Model3DType } from '../../types';

function createMDMonogramTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = '#C9A465';
  ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MD', 256, 108);
  ctx.strokeStyle = 'rgba(201,164,101,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 168);
  ctx.lineTo(342, 168);
  ctx.stroke();
  ctx.fillStyle = '#D8BFA8';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('MARÍA DELUXE', 256, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface CosmeticSceneResult {
  group: THREE.Group;
  colorableMaterials: THREE.MeshPhysicalMaterial[];
  floatingParts: THREE.Object3D[];
  articulatedParts: CosmeticArticulatedPart[];
}

export interface CosmeticArticulatedPart {
  object: THREE.Object3D;
  assembledPosition: THREE.Vector3;
  assembledRotation: THREE.Euler;
  displayPosition: THREE.Vector3;
  displayRotation: THREE.Euler;
}

export function buildCosmeticModel(
  type: Model3DType,
  hexColor = '#E88CB4',
  uncapped = true
): CosmeticSceneResult {
  const root = new THREE.Group();
  const colorableMaterials: THREE.MeshPhysicalMaterial[] = [];
  const floatingParts: THREE.Object3D[] = [];
  const articulatedParts: CosmeticArticulatedPart[] = [];

  const articulatePart = (
    object: THREE.Object3D,
    assembledPosition: THREE.Vector3,
    assembledRotation = new THREE.Euler()
  ) => {
    articulatedParts.push({
      object,
      assembledPosition,
      assembledRotation,
      displayPosition: object.position.clone(),
      displayRotation: object.rotation.clone(),
    });
    floatingParts.push(object);
  };

  const shadeColor = new THREE.Color(hexColor);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D4AF6A'),
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.35,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.35,
  });

  const roseMatteMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#9A747D'),
    metalness: 0.16,
    roughness: 0.28,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.05,
  });

  const roseGlossMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#73545D'),
    metalness: 0.14,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    envMapIntensity: 1.35,
  });

  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    metalness: 0,
    roughness: 0.02,
    transmission: 0.96,
    thickness: 0.7,
    ior: 1.5,
    transparent: true,
    opacity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.6,
    attenuationColor: new THREE.Color('#FFFFFF'),
    attenuationDistance: 1.2,
  });

  const frostedPastelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F7DCE4'),
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.9,
  });

  const lacquerMat = new THREE.MeshPhysicalMaterial({
    color: shadeColor,
    metalness: 0.03,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.15,
    sheen: 0.15,
    sheenRoughness: 0.4,
    sheenColor: shadeColor.clone().lerp(new THREE.Color('#ffffff'), 0.25),
  });
  colorableMaterials.push(lacquerMat);

  const monogramTex = createMDMonogramTexture();
  const labelMat = new THREE.MeshBasicMaterial({
    map: monogramTex,
    transparent: true,
  });

  if (type === 'nail_polish') {
    // Frasco cuadrado elegante de vidrio grueso + laca interior + tapa destapada flotando
    const bottleGroup = new THREE.Group();

    const glassBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.55, 0.96), clearGlassMat);
    glassBody.position.y = -0.35;
    bottleGroup.add(glassBody);

    const innerLacquer = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.24, 0.72), lacquerMat);
    innerLacquer.position.y = -0.32;
    bottleGroup.add(innerLacquer);

    // Etiqueta frontal MD
    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), labelMat);
    labelPlane.position.set(0, -0.32, 0.49);
    bottleGroup.add(labelPlane);

    // Cuello de vidrio + rosca dorada
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.34, 32), clearGlassMat);
    neck.position.y = 0.56;
    bottleGroup.add(neck);

    const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.11, 32), goldMat);
    goldRing.position.y = 0.44;
    bottleGroup.add(goldRing);

    root.add(bottleGroup);

    // Tapa destapada flotante con pincel y gota de esmalte
    const capGroup = new THREE.Group();
    const capOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 1.05, 32), roseGlossMat);
    capGroup.add(capOuter);

    const capGoldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.09, 32), goldMat);
    capGoldBand.position.y = -0.45;
    capGroup.add(capGoldBand);

    const wandStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 16), roseMatteMat);
    wandStem.position.y = -0.82;
    capGroup.add(wandStem);

    const brushTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 16), lacquerMat);
    brushTip.rotation.x = Math.PI;
    brushTip.position.y = -1.26;
    capGroup.add(brushTip);

    // Gota brillante suspendida
    const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), lacquerMat);
    droplet.scale.set(0.85, 1.35, 0.85);
    droplet.position.y = -1.52;
    capGroup.add(droplet);

    if (uncapped) {
      capGroup.position.set(0.95, 1.28, 0.18);
      capGroup.rotation.z = -0.26;
      capGroup.rotation.x = 0.12;
      articulatePart(capGroup, new THREE.Vector3(0, 1.25, 0));
    } else {
      capGroup.position.set(0, 1.08, 0);
    }
    root.add(capGroup);
  } else if (type === 'lipstick') {
    // Estuche satinado redondeado + banda dorada + bala biselada.
    const baseTube = new THREE.Mesh(
      new RoundedBoxGeometry(0.78, 1.15, 0.74, 8, 0.12),
      roseMatteMat
    );
    baseTube.position.y = -0.75;
    root.add(baseTube);

    const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.37, 0.65, 36), goldMat);
    goldCollar.position.y = 0.08;
    root.add(goldCollar);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.03, 16, 36), goldMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = -0.18;
    root.add(goldRing);

    const bulletMat = new THREE.MeshPhysicalMaterial({
      color: shadeColor,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.25,
    });
    colorableMaterials.push(bulletMat);

    const bulletBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.82, 32), bulletMat);
    bulletBody.position.y = 0.72;
    root.add(bulletBody);

    // Punta biselada de labial
    const tipGeo = new THREE.CylinderGeometry(0.05, 0.28, 0.38, 32);
    const tipMesh = new THREE.Mesh(tipGeo, bulletMat);
    tipMesh.position.y = 1.24;
    tipMesh.rotation.z = 0.22;
    root.add(tipMesh);

    if (uncapped) {
      const cap = new THREE.Mesh(
        new RoundedBoxGeometry(0.82, 1.22, 0.76, 8, 0.12),
        roseGlossMat
      );
      cap.position.set(-1.28, -0.62, 0.12);
      cap.rotation.z = -0.02;
      articulatePart(cap, new THREE.Vector3(0, 0.8, 0));
      root.add(cap);
    }

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.28), labelMat);
    labelPlane.position.set(0, -0.75, 0.41);
    root.add(labelPlane);
  } else if (type === 'serum') {
    // Frasco gotero de vidrio esmerilado + pipeta dorada
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 1.45, 36), clearGlassMat);
    bottle.position.y = -0.35;
    root.add(bottle);

    const innerSerum = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.49, 1.18, 36), lacquerMat);
    innerSerum.position.y = -0.4;
    root.add(innerSerum);

    const dropperGroup = new THREE.Group();
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.32, 32), goldMat);
    dropperGroup.add(collar);

    const dropperBulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.28, 12, 24), frostedPastelMat);
    dropperBulb.position.y = 0.4;
    dropperGroup.add(dropperBulb);

    const pipette = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 0.72, 20),
      clearGlassMat
    );
    pipette.position.y = -0.48;
    dropperGroup.add(pipette);

    if (uncapped) {
      dropperGroup.position.set(0.88, 0.5, 0.12);
      dropperGroup.rotation.z = -0.16;
      articulatePart(dropperGroup, new THREE.Vector3(0, 0.52, 0));
    } else {
      dropperGroup.position.set(0, 0.52, 0);
    }
    root.add(dropperGroup);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.38), labelMat);
    labelPlane.position.set(0, -0.35, 0.59);
    root.add(labelPlane);

  } else if (type === 'compact') {
    // Polvo compacto o rubor abierto con espejo y polvo prensado
    const baseCase = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.05, 0.24, 48), roseGlossMat);
    baseCase.position.y = -0.45;
    root.add(baseCase);

    const goldBezel = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.035, 16, 48), goldMat);
    goldBezel.rotation.x = Math.PI / 2;
    goldBezel.position.y = -0.32;
    root.add(goldBezel);

    const pressedPowder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.86, 0.08, 48),
      new THREE.MeshPhysicalMaterial({
        color: shadeColor,
        roughness: 0.65,
        metalness: 0.04,
      })
    );
    colorableMaterials.push(pressedPowder.material as THREE.MeshPhysicalMaterial);
    pressedPowder.position.y = -0.32;
    root.add(pressedPowder);

    // Tapa bisagra abierta con espejo
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.32, -1.0);
    lidPivot.rotation.x = uncapped ? -1.92 : 0;

    const lidBody = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.14, 48), roseGlossMat);
    lidBody.position.set(0, 0, 1.0);
    lidPivot.add(lidBody);

    const mirror = new THREE.Mesh(
      new THREE.CircleGeometry(0.86, 48),
      new THREE.MeshStandardMaterial({ color: '#F5EFEA', metalness: 0.96, roughness: 0.04 })
    );
    mirror.rotation.x = Math.PI / 2;
    mirror.position.set(0, -0.075, 1.0);
    lidPivot.add(mirror);

    root.add(lidPivot);
    if (uncapped) {
      articulatePart(
        lidPivot,
        new THREE.Vector3(0, -0.32, -1.0),
        new THREE.Euler(0, 0, 0)
      );
    }
    root.rotation.x = 0.28;
  } else if (type === 'palette') {
    // Paleta de 9 sombras abierta
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.2, 2.05), roseGlossMat);
    base.position.y = -0.35;
    root.add(base);

    const paletteShades = [
      '#F5DFD6', '#E5B4AC', '#D88D89',
      '#E3C499', '#C88974', '#9A595D',
      '#D6B2A6', '#A76E67', '#5D363A',
    ];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const panFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), goldMat);
        panFrame.position.set((col - 1) * 0.6, -0.23, (row - 1) * 0.6);
        root.add(panFrame);

        const panColor = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.07, 0.45),
          new THREE.MeshPhysicalMaterial({
            color: paletteShades[row * 3 + col],
            roughness: (row + col) % 2 === 0 ? 0.65 : 0.25,
            metalness: (row + col) % 2 === 0 ? 0.02 : 0.35,
          })
        );
        panColor.position.set((col - 1) * 0.6, -0.22, (row - 1) * 0.6);
        root.add(panColor);
      }
    }

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.25, -1.02);
    lidPivot.rotation.x = uncapped ? -1.85 : 0;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 2.05), roseMatteMat);
    lid.position.set(0, 0, 1.02);
    lidPivot.add(lid);
    root.add(lidPivot);
    if (uncapped) {
      articulatePart(
        lidPivot,
        new THREE.Vector3(0, -0.25, -1.02),
        new THREE.Euler(0, 0, 0)
      );
    }

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), labelMat);
    labelPlane.position.set(0, -0.35, 1.04);
    root.add(labelPlane);
    root.rotation.x = 0.32;
  } else if (type === 'cream_jar') {
    const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.78, 0.92, 40), clearGlassMat);
    jarGlass.position.y = -0.25;
    root.add(jarGlass);

    const innerCream = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.76, 40), lacquerMat);
    innerCream.position.y = -0.25;
    root.add(innerCream);

    const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.08, 40), goldMat);
    goldRing.position.y = 0.24;
    root.add(goldRing);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.34, 40), roseGlossMat);
    lid.position.y = 0.45;
    if (uncapped) {
      lid.position.set(0.65, 0.85, 0.15);
      lid.rotation.z = -0.22;
      articulatePart(lid, new THREE.Vector3(0, 0.45, 0));
    }
    root.add(lid);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.42), labelMat);
    labelPlane.position.set(0, -0.25, 0.83);
    root.add(labelPlane);
  } else if (type === 'mascara') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.6, 32), roseGlossMat);
    tube.position.set(-0.35, -0.35, 0);
    root.add(tube);

    const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.12, 32), goldMat);
    goldBand.position.set(-0.35, 0.35, 0);
    root.add(goldBand);

    const wandGroup = new THREE.Group();
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.68, 32), roseMatteMat);
    cap.position.y = 0.72;
    wandGroup.add(cap);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 16), roseMatteMat);
    stem.position.y = 0.0;
    wandGroup.add(stem);
    const spoolie = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 20), roseGlossMat);
    spoolie.rotation.x = Math.PI;
    spoolie.position.y = -0.6;
    wandGroup.add(spoolie);
    wandGroup.position.set(0.45, 0.15, 0.1);
    wandGroup.rotation.z = -0.14;
    if (uncapped) {
      articulatePart(wandGroup, new THREE.Vector3(-0.35, 0.05, 0));
    }
    root.add(wandGroup);
  } else if (type === 'hair_bottle') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 1.78, 36), lacquerMat);
    body.position.y = -0.22;
    root.add(body);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lacquerMat);
    shoulder.position.y = 0.66;
    root.add(shoulder);

    const pumpGroup = new THREE.Group();
    const pumpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 24), roseGlossMat);
    pumpGroup.add(pumpBase);

    const pumpSpout = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.14), goldMat);
    pumpSpout.position.set(0.18, 0.17, 0);
    pumpGroup.add(pumpSpout);

    pumpGroup.position.set(0.8, 1.35, 0.1);
    pumpGroup.rotation.z = -0.18;
    if (uncapped) {
      articulatePart(pumpGroup, new THREE.Vector3(0, 1.25, 0));
    } else {
      pumpGroup.position.set(0, 1.25, 0);
      pumpGroup.rotation.z = 0;
    }
    root.add(pumpGroup);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.44), labelMat);
    labelPlane.position.set(0, -0.1, 0.62);
    root.add(labelPlane);
  } else if (type === 'brush') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 1.65, 24), lacquerMat);
    handle.position.y = -0.55;
    root.add(handle);

    const brushHead = new THREE.Group();
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.48, 24), goldMat);
    ferrule.position.y = 0.24;
    brushHead.add(ferrule);

    const bristles = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#F3DFD7', roughness: 0.85 })
    );
    bristles.scale.set(0.9, 1.4, 0.9);
    bristles.position.y = 0.79;
    brushHead.add(bristles);

    if (uncapped) {
      brushHead.position.set(0.76, 0.9, 0.12);
      brushHead.rotation.z = -0.32;
      articulatePart(brushHead, new THREE.Vector3(0, 0.26, 0));
    } else {
      brushHead.position.set(0, 0.26, 0);
    }
    root.add(brushHead);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.24), labelMat);
    labelPlane.position.set(0, -0.55, 0.13);
    root.add(labelPlane);
    root.rotation.z = -0.25;
  } else if (type === 'toothpaste') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 1.4, 32), frostedPastelMat);
    tube.position.y = -0.16;
    root.add(tube);

    const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 32), goldMat);
    baseCap.position.y = -0.94;
    root.add(baseCap);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.28, 24), frostedPastelMat);
    nozzle.position.y = 0.68;
    root.add(nozzle);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 24), roseGlossMat);
    if (uncapped) {
      cap.position.set(0.72, 0.98, 0.1);
      cap.rotation.z = -0.16;
      articulatePart(cap, new THREE.Vector3(0, 0.94, 0));
    } else {
      cap.position.y = 0.94;
    }
    root.add(cap);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.35), labelMat);
    labelPlane.position.set(0, -0.16, 0.55);
    root.add(labelPlane);
  } else {
    // perfume
    const glassFlacon = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 1.45, 8), clearGlassMat);
    glassFlacon.position.y = -0.2;
    root.add(glassFlacon);

    const essence = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 1.18, 8), lacquerMat);
    essence.position.y = -0.24;
    root.add(essence);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 28), goldMat);
    if (uncapped) {
      cap.position.set(0.82, 1.0, 0.12);
      cap.rotation.z = -0.2;
      articulatePart(cap, new THREE.Vector3(0, 0.88, 0));
    } else {
      cap.position.y = 0.62;
    }
    root.add(cap);

    const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.35), labelMat);
    labelPlane.position.set(0, -0.2, 0.69);
    root.add(labelPlane);
  }

  return { group: root, colorableMaterials, floatingParts, articulatedParts };
}
