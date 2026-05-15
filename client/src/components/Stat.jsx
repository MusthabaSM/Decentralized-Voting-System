import { motion } from "framer-motion";

export default function Stat({ icon, label, value, hint, accent = "cyan" }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="stat group relative overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider opacity-60">{label}</span>
        <span className={`text-brand-${accent}`}>{icon}</span>
      </div>
      <div className="text-3xl font-bold mt-1">{value}</div>
      {hint && <div className="text-xs opacity-60 mt-1">{hint}</div>}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-brand-cyan/10 blur-2xl group-hover:bg-brand-cyan/20 transition" />
    </motion.div>
  );
}
