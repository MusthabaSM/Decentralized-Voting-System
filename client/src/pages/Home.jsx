import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Cpu,
  Lock,
  Activity,
  Network,
  ArrowRight,
  KeySquare,
} from "lucide-react";
import BlockchainBg from "../components/BlockchainBg.jsx";
import GlassCard from "../components/GlassCard.jsx";

const features = [
  { icon: <Lock />, title: "SHA-256 Encryption", desc: "Every vote is hashed and chained immutably." },
  { icon: <Cpu />, title: "Hardware Voting", desc: "Offline secure terminals with tamper detection." },
  { icon: <Network />, title: "Decentralized Ledger", desc: "Validated by smart-contract simulation." },
  { icon: <Activity />, title: "Live Transparency", desc: "Public turnout, sealed candidate totals." },
];

export default function Home() {
  return (
    <div>
      <section className="relative min-h-[78vh] flex items-center justify-center px-4 py-16 overflow-hidden">
        <BlockchainBg />
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 chip mb-6"
          >
            <ShieldCheck size={14} /> Institutional-grade election platform
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight"
          >
            Secure <span className="text-brand-cyan">VoteChain</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg md:text-xl opacity-80 max-w-2xl mx-auto"
          >
            Hardware-Integrated Blockchain Voting System - tamper-evident,
            verifiable, and built for department-level college elections.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-3 justify-center"
          >
            <Link to="/architecture" className="btn-primary">
              Explore Architecture <ArrowRight size={16} />
            </Link>
            <Link to="/results" className="btn-ghost">
              View Elections
            </Link>
            <Link to="/login" className="btn-ghost">
              <KeySquare size={16} /> Student Login
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((f, i) => (
          <GlassCard key={f.title} delay={i * 0.05}>
            <div className="text-brand-cyan mb-3">{f.icon}</div>
            <h3 className="font-semibold text-lg">{f.title}</h3>
            <p className="text-sm opacity-70 mt-1">{f.desc}</p>
          </GlassCard>
        ))}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 grid lg:grid-cols-2 gap-6">
        <GlassCard>
          <h2 className="text-2xl font-bold">Transparent. But sealed.</h2>
          <p className="opacity-75 mt-3">
            Anyone can verify turnout, transaction counts, and blockchain
            integrity in real time. But candidate-wise tallies stay encrypted
            until the election window officially closes - no early signals, no
            bandwagon effect.
          </p>
          <ul className="mt-4 space-y-2 text-sm opacity-80 list-disc list-inside">
            <li>Public: total votes, participation %, verified transactions</li>
            <li>Sealed: candidate-wise counts and the winner</li>
            <li>Automatic reveal after the configured end time</li>
          </ul>
        </GlassCard>
        <GlassCard>
          <h2 className="text-2xl font-bold">Built for your department</h2>
          <p className="opacity-75 mt-3">
            Voter roster is imported directly from your department CSV. Each
            student gets a unique voter ID and a SHA-256 blockchain identity.
            One register number, one vote, one block.
          </p>
          <ul className="mt-4 space-y-2 text-sm opacity-80 list-disc list-inside">
            <li>CSV-driven voter database</li>
            <li>JWT-secured login per student</li>
            <li>One-vote enforcement at three layers (DB, contract, chain)</li>
          </ul>
        </GlassCard>
      </section>
    </div>
  );
}
