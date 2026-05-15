import GlassCard from "../components/GlassCard.jsx";
import {
  ShieldCheck,
  Database,
  Lock,
  FileSignature,
  ScanSearch,
  Cpu,
  HardDrive,
  Network,
} from "lucide-react";

const cards = [
  {
    icon: <ShieldCheck />,
    title: "Blockchain Verification",
    desc: "Every block is mined with a SHA-256 proof-of-work and linked to its predecessor by hash. Replays and reorderings are detected instantly.",
  },
  {
    icon: <Database />,
    title: "Immutable Ledger",
    desc: "Vote blocks cannot be edited after insertion - any change breaks the hash chain on the next validation pass.",
  },
  {
    icon: <Lock />,
    title: "SHA-256 Encryption",
    desc: "Voter identity, candidate selection, and block payloads are hashed before persistence. PII never appears on-chain.",
  },
  {
    icon: <FileSignature />,
    title: "Smart Contract Validation",
    desc: "Eligibility, double-vote prevention, and chain integrity are enforced as a contract before any block is created.",
  },
  {
    icon: <ScanSearch />,
    title: "Tamper Detection",
    desc: "The validator recomputes every block hash on demand. A single mismatch flags the chain as TAMPERED on the admin dashboard.",
  },
  {
    icon: <HardDrive />,
    title: "Offline Secure Storage",
    desc: "Hardware terminals encrypt and store votes locally even without network. Sync runs as a deferred batch into the blockchain.",
  },
  {
    icon: <Network />,
    title: "Decentralized Verification",
    desc: "Any observer can replay the chain. The same input always produces the same hash, so consensus is just arithmetic.",
  },
  {
    icon: <Cpu />,
    title: "Hardware Security Integration",
    desc: "Per-terminal secure elements sign votes with non-exportable keys. A broken seal disables the device.",
  },
];

export default function Security() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <ShieldCheck className="text-brand-cyan" /> Security Features
      </h1>
      <p className="opacity-75 mt-2 max-w-3xl">
        Defense-in-depth across cryptography, smart-contract logic, and dedicated
        hardware. Every layer is independently auditable.
      </p>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {cards.map((c) => (
          <GlassCard key={c.title}>
            <div className="text-brand-cyan">{c.icon}</div>
            <h3 className="font-semibold mt-2">{c.title}</h3>
            <p className="text-sm opacity-80 mt-1">{c.desc}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
