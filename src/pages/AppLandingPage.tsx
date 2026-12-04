import { useCallback, useEffect, useState } from 'react';
import { getAppDownloadUrl, isLocalDevelopmentUrl } from '../config/appLinks';

type LandingState = {
  title: string;
  description: string;
  downloadUrl?: string;
  loading: boolean;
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
  const [state, setState] = useState<LandingState>({
    title: 'Preparando tu descarga',
    description: 'Estamos comprobando que el APK esté disponible.',
    loading: true,
  });

  const checkDownload = useCallback(async () => {
    if (isAppleMobile()) {
      setState({
        title: 'Disponible para Android',
        description: 'La aplicación móvil está disponible solo para Android. Puedes seguir usando la tienda desde este celular.',
        loading: false,
      });
      return;
    }

    if (!isAndroidMobile()) {
      setState({
        title: 'Aplicación María Deluxe',
        description: 'Escanea este código con un celular Android para descargar la aplicación.',
        loading: false,
      });
      return;
    }

    const destination = getAppDownloadUrl('android');
    if (!destination) {
      setState({
        title: 'APK no disponible',
        description: 'Todavía no hay una aplicación Android publicada para descargar.',
        loading: false,
      });
      return;
    }

    try {
      const url = new URL(destination, window.location.origin);
      const localDevelopment = url.origin === window.location.origin && isLocalDevelopmentUrl(url.href);
      if (url.protocol !== 'https:' && !localDevelopment) {
        throw new Error('download-insecure-url');
      }
      if (url.origin !== window.location.origin &&
          url.hostname.toLowerCase() !== 'play.google.com' &&
          !url.pathname.toLowerCase().endsWith('.apk')) {
        throw new Error('android-not-installer-link');
      }

      if (url.origin === window.location.origin) {
        const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        if (!response.ok) throw new Error(`download-http-${response.status}`);
        const contentType = response.headers.get('content-type')?.split(';')[0];
        if (contentType && ![
          'application/vnd.android.package-archive',
          'application/octet-stream',
        ].includes(contentType)) {
          throw new Error('download-not-apk');
        }
      }

      setState({
        title: 'Tu aplicación está lista',
        description: 'Pulsa el botón para descargar el APK. Al terminar, ábrelo desde Descargas para instalar María Deluxe.',
        downloadUrl: url.href,
        loading: false,
      });
    } catch (error) {
      let description = 'No pudimos comprobar la descarga. Revisa tu conexión e inténtalo de nuevo.';
      let title = 'No se pudo comprobar el APK';
      if (error instanceof Error && error.message.startsWith('download-http-')) {
        const status = error.message.replace('download-http-', '');
        title = 'Aplicación no disponible';
        description = `El servidor respondió con el error ${status}; no se inició ninguna descarga.`;
      } else if (error instanceof Error && error.message === 'download-not-apk') {
        title = 'Archivo de instalación no válido';
        description = 'El servidor no devolvió un APK instalable. No se inició ninguna descarga.';
      } else if (error instanceof Error && error.message === 'download-insecure-url') {
        title = 'Enlace no seguro';
        description = 'La descarga necesita una dirección HTTPS válida.';
      } else if (error instanceof Error && error.message === 'android-not-installer-link') {
        title = 'Enlace de descarga no válido';
        description = 'Configura un enlace HTTPS al APK publicado o a Google Play.';
      }
      setState({ title, description, loading: false });
    }
  }, []);

  useEffect(() => {
    void checkDownload();
  }, [checkDownload]);

  return (
    <main className="flex min-h-[100svh] w-full items-center justify-center bg-[#FCF9F5] px-5 py-10 text-[#1D181A]">
      <section className="w-full max-w-md rounded-[32px] border border-[#C9A465]/35 bg-white/90 px-7 py-10 text-center shadow-[0_24px_70px_-36px_rgba(29,24,26,0.32)] sm:px-10">
        <img
          src="/assets/md-logo.png"
          alt="María Deluxe"
          className="mx-auto h-20 w-auto object-contain"
        />
        <p className="mt-5 text-[10px] font-semibold tracking-[0.28em] text-[#9C763B] uppercase">
          Belleza que resalta tu esencia
        </p>
        <h1 className="mt-4 font-serif-editorial text-3xl font-semibold leading-tight">
          {state.title}
        </h1>
        <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-relaxed text-[#6C5D62]" role="status" aria-live="polite">
          {state.description}
        </p>
        {state.loading ? (
          <div className="mx-auto mt-8 h-1.5 w-40 overflow-hidden rounded-full bg-[#F1E8EE]">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#9456A2]" />
          </div>
        ) : (
          <div className="mt-8 flex flex-col justify-center gap-3">
            {state.downloadUrl && (
              <a
                href={state.downloadUrl}
                download={state.downloadUrl.startsWith(window.location.origin) ? 'maria-deluxe.apk' : undefined}
                className="rounded-full bg-[#9456A2] px-6 py-4 text-sm font-semibold tracking-[0.12em] text-white uppercase transition hover:bg-[#784387] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#9456A2]"
              >
                Descargar APK
              </a>
            )}
            <a
              href="/"
              className="rounded-full border border-[#E7DCE2] px-6 py-3 text-sm font-medium text-[#6C5D62] transition hover:bg-[#FCF9F5]"
            >
              Abrir tienda web
            </a>
            {!state.downloadUrl && state.title !== 'Disponible para Android' && (
              <button
                type="button"
                onClick={() => void checkDownload()}
                className="rounded-full px-6 py-3 text-sm font-medium text-[#9456A2] underline underline-offset-4"
              >
                Reintentar
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
