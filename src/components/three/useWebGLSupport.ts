import { useEffect, useState } from 'react';

export function useWebGLSupport(): { supported: boolean; reducedMotion: boolean } {
  const [supported, setSupported] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);

    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      // Verificar también capacidad básica para dispositivos muy limitados
      const cores = navigator.hardwareConcurrency || 4;
      setSupported(Boolean(gl) && cores >= 2);
    } catch {
      setSupported(false);
    }

    return () => mq.removeEventListener('change', onChange);
  }, []);

  return { supported, reducedMotion };
}
