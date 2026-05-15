import GlassCard from "../components/GlassCard.jsx";
import { BookOpen, Cpu, Network, ShieldCheck } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <BookOpen className="text-brand-cyan" /> About the Project
      </h1>
      <p className="opacity-75 mt-2">
        Secure VoteChain is a department-level college election system built to
        demonstrate how blockchain ledgers, smart-contract validation, and
        hardware-assisted offline voting can together produce an institution-grade,
        tamper-evident vote.
      </p>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <GlassCard>
          <ShieldCheck className="text-brand-cyan" />
          <h3 className="font-semibold mt-2">The problem</h3>
          <p className="text-sm opacity-80 mt-1">
            Paper ballots are tamper-resistant but slow and opaque. Pure-software
            online voting is fast but trivially tampered with on a compromised
            machine. We want both: speed of digital, immutability of paper.
          </p>
        </GlassCard>
        <GlassCard>
          <Network className="text-brand-cyan" />
          <h3 className="font-semibold mt-2">Our approach</h3>
          <p className="text-sm opacity-80 mt-1">
            Each vote becomes a SHA-256-hashed transaction sealed inside a
            mined block. The chain is publicly auditable; candidate identities
            are masked so observers can verify integrity without learning who
            is winning until the election ends.
          </p>
        </GlassCard>
        <GlassCard>
          <Cpu className="text-brand-cyan" />
          <h3 className="font-semibold mt-2">Hardware integration</h3>
          <p className="text-sm opacity-80 mt-1">
            A dedicated voting terminal signs each vote inside a secure element
            and stores it offline until a deferred synchronization window. A
            tamper-detection module invalidates the device if the seal is
            broken.
          </p>
        </GlassCard>
        <GlassCard>
          <BookOpen className="text-brand-cyan" />
          <h3 className="font-semibold mt-2">Academic scope</h3>
          <p className="text-sm opacity-80 mt-1">
            This implementation targets a single department. The voter roster
            is imported from the official CSV roll. Default credentials are
            issued; production deployments should rotate passwords and pair
            voter IDs with biometric or smartcard factors.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
