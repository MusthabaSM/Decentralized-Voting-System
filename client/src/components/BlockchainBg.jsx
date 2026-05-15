import { motion } from "framer-motion";

// Decorative animated blockchain background - pure SVG/CSS, no canvas
export default function BlockchainBg() {
  const blocks = Array.from({ length: 7 }).map((_, i) => i);
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex items-center gap-4 opacity-30">
          {blocks.map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12, duration: 0.6 }}
              className="relative"
            >
              <div className="w-20 h-20 rounded-xl border border-brand-cyan/40 bg-brand-cyan/5 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.15)]" />
              {i < blocks.length - 1 && (
                <div className="absolute top-1/2 -right-4 w-4 h-px bg-brand-cyan/40" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
