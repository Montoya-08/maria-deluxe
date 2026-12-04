import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCosmeticModel } from './cosmeticModels';
import type { CategoryShowcaseModel } from './categoryShowcaseModels';
import { useWebGLSupport } from './useWebGLSupport';

gsap.registerPlugin(ScrollTrigger);

interface Category3DShowcaseProps {
  categories: CategoryShowcaseModel[];
  hiddenCategory: string | null;
  onReady: (ready: boolean) => void;
}

export default function Category3DShowcase({
  categories,
  hiddenCategory,
  onReady,
}: Category3DShowcaseProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const hiddenCategoryRef = useRef<string | null>(hiddenCategory);
  const renderPreviewsRef = useRef<(() => void) | null>(null);
  const { supported, reducedMotion } = useWebGLSupport();

  useEffect(() => {
    hiddenCategoryRef.current = hiddenCategory;
    renderPreviewsRef.current?.();
  }, [hiddenCategory]);

  useEffect(() => {
    const host = hostRef.current;
    const grid = host?.parentElement;
    if (!supported || !host || !grid) {
      onReady(false);
      return;
    }

    const previews = Array.from(
      grid.querySelectorAll<HTMLDivElement>('[data-category-preview]')
    );
    if (previews.length === 0) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0.6, 0.7, 5.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'h-full w-full';
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environment = pmrem.fromScene(roomEnvironment, 0.04);
    scene.environment = environment.texture;
    roomEnvironment.dispose();

    const keyLight = new THREE.DirectionalLight('#FFF7F0', 2.3);
    keyLight.position.set(3.5, 5.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#F7DCE4', 1.5);
    fillLight.position.set(-4.5, 2.5, -3.5);
    scene.add(fillLight);

    const accentLight = new THREE.PointLight('#E4CBA0', 0.65, 12);
    accentLight.position.set(1.2, -1.2, 3);
    scene.add(accentLight);

    const modelGroups = new Map<string, THREE.Group>();
    const modelBaseY = new Map<string, number>();
    categories.forEach((category) => {
      const { group } = buildCosmeticModel(
        category.type,
        category.shade,
        category.separateParts
      );
      group.name = category.name;
      group.scale.setScalar(reducedMotion ? 1 : 0.94);
      modelGroups.set(category.name, group);
      modelBaseY.set(category.name, group.position.y);
      scene.add(group);
    });
    const initialRotations = new Map<string, number>();
    modelGroups.forEach((group, name) => {
      initialRotations.set(name, group.rotation.y);
    });
    const revealState = { value: reducedMotion ? 1 : 0, scroll: 0 };
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.to(revealState, { value: 1, duration: 1.2, ease: 'power3.out', stagger: 0 });
      }
      ScrollTrigger.create({
        trigger: grid,
        start: 'top 85%',
        end: 'bottom 20%',
        scrub: 1,
        onUpdate: (self) => {
          revealState.scroll = (self.progress - 0.5) * 0.22;
        },
      });
    }, grid);

    let hasRendered = false;
    const renderPreviews = () => {
      const bounds = host.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;

      renderer.setSize(bounds.width, bounds.height, false);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, bounds.width, bounds.height);
      renderer.clear(true, true, true);
      renderer.setScissorTest(true);

      previews.forEach((preview) => {
        const area = preview.getBoundingClientRect();
        const width = area.width;
        const height = area.height;
        const x = area.left - bounds.left;
        const y = bounds.bottom - area.bottom;
        const categoryName = preview.dataset.categoryPreview || '';
        const group = modelGroups.get(categoryName);

        if (!group || width <= 0 || height <= 0) return;
        if (categoryName === hiddenCategoryRef.current) return;

        modelGroups.forEach((model) => {
          model.visible = model === group;
        });
        camera.aspect = area.width / area.height;
        camera.updateProjectionMatrix();
        renderer.setViewport(x, y, width, height);
        renderer.setScissor(x, y, width, height);
        renderer.render(scene, camera);
      });

      renderer.setScissorTest(false);
      if (!hasRendered) {
        hasRendered = true;
        onReady(true);
      }
    };
    renderPreviewsRef.current = renderPreviews;

    const resizeObserver = new ResizeObserver(renderPreviews);
    resizeObserver.observe(grid);
    window.addEventListener('resize', renderPreviews);
    renderPreviews();

    let isVisible = false;
    let frameId = 0;
    let lastFrameTime = 0;
    const clock = new THREE.Clock();
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    visibilityObserver.observe(grid);

    const animate = (time: number) => {
      frameId = requestAnimationFrame(animate);
      if (!isVisible || document.visibilityState === 'hidden' || time - lastFrameTime < 1000 / 30) {
        return;
      }

      lastFrameTime = time;
      const t = clock.getElapsedTime();
      const reveal = revealState.value;
      modelGroups.forEach((group, name) => {
        const baseY = modelBaseY.get(name) || 0;
        const baseRot = initialRotations.get(name) || 0;
        group.rotation.y = baseRot + (reducedMotion ? 0 : t * 0.35);
        group.rotation.x = reducedMotion ? 0 : revealState.scroll * 0.25;
        group.position.y = baseY + (1 - reveal) * -0.16 + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.02);
        const s = (reducedMotion ? 1 : 0.94) + reveal * (reducedMotion ? 0 : 0.06);
        group.scale.setScalar(s);
      });
      renderPreviews();
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      ctx.revert();
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', renderPreviews);
      renderPreviewsRef.current = null;
      environment.dispose();
      pmrem.dispose();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) textures.add(value);
          });
          material.dispose();
        });
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [categories, onReady, reducedMotion, supported]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
    />
  );
}
