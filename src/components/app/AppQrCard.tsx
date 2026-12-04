import { QRCodeSVG } from 'qrcode.react';
import { Smartphone } from 'lucide-react';
import { getMobileAppUrl } from '../../config/appLinks';

export default function AppQrCard() {
  const appUrl = getMobileAppUrl();

  return (
    <div className="w-full rounded-[28px] border border-[#C9A465]/35 bg-[#FCF9F5] p-6 shadow-[0_28px_65px_-30px_rgba(0,0,0,0.65)] sm:p-8">
      <div className="grid grid-cols-1 items-center gap-5 text-center sm:grid-cols-[232px_1fr] sm:gap-x-8 sm:gap-y-3 sm:text-left lg:grid-cols-1 lg:gap-5 lg:text-center">
        <div className="inline-flex items-center gap-2 justify-self-center rounded-full border border-[#C9A465]/40 bg-[#F5EDE4] px-3.5 py-1.5 text-[#9C763B] sm:col-start-2 sm:row-start-1 sm:self-end sm:justify-self-start lg:col-start-1 lg:row-start-1 lg:self-auto lg:justify-self-center">
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
            App María Deluxe
          </span>
        </div>

        <div
          role={appUrl ? 'img' : undefined}
          aria-label={appUrl ? 'Código QR para abrir María Deluxe en Android' : undefined}
          className="mx-auto block w-full max-w-[232px] rounded-2xl border border-[#EBD5C8] bg-white p-3.5 shadow-[0_18px_40px_-24px_rgba(29,24,26,0.4)] sm:col-start-1 sm:row-start-1 sm:row-span-2 lg:col-start-1 lg:row-start-2 lg:row-span-1 lg:max-w-[250px]"
        >
          {appUrl ? (
            <QRCodeSVG
              value={appUrl}
              size={512}
              level="H"
              marginSize={2}
              bgColor="#FFFFFF"
              fgColor="#1D181A"
              title="Acceso QR a María Deluxe para Android"
              className="h-auto w-full"
              imageSettings={{
                src: '/assets/md-logo.png',
                width: 96,
                height: 62,
                excavate: true,
              }}
            />
          ) : (
            <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl bg-[#FCF9F5] p-5 text-center text-xs leading-relaxed text-[#5C4E53]">
              <Smartphone className="h-8 w-8 text-[#9C763B]" />
              Configura una URL accesible desde el celular para habilitar el QR.
            </div>
          )}
        </div>

        <div className="sm:col-start-2 sm:row-start-2 sm:self-start lg:col-start-1 lg:row-start-3 lg:self-auto">
          <p className="font-serif-editorial text-2xl leading-tight font-semibold text-[#1D181A]">
            Escanea y abre María Deluxe
          </p>
          <p className="mx-auto mt-1.5 max-w-[34ch] text-xs leading-relaxed text-[#5C4E53] sm:mx-0 sm:text-[13px] lg:mx-auto">
            Aplicación móvil disponible solo para Android. Escanea el código desde un celular Android para descargar el APK.
          </p>
        </div>
      </div>
    </div>
  );
}
