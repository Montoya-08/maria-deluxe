import { useEffect, useState } from 'react';
import { getAppDownloadUrl, isLocalDevelopmentUrl } from '../config/appLinks';

type DownloadPlatform = 'android' | 'ios';
type LandingMessage = {
  title: string;
  description: string;
};

function isAppleMobile(): boolean {
  const userAgent = navigator.userAgent;
  return /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isAndroidMobile(): boolean {
  return /Android/i.test(navigator.userAgent) &&
    (/Mobile/i.test(navigator.userAgent) || navigator.maxTouchPoints > 0);
}


export default function AppLandingPage() {
  const [message, setMessage] = useState<LandingMessage | null>(null);

  useEffect(() => {
    let cancelled = false;

    const showMessage = (title: string, description: string) => {
      if (!cancelled) setMessage({ title, description });
    };

    const checkAndOpenDownload = async (
      platform: DownloadPlatform,
      destination: string
    ) => {
      try {
        const url = new URL(destination, window.location.origin);
        const isHttps = url.protocol === 'https:';
        const localDevelopment =
          url.origin === window.location.origin &&
          isLocalDevelopmentUrl(url.href);

        if (!isHttps && !localDevelopment) {
          throw new Error('download-insecure-url');
        }

        if (
          platform === 'ios' &&
          !['apps.apple.com', 'testflight.apple.com'].includes(url.hostname.toLowerCase())
        ) {
          throw new Error('ios-not-store-link');
        }

        if (
          platform === 'android' &&
          url.origin !== window.location.origin &&
          url.hostname.toLowerCase() !== 'play.google.com' &&
          !url.pathname.toLowerCase().endsWith('.apk')
        ) {
          throw new Error('android-not-installer-link');
        }

        if (url.origin === window.location.origin) {
          const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
          if (!response.ok) {
            throw new Error(`download-http-${response.status}`);
          }

          const contentType = response.headers.get('content-type')?.split(';')[0];
          if (
            platform === 'android' &&
            contentType &&
            ![
              'application/vnd.android.package-archive',
              'application/octet-stream',
            ].includes(contentType)
          ) {
            throw new Error('download-not-apk');
          }
        }

        if (!cancelled) window.location.replace(url.href);
      } catch (error) {
        if (cancelled) return;

        if (error instanceof Error && error.message.startsWith('download-http-')) {
          const statusCode = error.message.replace('download-http-', '');
          showMessage(
            'Aplicación no disponible',
            `El servidor no encontró un instalador publicado (HTTP ${statusCode}). No se ha generado ni descargado ningún archivo.`
          );
          return;
        }

        if (error instanceof Error && error.message === 'download-not-apk') {
          showMessage(
            'Archivo de instalación no válido',
            'El servidor no devolvió un APK. La aplicación no se ha descargado; inténtalo más tarde.'
          );
          return;
        }

        if (error instanceof Error && error.message === 'ios-not-store-link') {
          showMessage(
            'Enlace iOS no válido',
            'El QR necesita un enlace publicado de App Store o TestFlight. Un archivo IPA directo no se puede instalar desde Safari.'
          );
          return;
        }

        if (
          error instanceof Error &&
          ['download-insecure-url', 'android-not-installer-link'].includes(error.message)
        ) {
          showMessage(
            'Enlace de descarga no válido',
            'Configura una dirección HTTPS del APK publicado o de Google Play. No se inició ninguna descarga.'
          );
          return;
        }

        showMessage(
          platform === 'ios' ? 'No se pudo abrir la aplicación' : 'No se pudo conectar',
          platform === 'ios'
            ? 'No se pudo acceder al enlace de distribución de Apple. Comprueba tu conexión e inténtalo de nuevo.'
            : 'No se pudo comprobar el instalador en el servidor. Comprueba tu conexión e inténtalo de nuevo.'
        );
      }
    };

    if (isAppleMobile()) {
      const destination = getAppDownloadUrl('ios');
      if (destination) {
        void checkAndOpenDownload('ios', destination);
      } else {
        showMessage(
          'Solo Android',
          'La aplicación móvil está disponible solo para Android. En iPhone puedes continuar usando la tienda web.'
        );
      }
    } else if (isAndroidMobile()) {
      const destination = getAppDownloadUrl('android');
      if (destination) {
        void checkAndOpenDownload('android', destination);
      } else {
        showMessage(
          'Aplicación Android no publicada',
          'Todavía no hay un APK de Android disponible para descargar.'
        );
      }
    } else {
      window.location.replace('/');
    }

    return () => {
      cancelled = true;
    };
  }, []);

  if (!message) {
    return (
      <p className="sr-only" role="status" aria-live="polite">
        Comprobando la disponibilidad de la aplicación…
      </p>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 items-center px-5 py-14 sm:px-8">
      <div className="w-full rounded-[28px] border border-[#C9A465]/35 bg-[#FCF9F5] p-7 text-center shadow-[0_28px_65px_-30px_rgba(0,0,0,0.35)] sm:p-10">
        <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9C763B] uppercase">
          App María Deluxe
        </p>
        <h1 className="mt-3 font-serif-editorial text-3xl font-semibold text-[#1D181A]">
          {message.title}
        </h1>
        <p className="mx-auto mt-3 max-w-[48ch] text-sm leading-relaxed text-[#5C4E53]" role="alert">
          {message.description}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full border border-[#C9A465]/50 px-5 py-2.5 text-sm font-medium text-[#765A2D] transition hover:bg-[#F5EDE4]"
          >
            Reintentar
          </button>
          <a
            href="/"
            className="rounded-full bg-[#1D181A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5C4E53]"
          >
            Abrir tienda web
          </a>
        </div>
      </div>
    </section>
  );
}
