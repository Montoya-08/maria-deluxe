import { motion, AnimatePresence } from 'framer-motion';

interface LuxuryLoaderProps {
  visible: boolean;
}

export default function LuxuryLoader({ visible }: LuxuryLoaderProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FCF9F5]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-5 flex h-24 w-28 items-center justify-center">
              <img
                src="/assets/md-logo.png"
                alt="María Deluxe"
                className="h-20 w-auto object-contain mix-blend-multiply"
              />
            </div>
            <p className="font-serif-editorial text-2xl tracking-[0.28em] text-[#1D181A] uppercase">
              María Deluxe
            </p>
            <p className="mt-1 text-[11px] tracking-[0.35em] text-[#9C763B] uppercase">
              Belleza que resalta tu esencia
            </p>
            <div className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-[#EBD5C8]">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.05, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#C9A465] to-transparent"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
