import { Check } from 'lucide-react';

const STEPS = ['Entrega', 'Pago', 'Confirmación'];

export default function CheckoutStepper({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex items-center gap-2 rounded-2xl border border-[#EBD5C8] bg-white px-4 py-4 shadow-xs sm:gap-3 sm:px-6">
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2 last:flex-none sm:gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                done
                  ? 'border-[#226B45] bg-[#226B45] text-white'
                  : active
                    ? 'border-[#1D181A] bg-[#1D181A] text-white'
                    : 'border-[#EBD5C8] bg-[#FCF9F5] text-[#9A8A8F]'
              }`}
              aria-current={active ? 'step' : undefined}
            >
              {done ? <Check className="h-4 w-4" /> : index + 1}
            </span>
            <span
              className={`truncate text-[11px] font-semibold tracking-[0.14em] uppercase sm:text-xs ${
                active ? 'text-[#1D181A]' : done ? 'text-[#226B45]' : 'text-[#9A8A8F]'
              }`}
            >
              {label}
            </span>
            {index < STEPS.length - 1 && (
              <span
                className={`hidden h-px flex-1 sm:block ${
                  done ? 'bg-[#226B45]/40' : 'bg-[#EBD5C8]'
                }`}
              />
            )}
            {index < STEPS.length - 1 && <span className="flex-1 sm:hidden" />}
          </li>
        );
      })}
    </ol>
  );
}
