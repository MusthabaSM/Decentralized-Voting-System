import { useEffect, useState } from "react";
import {
  Users,
  Vote as VoteIcon,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Database,
  RefreshCw,
  Lock,
} from "lucide-react";
import api from "../api/client.js";
import GlassCard from "../components/GlassCard.jsx";

const isoLocal = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [elections, setElections] = useState([]);
  const [voters, setVoters] = useState([]);
  const [voterQuery, setVoterQuery] = useState("");
  const [newElection, setNewElection] = useState({
    title: "",
    description: "",
    department: "IT",
    startTime: isoLocal(new Date()),
    endTime: isoLocal(new Date(Date.now() + 6 * 3600 * 1000)),
  });
  const [newCandidate, setNewCandidate] = useState({
    election: "",
    name: "",
    registerNumber: "",
    department: "IT",
    section: "A",
    manifesto: "",
    photoUrl: "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const reload = async () => {
    const [{ data: ov }, { data: el }] = await Promise.all([
      api.get("/admin/overview"),
      api.get("/elections"),
    ]);
    setOverview(ov);
    setElections(el);
  };

  const loadVoters = async (q = "") => {
    const { data } = await api.get(`/admin/voters${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setVoters(data);
  };

  useEffect(() => {
    reload();
    loadVoters();
  }, []);

  const createElection = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      await api.post("/elections", newElection);
      setMsg("Election scheduled. Its start and end times are now locked.");
      await reload();
    } catch (err) {
      setMsg(err?.response?.data?.error || "Failed to create election");
    } finally {
      setBusy(false);
    }
  };

  const addCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidate.election) return setMsg("Choose an election first");
    setBusy(true);
    try {
      await api.post("/candidates", newCandidate);
      setMsg("Candidate added");
      setNewCandidate({ ...newCandidate, name: "", registerNumber: "", manifesto: "" });
    } finally {
      setBusy(false);
    }
  };

  const reimport = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/admin/import-csv", {});
      setMsg(`CSV: ${data.inserted} inserted, ${data.skipped} existed`);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between">
        <div>
          <div className="kicker">Election Commission · Administration</div>
          <h1 className="headline mt-1">Admin Console</h1>
        </div>
        <button className="btn-ghost" onClick={reload}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Authority notice: time is the only lever after creation. */}
      <div className="mt-4 rounded-xl border border-brand-gold/30 bg-brand-gold/[0.06] px-4 py-3 text-sm text-amber-100 flex items-center gap-2">
        <Lock size={16} className="text-brand-gold" />
        <span>
          Schedules are immutable. Once an election is created, no operator —
          including this admin console — can pause, delete, release early, or
          alter its window. Time is the sole authority.
        </span>
      </div>

      {msg && (
        <div className="mt-3 text-sm bg-brand-cyan/10 border border-brand-cyan/30 text-brand-cyan rounded-lg px-3 py-2">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mt-6">
        <Metric icon={<Users size={16} />} label="Voters" value={overview?.totalVoters ?? 0} />
        <Metric icon={<VoteIcon size={16} />} label="Total Votes" value={overview?.votesCast ?? 0} />
        <Metric icon={<ShieldCheck size={16} />} label="Turnout" value={`${overview?.participation ?? 0}%`} />
        <Metric icon={<Database size={16} />} label="Blocks" value={overview?.totalBlocks ?? 0} />
        <Metric
          icon={<ShieldCheck size={16} />}
          label="Chain"
          value={overview?.blockchainStatus || "—"}
          hint={`${overview?.verifiedTransactions ?? 0} verified tx`}
        />
        <Metric
          icon={<AlertTriangle size={16} />}
          label="Tamper Alerts"
          value={overview?.tamperAlerts ?? 0}
          hint={overview?.invalidBlockIndex != null ? `block #${overview.invalidBlockIndex}` : "All clear"}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-8">
        <GlassCard>
          <h2 className="section-title">Schedule Election</h2>
          <p className="text-xs opacity-70 mt-1">
            Start and end times become immutable on save.
          </p>
          <form onSubmit={createElection} className="grid grid-cols-2 gap-3 mt-3">
            <input
              className="input col-span-2"
              placeholder="Title"
              value={newElection.title}
              onChange={(e) => setNewElection({ ...newElection, title: e.target.value })}
              required
            />
            <input
              className="input col-span-2"
              placeholder="Description"
              value={newElection.description}
              onChange={(e) => setNewElection({ ...newElection, description: e.target.value })}
            />
            <input
              className="input col-span-2"
              placeholder="Department"
              value={newElection.department}
              onChange={(e) => setNewElection({ ...newElection, department: e.target.value })}
            />
            <div>
              <label className="text-xs opacity-70">Start</label>
              <input
                type="datetime-local"
                className="input"
                value={newElection.startTime}
                onChange={(e) => setNewElection({ ...newElection, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs opacity-70">End</label>
              <input
                type="datetime-local"
                className="input"
                value={newElection.endTime}
                onChange={(e) => setNewElection({ ...newElection, endTime: e.target.value })}
              />
            </div>
            <button className="btn-primary col-span-2" disabled={busy}>
              <Plus size={16} /> Schedule Election
            </button>
          </form>
        </GlassCard>

        <GlassCard>
          <h2 className="section-title">Add Candidate</h2>
          <form onSubmit={addCandidate} className="grid grid-cols-2 gap-3 mt-3">
            <select
              className="input col-span-2"
              value={newCandidate.election}
              onChange={(e) => setNewCandidate({ ...newCandidate, election: e.target.value })}
              required
            >
              <option value="">Select election</option>
              {elections.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.title}
                </option>
              ))}
            </select>
            <input
              className="input"
              placeholder="Name"
              value={newCandidate.name}
              onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
              required
            />
            <input
              className="input"
              placeholder="Register Number"
              value={newCandidate.registerNumber}
              onChange={(e) =>
                setNewCandidate({ ...newCandidate, registerNumber: e.target.value })
              }
            />
            <input
              className="input"
              placeholder="Department"
              value={newCandidate.department}
              onChange={(e) => setNewCandidate({ ...newCandidate, department: e.target.value })}
            />
            <input
              className="input"
              placeholder="Section"
              value={newCandidate.section}
              onChange={(e) => setNewCandidate({ ...newCandidate, section: e.target.value })}
            />
            <input
              className="input col-span-2"
              placeholder="Photo URL (optional)"
              value={newCandidate.photoUrl}
              onChange={(e) => setNewCandidate({ ...newCandidate, photoUrl: e.target.value })}
            />
            <textarea
              className="input col-span-2"
              rows={2}
              placeholder="Manifesto"
              value={newCandidate.manifesto}
              onChange={(e) => setNewCandidate({ ...newCandidate, manifesto: e.target.value })}
            />
            <button className="btn-primary col-span-2" disabled={busy}>
              <Plus size={16} /> Add Candidate
            </button>
          </form>
        </GlassCard>
      </div>

      {/* Elections list — read-only schedule audit. No pause/release/delete. */}
      <GlassCard className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Election Register</h2>
          <button className="btn-ghost" onClick={reimport} disabled={busy}>
            <Database size={16} /> Re-import voter CSV
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {elections.map((e) => (
            <div
              key={e.id}
              className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/10"
            >
              <div className="flex-1">
                <div className="font-semibold">{e.title}</div>
                <div className="text-xs opacity-70">
                  {new Date(e.startTime).toLocaleString()} →{" "}
                  {new Date(e.endTime).toLocaleString()}
                </div>
              </div>
              <span
                className={`badge ${
                  e.tiebreakerActive
                    ? "badge-amber"
                    : e.isLive
                    ? "badge-live"
                    : e.resultsVisible
                    ? "badge-closed"
                    : "badge-pending"
                }`}
              >
                {e.tiebreakerActive
                  ? "Re-election"
                  : e.isLive
                  ? "Live"
                  : e.resultsVisible
                  ? "Closed"
                  : "Scheduled"}
              </span>
              <div className="text-sm opacity-80 font-mono">
                {e.totalVotes} votes · {e.participation.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="section-title">Voter Roster</h2>
          <input
            className="input max-w-xs"
            placeholder="Search voters…"
            value={voterQuery}
            onChange={(e) => {
              setVoterQuery(e.target.value);
              loadVoters(e.target.value);
            }}
          />
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs opacity-60 uppercase">
              <tr>
                <th className="text-left p-2">Voter ID</th>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Reg No.</th>
                <th className="text-left p-2">Dept/Sec</th>
                <th className="text-left p-2">Hash ID</th>
                <th className="text-left p-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {voters.map((v) => (
                <tr key={v._id} className="border-t border-white/5">
                  <td className="p-2 font-mono">{v.voterId}</td>
                  <td className="p-2">{v.name}</td>
                  <td className="p-2 font-mono text-xs">{v.registerNumber}</td>
                  <td className="p-2">
                    {v.department}-{v.section}
                  </td>
                  <td className="p-2 hash">{v.blockchainHashId?.slice(0, 18)}…</td>
                  <td className="p-2">
                    {v.isSectionRep ? (
                      <span className="badge badge-gold">Rep · {v.section}</span>
                    ) : (
                      <span className="text-xs opacity-60">Voter</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}

function Metric({ icon, label, value, hint }) {
  return (
    <div className="metric !p-4">
      <div className="flex items-center gap-2 text-slate-400">
        {icon}
        <span className="metric-label">{label}</span>
      </div>
      <div className="metric-value">{value}</div>
      {hint && <div className="text-[11px] opacity-60 mt-1">{hint}</div>}
    </div>
  );
}
