import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCosmeticModel } from './cosmeticModels';
import { useWebGLSupport } from './useWebGLSupport';

gsap.registerPlugin(ScrollTrigger);

interface Hero3DCanvasProps {
  activeColor?: string;
  scrollProgress?: number;
}

export default function Hero3DCanvas({
  activeColor = '#E88CB4',
  scrollProgress = 0,
}: Hero3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(scrollProgress);
  const colorablesRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const { supported, reducedMotion } = useWebGLSupport();

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const nextColor = new THREE.Color(activeColor);
    colorablesRef.current.forEach((mat) => {
      mat.color.copy(nextColor);
    });
  }, [activeColor]);

  useEffect(() => {
    if (!supported || !containerRef.current) return;
    const container = containerRef.current;
    const gsapState = { reveal: reducedMotion ? 1 : 0, scrollDepth: 0, scrollTilt: 0, hover: 0 };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0.35, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Iluminación editorial cálida + acentos oro rosa
    const keyLight = new THREE.DirectionalLight('#FFF7F0', 2.6);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#F7DCE4', 2.0);
    rimLight.position.set(-5.5, 3.5, -3.5);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight('#E4CBA0', 1.2, 18);
    warmFill.position.set(2.5, -1.5, 3.5);
    scene.add(warmFill);

    const bounceLight = new THREE.PointLight('#FFFDFC', 0.7, 12);
    bounceLight.position.set(-1.5, -2.5, 4);
    scene.add(bounceLight);

    // Pedestal sutil de piedra travertino/marfil flotante
    const pedestalGeo = new THREE.CylinderGeometry(1.45, 1.55, 0.22, 96);
    const pedestalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F5EDE4'),
      roughness: 0.32,
      metalness: 0.03,
      clearcoat: 0.35,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.9,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -1.42;
    scene.add(pedestal);

    const pedestalGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.47, 0.018, 24, 96),
      new THREE.MeshPhysicalMaterial({ color: '#D4AF6A', metalness: 1, roughness: 0.18, clearcoat: 0.4, envMapIntensity: 1.3 })
    );
    pedestalGoldRing.rotation.x = Math.PI / 2;
    pedestalGoldRing.position.y = -1.31;
    scene.add(pedestalGoldRing);

    // Modelo principal: Esmalte destapado giratorio María Deluxe
    const { group: heroPolish, colorableMaterials, floatingParts } = buildCosmeticModel(
      'nail_polish',
      activeColor,
      true
    );
    heroPolish.scale.setScalar(1.12);
    heroPolish.position.y = -0.15;
    scene.add(heroPolish);
    colorablesRef.current = colorableMaterials;
    const floatingPartBase = floatingParts.map((part) => ({
      position: part.position.clone(),
      rotationZ: part.rotation.z,
    }));

    // Partículas doradas delicadas
    const particleCount = 42;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 6.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#D4AF6A',
      size: 0.055,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onPointerEnter = () => {
      if (reducedMotion) return;
      gsap.to(gsapState, { hover: 1, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
    };
    const onPointerLeave = () => {
      gsap.to(gsapState, { hover: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(pointerRef.current, { x: 0, y: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const baseScale = 1.12;
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(
          gsapState,
          { reveal: 0 },
          { reveal: 1, duration: 1.35, ease: 'power3.out', delay: 0.15 },
        );
      }
      ScrollTrigger.create({
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.1,
        onUpdate: (self) => {
          const p = self.progress;
          gsapState.scrollDepth = p;
          gsapState.scrollTilt = (p - 0.5) * 0.45;
        },
      });
    }, container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const spinSpeed = reducedMotion ? 0.08 : 0.3;
      const reveal = gsapState.reveal;
      const hover = gsapState.hover;
      const scrollP = Math.max(scrollRef.current, gsapState.scrollDepth * 0.7);

      const targetRotY = t * spinSpeed + pointerRef.current.x * 0.45 + scrollP * 1.1 + hover * 0.18;
      const targetRotX = pointerRef.current.y * 0.16 - scrollP * 0.18 + gsapState.scrollTilt * 0.12;

      heroPolish.rotation.y += (targetRotY - heroPolish.rotation.y) * 0.05;
      heroPolish.rotation.x += (targetRotX - heroPolish.rotation.x) * 0.05;
      heroPolish.position.y = -0.15 + (1 - reveal) * -0.22 + Math.sin(t * 1.1) * (reducedMotion ? 0.01 : 0.045);
      heroPolish.position.z = (1 - reveal) * -0.35 + hover * 0.08;
      const s = baseScale * (0.94 + reveal * 0.06 + hover * 0.015);
      heroPolish.scale.setScalar(s);

      pedestal.material.opacity = 0.55 + reveal * 0.45;
      pedestal.material.transparent = true;
      pedestalGoldRing.material.opacity = 0.55 + reveal * 0.45;
      pedestalGoldRing.material.transparent = true;

      floatingParts.forEach((part, idx) => {
        const base = floatingPartBase[idx];
        part.position.y = base.position.y + Math.sin(t * 1.4 + idx) * 0.035;
        part.rotation.z = base.rotationZ + Math.sin(t * 0.7 + idx) * 0.035;
      });

      particles.rotation.y = t * 0.025;
      particles.position.y = Math.sin(t * 0.35) * 0.04;
      camera.position.z = 6.2 + scrollP * 0.55 - hover * 0.12;
      camera.position.y = 0.35 + scrollP * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      ctx.revert();
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      pmrem.dispose();
      const textures = new Set<THREE.Texture>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value instanceof THREE.Texture) textures.add(value);
            });
            material.dispose();
          });
        }
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [supported, reducedMotion]);

  if (!supported) {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-8">
        <img
          src="/images/products/nails-manicure.jpg"
          alt="Manicure junto al modelo 3D MD"
          className="h-[420px] w-full max-w-md rounded-3xl object-cover shadow-2xl"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[400px] cursor-grab active:cursor-grabbing"
      aria-label="Modelo 3D interactivo de esmalte destapado María Deluxe"
    />
  );
}
