import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, Sparkles } from 'lucide-react';
import type { Model3DType } from '../../types';
import { buildCosmeticModel } from './cosmeticModels';
import { getCategoryShowcaseModel } from './categoryShowcaseModels';
import { useWebGLSupport } from './useWebGLSupport';

gsap.registerPlugin(ScrollTrigger);

interface Product3DViewerProps {
  modelType: Model3DType;
  categorySlug: string;
  hexColor?: string;
  fallbackImage: string;
  productName: string;
  compact?: boolean;
}

export default function Product3DViewer({
  modelType,
  categorySlug,
  hexColor = '#E88CB4',
  fallbackImage,
  productName,
  compact = false,
}: Product3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorablesRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  const { supported, reducedMotion } = useWebGLSupport();
  const categoryModel = getCategoryShowcaseModel(categorySlug);
  const displayModelType = categoryModel?.type ?? modelType;
  const separateParts =
    categoryModel?.productSeparateParts ?? categoryModel?.separateParts ?? true;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const c = new THREE.Color(hexColor);
    colorablesRef.current.forEach((mat) => mat.color.copy(c));
  }, [hexColor]);

  useEffect(() => {
    if (!supported || !containerRef.current) return;
    const container = containerRef.current;
    const gsapState = { reveal: reducedMotion ? 1 : 0, hover: 0, scrollY: 0 };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      40
    );
    camera.position.set(0, 0.25, 9.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const keyLight = new THREE.DirectionalLight('#FFF7F0', 2.4);
    keyLight.position.set(3.5, 5.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#F7DCE4', 1.6);
    fillLight.position.set(-4.5, 2.5, -3.5);
    scene.add(fillLight);

    const accentLight = new THREE.PointLight('#E4CBA0', 0.8, 14);
    accentLight.position.set(1.5, -1.5, 3);
    scene.add(accentLight);

    const groundShadow = new THREE.Mesh(
      new THREE.CircleGeometry(1, 64),
      new THREE.MeshBasicMaterial({
        color: '#535657',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.set(0, -1.39, 0);
    groundShadow.scale.set(1.5, 0.65, 1);
    scene.add(groundShadow);

    const { group, colorableMaterials } = buildCosmeticModel(
      displayModelType,
      hexColor,
      separateParts
    );
    const modelBounds = new THREE.Box3().setFromObject(group);
    group.position.y = -1.375 - modelBounds.min.y;
    group.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    scene.add(group);
    colorablesRef.current = colorableMaterials;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 14;
    controls.autoRotate = autoRotateRef.current && !reducedMotion;
    controls.autoRotateSpeed = 0.65;
    controlsRef.current = controls;

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const onEnter = () => {
      if (reducedMotion) return;
      gsap.to(gsapState, { hover: 1, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
    };
    const onLeave = () => {
      gsap.to(gsapState, { hover: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
    };
    window.addEventListener('resize', onResize);
    container.addEventListener('pointerenter', onEnter);
    container.addEventListener('pointerleave', onLeave);

    let rafId = 0;
    const clock = new THREE.Clock();
    const baseY = group.position.y;
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(gsapState, { reveal: 0 }, { reveal: 1, duration: 1.1, ease: 'power3.out' });

        const presentation = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top 100px',
            end: 'top -100px',
            scrub: 0.8,
          },
        });
        presentation.fromTo(
          gsapState,
          { scrollY: -0.08 },
          { scrollY: 0.08, duration: 1, ease: 'none' },
          0
        );
      }
    }, container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const t = clock.getElapsedTime();
      const reveal = gsapState.reveal;
      const hover = gsapState.hover;
      group.position.y = baseY + (1 - reveal) * -0.18 + gsapState.scrollY + Math.sin(t * 1.1) * (reducedMotion ? 0.01 : 0.035);
      group.rotation.x += ((hover * 0.08 - group.rotation.x) * 0.04);
      group.rotation.z += ((hover * -0.04 - group.rotation.z) * 0.04);
      const s = 0.96 + reveal * 0.04 + hover * 0.018;
      group.scale.setScalar(s);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      ctx.revert();
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      const textures = new Set<THREE.Texture>();
      scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.geometry.dispose();
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) textures.add(value);
          });
          material.dispose();
        });
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [displayModelType, separateParts, supported, reducedMotion]);

  if (!supported) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#F5EDE4]">
        <img src={fallbackImage} alt={productName} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_center,_#E8EBEB_0%,_#D8DCDC_65%,_#C8CDCD_100%)]">
      <div
        ref={containerRef}
        className={`w-full cursor-grab active:cursor-grabbing ${compact ? 'h-64' : 'h-[420px] md:h-[500px]'}`}
        aria-label={`Vista 360° en 3D de ${productName}`}
      />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-[#C9A465]/30 bg-white/80 px-3 py-1 text-[11px] font-medium tracking-wider text-[#1D181A] uppercase backdrop-blur-md">
        <Sparkles className="h-3 w-3 text-[#C9A465]" />
        Modelo MD · Vista 3D · 360°
      </div>
      <div className="absolute right-3 bottom-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-[#1D181A]/15 bg-white/85 px-3 py-1.5 text-xs font-medium text-[#1D181A] shadow-sm backdrop-blur-md transition hover:bg-white"
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin text-[#B56279]' : ''}`} />
          {autoRotate ? 'Pausar giro' : 'Auto-girar'}
        </button>
      </div>
      <p className="pointer-events-none absolute bottom-3 left-3 hidden text-[11px] text-[#6C5D62] sm:block">
        Arrastra para rotar 360° · Scroll para acercar
      </p>
    </div>
  );
}
