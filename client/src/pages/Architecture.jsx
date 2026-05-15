import { motion } from "framer-motion";
import {
  User,
  ShieldCheck,
  Cpu,
  KeyRound,
  HardDrive,
  ScanSearch,
  RefreshCcw,
  Network,
  FileSignature,
  Boxes,
} from "lucide-react";
import GlassCard from "../components/GlassCard.jsx";

const nodes = [
  { icon: <User />, title: "Voter", desc: "Department student authenticated by JWT." },
  { icon: <ShieldCheck />, title: "Election Authority", desc: "Verifies eligibility from the CSV-imported roster." },
  { icon: <Cpu />, title: "Hardware Voting Terminal", desc: "Dedicated device with a tamper-resistant enclosure." },
  { icon: <KeyRound />, title: "Secure Element", desc: "Per-device key signs each ballot with a non-exportable key." },
  { icon: <HardDrive />, title: "Encrypted Offline Storage", desc: "Vote sealed locally until a sync window opens." },
  { icon: <ScanSearch />, title: "Tamper Detection", desc: "Physical seal break disables the terminal." },
  { icon: <RefreshCcw />, title: "Deferred Synchronization", desc: "Batches encrypted ballots into the chain." },
  { icon: <Network />, title: "Blockchain Network", desc: "SHA-256 PoW with linked previous-hash references." },
  { icon: <FileSignature />, title: "Smart Contract Validator", desc: "Eligibility + double-vote + chain integrity gates." },
  { icon: <Boxes />, title: "Consensus & Block Confirmation", desc: "Block sealed; receipt + Tx hash returned to the voter." },
];

export default function Architecture() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">System Architecture</h1>
      <p className="opacity-75 mt-2">
        A linear, auditable pipeline from voter to confirmed block. Every stage
        has an explicit security guarantee.
      </p>

      <div className="mt-8 space-y-3">
        {nodes.map((n, i) => (
          <motion.div
            key={n.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <GlassCard className="!p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/15 grid place-items-center text-brand-cyan">
                  {n.icon}
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{n.title}</div>
                  <div className="text-sm opacity-75">{n.desc}</div>
                </div>
                <div className="font-mono text-xs opacity-50">step {i + 1}</div>
              </div>
            </GlassCard>
            {i < nodes.length - 1 && (
              <div className="flex justify-center my-1">
                <div className="w-px h-6 bg-brand-cyan/40" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <GlassCard className="mt-10">
        <h2 className="font-semibold text-lg">Why offline-first?</h2>
        <p className="text-sm opacity-80 mt-1">
          Campus networks fail, get throttled, or are deliberately disrupted on
          polling days. By signing and storing each ballot inside a secure
          element <em>before</em> any network reaches it, a ballot survives an
          outage and an attacker can't influence it in flight. Deferred
          synchronization then batches the encrypted ballots into the blockchain
          when the network returns - no ballot is lost and no ballot is
          mutable.
        </p>
      </GlassCard>
    </div>
  );
}
