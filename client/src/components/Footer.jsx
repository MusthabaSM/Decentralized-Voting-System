import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row gap-3 items-center justify-between text-sm opacity-70">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-brand-cyan" />
          <span>Secure VoteChain - Hardware-Integrated Blockchain Voting</span>
        </div>
        <div>© {new Date().getFullYear()} Department of IT - Sona College</div>
      </div>
    </footer>
  );
}
