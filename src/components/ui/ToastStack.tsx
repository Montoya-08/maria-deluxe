import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function ToastStack() {
  const { toasts } = useStore();

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[90] flex flex-col gap-2.5 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#C9A465]/30 bg-[#1D181A] px-4 py-3 text-sm text-[#FCF9F5] shadow-xl backdrop-blur-md"
          >
            {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E4CBA0]" />}
            {toast.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0 text-[#F3B0C3]" />}
            {toast.type === 'info' && <Sparkles className="h-4 w-4 shrink-0 text-[#F7DCE4]" />}
            <span className="font-medium">{toast.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
