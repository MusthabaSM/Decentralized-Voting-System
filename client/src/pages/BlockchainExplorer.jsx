import { useEffect, useState } from "react";
import { Boxes, ShieldCheck, ShieldAlert, RefreshCw } from "lucide-react";
import api from "../api/client.js";
import GlassCard from "../components/GlassCard.jsx";
import Stat from "../components/Stat.jsx";

const short = (h) => (h ? `${h.slice(0, 12)}…${h.slice(-8)}` : "");

export default function BlockchainExplorer() {
  const [blocks, setBlocks] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: b }, { data: s }] = await Promise.all([
        api.get("/blockchain/blocks?limit=100"),
        api.get("/blockchain/status"),
      ]);
      setBlocks(b);
      setStatus(s);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, []);

  const filtered = blocks.filter((b) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      b.hash.includes(q) ||
      b.previousHash.includes(q) ||
      String(b.index) === q ||
      (b.data?.transactionHash || "").includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Boxes className="text-brand-cyan" /> Blockchain Explorer
          </h1>
          <p className="opacity-70 text-sm mt-1">
            Every vote is sealed in an immutable block. Candidate identities are
            masked - the explorer cannot reveal who received the vote until the
            election ends.
          </p>
        </div>
        <button className="btn-ghost" onClick={load}>
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <Stat icon={<Boxes size={18} />} label="Total Blocks" value={status?.totalBlocks ?? 0} />
        <Stat
          icon={<ShieldCheck size={18} />}
          label="Verified Transactions"
          value={status?.verifiedTransactions ?? 0}
        />
        <Stat
          icon={status?.integrity?.valid ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
          label="Chain Integrity"
          value={status?.integrity?.valid ? "VERIFIED" : "TAMPERED"}
          hint={
            status?.integrity?.valid
              ? "All hashes recomputed and matched"
              : `Invalid block #${status?.integrity?.invalidIndex}`
          }
        />
        <Stat
          icon={<Boxes size={18} />}
          label="Latest Block"
          value={status?.latest ? `#${status.latest.index}` : "-"}
          hint={status?.latest ? new Date(status.latest.timestamp).toLocaleTimeString() : ""}
        />
      </div>

      <div className="mt-6">
        <input
          className="input max-w-md"
          placeholder="Search by hash, index, or transaction hash..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mt-4 space-y-2">
        {filtered.map((b) => (
          <GlassCard key={b.index} className="!p-4">
            <div className="flex flex-col lg:flex-row gap-2 lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-cyan/15 grid place-items-center text-brand-cyan font-bold">
                  #{b.index}
                </div>
                <div>
                  <div className="text-xs opacity-60">Block Hash</div>
                  <div className="hash">{short(b.hash)}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <div>
                  <div className="text-xs opacity-60">Previous</div>
                  <div className="hash">{short(b.previousHash)}</div>
                </div>
                <div>
                  <div className="text-xs opacity-60">Tx Hash</div>
                  <div className="hash">
                    {b.data?.type === "vote" ? short(b.data.transactionHash) : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs opacity-60">Time</div>
                  <div className="font-mono text-xs">
                    {new Date(b.timestamp).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs opacity-60">Status</div>
                  <span className="chip">
                    <ShieldCheck size={12} /> Verified
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
        {!loading && filtered.length === 0 && (
          <GlassCard>
            <p className="opacity-70 text-sm">No blocks match your filter.</p>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
