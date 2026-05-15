import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  LoaderCircle,
  Search,
  ShieldCheck,
  Vote as VoteIcon,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import api from "../api/client.js";
import GlassCard from "../components/GlassCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function CastVote() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [election, setElection] = useState(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/elections/${electionId}`);
        setElection(data);
        if (data.myVote?.voted) {
          setError("You have already voted in this election.");
        }
      } catch (err) {
        setError("Could not load election");
      }
    })();
  }, [electionId]);

  const filtered =
    election?.candidates?.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.section || "").toLowerCase().includes(search.toLowerCase())
    ) || [];

  const submit = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post("/votes/cast", {
        electionId,
        candidateId: selected,
      });
      setReceipt(data);
      // Per-election only — no global hasVoted flag. The election detail
      // endpoint (myVote) is the source of truth on the next page load.
    } catch (err) {
      setError(err.response?.data?.error || "Vote failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <GlassCard>
            <div className="flex flex-col items-center text-center">
              <CheckCircle2 size={56} className="text-emerald-400" />
              <h1 className="font-serif text-3xl font-semibold mt-3">
                Ballot Recorded
              </h1>
              <p className="opacity-80 mt-1">
                Your encrypted vote has been committed to the blockchain.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-8">
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-xs opacity-60 uppercase tracking-wider">Transaction Hash</div>
                <div className="hash mt-1">{receipt.transactionHash}</div>
                <div className="text-xs opacity-60 mt-4">Block Number</div>
                <div className="font-mono mt-1">#{receipt.blockIndex}</div>
                <div className="text-xs opacity-60 mt-4">Block Hash</div>
                <div className="hash mt-1">{receipt.blockHash}</div>
                <div className="text-xs opacity-60 mt-4">Timestamp</div>
                <div className="font-mono mt-1 text-sm">
                  {new Date(receipt.timestamp).toLocaleString()}
                </div>
                <div className="mt-4 chip">
                  <ShieldCheck size={14} /> Verified on-chain
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 flex flex-col items-center justify-center">
                <div className="text-xs opacity-60 uppercase tracking-wider mb-3">
                  QR Receipt
                </div>
                <div className="bg-white p-3 rounded-lg">
                  <QRCodeSVG value={receipt.transactionHash} size={160} />
                </div>
                <div className="text-xs opacity-60 mt-3">
                  Scan to verify on the explorer
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-2 justify-center">
              <button className="btn-primary" onClick={() => navigate("/explorer")}>
                Open Explorer
              </button>
              <button className="btn-ghost" onClick={() => navigate("/dashboard")}>
                Back to Dashboard
              </button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="kicker">Secure VoteChain · Cast Ballot</div>
      <h1 className="headline mt-1">{election?.title || "Cast Vote"}</h1>
      <p className="text-sm text-slate-300/80 mt-2 max-w-2xl">
        Select one candidate. Your ballot is hashed, signed, and committed to
        the blockchain as a single immutable block. You may vote exactly once
        in this election.
      </p>

      <div className="mt-6 flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
          />
          <input
            className="input pl-9"
            placeholder="Search candidates…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="badge badge-verified">
          {election?.candidates?.length || 0} candidates
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {filtered.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelected(c.id)}
            className={`text-left glass p-5 transition border-2 ${
              selected === c.id
                ? "!border-brand-cyan ring-2 ring-brand-cyan/30"
                : "!border-transparent"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-cyan/15 grid place-items-center text-brand-cyan font-bold text-xl">
                {c.name?.[0] || "?"}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs opacity-70">
                  {c.department}-{c.section} · {c.position}
                </div>
                <p className="text-sm opacity-80 mt-2">{c.manifesto}</p>
              </div>
              {selected === c.id && (
                <CheckCircle2 className="text-brand-cyan" />
              )}
            </div>
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-ghost" onClick={() => navigate("/dashboard")}>
          Cancel
        </button>
        <button
          className="btn-primary"
          disabled={!selected || submitting || election?.myVote?.voted}
          onClick={submit}
        >
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" size={16} /> Signing & mining
              block...
            </>
          ) : (
            <>
              <VoteIcon size={16} /> Confirm & Cast Vote
            </>
          )}
        </button>
      </div>
    </div>
  );
}
