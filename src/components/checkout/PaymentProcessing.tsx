import { motion } from 'framer-motion';
import { Check, Loader2, LockKeyhole } from 'lucide-react';
import { formatCop } from '../../utils/format';

interface PaymentProcessingProps {
  amountCop: number;
  methodLabel: string;
  steps: string[];
  progress: number;
}

export default function PaymentProcessing({
  amountCop,
  methodLabel,
  steps,
  progress,
}: PaymentProcessingProps) {
  const percent = Math.min(100, ((progress + 1) / steps.length) * 100);
  const currentStep = steps[Math.min(progress, steps.length - 1)];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl rounded-[30px] border border-[#EBD5C8] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#F7DCE4]/60" />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#1D181A] text-[#E4CBA0]">
          <LockKeyhole className="h-7 w-7" />
        </span>
      </div>

      <p className="mt-6 text-xs font-semibold tracking-[0.24em] text-[#9C763B] uppercase">
        Procesando pago
      </p>
      <h1 className="font-serif-editorial mt-2 text-3xl font-semibold text-[#1D181A] sm:text-4xl">
        {formatCop(amountCop)} COP
      </h1>
      <p className="mt-1 text-sm text-[#6C5D62]">{methodLabel}</p>

      <div className="mt-7 overflow-hidden rounded-full bg-[#F5EDE4]">
        <motion.div
          className="h-2 rounded-full bg-gradient-to-r from-[#B56279] via-[#C9A465] to-[#E4CBA0]"
          initial={{ width: '8%' }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        />
      </div>

      <p aria-live="polite" className="mt-4 text-sm font-semibold text-[#1D181A]">
        {currentStep}
      </p>

      <ul className="mt-6 space-y-2.5 text-left">
        {steps.map((step, index) => {
          const done = index < progress;
          const active = index === progress;
          return (
            <li
              key={step}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                active ? 'bg-[#FFF5F7] text-[#1D181A]' : 'text-[#6C5D62]'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  done
                    ? 'border-[#226B45] bg-[#226B45] text-white'
                    : active
                      ? 'border-[#B56279] bg-white text-[#B56279]'
                      : 'border-[#EBD5C8] bg-[#FCF9F5] text-[#C5B6BB]'
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" />
                ) : active ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </span>
              <span className={done ? 'text-[#226B45]' : undefined}>{step}</span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-[#9A8A8F]">
        <LockKeyhole className="h-3 w-3" />
        No cierres ni actualices esta ventana mientras procesamos el pago.
      </p>
    </motion.div>
  );
}
