import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCosmeticModel } from './cosmeticModels';
import { useWebGLSupport } from './useWebGLSupport';

interface LipstickScrollStageProps {
  /** Progreso 0–1 de la sección fijada (scroll scrubbing). */
  progress: MotionValue<number>;
  /** Tono activo del labial. */
  activeColor: string;
}

/**
 * Escenario 3D de labial María Deluxe.
 * El scroll controla el giro, el acercamiento de cámara y el tono de la bala.
 */
export default function LipstickScrollStage({
  progress,
  activeColor,
}: LipstickScrollStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const colorRef = useRef(activeColor);
  const { supported, reducedMotion } = useWebGLSupport();

  useEffect(() => {
    progressRef.current = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const unsubscribe = progress.on('change', (value) => {
      progressRef.current = THREE.MathUtils.clamp(value, 0, 1);
    });
    return unsubscribe;
  }, [progress]);

  useEffect(() => {
    colorRef.current = activeColor;
  }, [activeColor]);

  useEffect(() => {
    if (!supported || !containerRef.current) return;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 0.2, 6.6);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const keyLight = new THREE.DirectionalLight('#FFF5EC', 2.3);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#F7DCE4', 1.9);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight('#E4CBA0', 1.5, 18);
    warmFill.position.set(2, -2, 4);
    scene.add(warmFill);

    // Base / pedestal editorial
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.66, 0.22, 64),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#221B1E'),
        roughness: 0.35,
        metalness: 0.35,
        clearcoat: 0.4,
      })
    );
    pedestal.position.y = -1.52;
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.018, 16, 72),
      new THREE.MeshStandardMaterial({ color: '#D4AF6A', metalness: 0.95, roughness: 0.2 })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -1.39;
    scene.add(pedestalRing);

    const { group, colorableMaterials, floatingParts } = buildCosmeticModel(
      'lipstick',
      colorRef.current,
      true
    );
    group.scale.setScalar(1.12);
    group.position.y = 0.08;
    scene.add(group);

    const bulletMaterial = colorableMaterials[0];
    const targetColor = new THREE.Color(colorRef.current);
    const floatingBase = floatingParts.map((part) => ({
      position: part.position.clone(),
      rotationZ: part.rotation.z,
    }));

    // Partículas doradas flotantes
    const particleCount = 54;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: '#D4AF6A',
        size: 0.045,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      })
    );
    scene.add(particles);

    const onResize = () => {
      const width = container.clientWidth;
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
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

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const p = progressRef.current;

      // Giro y vaivén guiados por scroll
      const spin = reducedMotion ? 0 : p * Math.PI * 2.4;
      group.rotation.y = -0.5 + spin;
      group.rotation.z = Math.sin(p * Math.PI) * -0.07;
      group.rotation.x = 0.02 + Math.sin(p * Math.PI * 2) * 0.06;
      group.position.y = 0.08;

      camera.position.z = 6.6 - Math.sin(p * Math.PI) * 1.0;
      camera.position.y = 0.2 + Math.cos(p * Math.PI) * 0.14;
      camera.lookAt(0, 0.05, 0);

      // Transición suave del tono de la bala
      targetColor.set(colorRef.current);
      bulletMaterial.color.lerp(targetColor, reducedMotion ? 1 : 0.14);

      floatingParts.forEach((part, index) => {
        const base = floatingBase[index];
        part.position.y =
          base.position.y + (reducedMotion ? 0 : Math.sin(t * 1.4 + index) * 0.045);
        part.rotation.z =
          base.rotationZ + (reducedMotion ? 0 : Math.sin(t * 0.9 + index) * 0.05);
      });

      particles.rotation.y = t * (reducedMotion ? 0 : 0.05);
      particles.rotation.x = reducedMotion ? 0 : Math.sin(t * 0.12) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material?.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [supported, reducedMotion]);

  if (!supported) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/lipsticks-collection.jpg"
          alt="Colección de labiales María Deluxe"
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171214] via-transparent to-[#171214]/50" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Labial María Deluxe en 3D que gira y cambia de tono con el scroll"
    />
  );
}
