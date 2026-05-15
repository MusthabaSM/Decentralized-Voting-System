import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Trophy,
  Lock,
  FileDown,
  Users,
  ShieldCheck,
  AlertTriangle,
  Gavel,
  CheckCircle2,
  Award,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import GlassCard from "../components/GlassCard.jsx";
import Countdown from "../components/Countdown.jsx";

export default function Results() {
  const { electionId } = useParams();
  const { user, role } = useAuth();
  const [elections, setElections] = useState([]);
  const [selectedId, setSelectedId] = useState(electionId || "");
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const refreshResults = async (id) => {
    const { data } = await api.get(`/elections/${id}/results`);
    setResult(data);
    return data;
  };

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/elections");
      setElections(data);
      if (!selectedId && data[0]) setSelectedId(data[0].id);
    })();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    refreshResults(selectedId);
    setFeedback(null);
  }, [selectedId]);

  const castTiebreak = async (candidateId) => {
    if (!selectedId) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data } = await api.post(
        `/elections/${selectedId}/tiebreak/cast`,
        { candidateId }
      );
      setFeedback({
        kind: "ok",
        message: `Tiebreaker vote recorded · block #${data.blockIndex} · tx ${data.transactionHash.slice(0, 12)}…`,
      });
      await refreshResults(selectedId);
    } catch (err) {
      setFeedback({
        kind: "err",
        message: err?.response?.data?.error || "Failed to cast tiebreak vote",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const exportPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Secure VoteChain — Election Results", 14, 18);
    doc.setFontSize(10);
    doc.text(`Election: ${result.title}`, 14, 26);
    doc.text(`Total Votes: ${result.totalVotes}`, 14, 32);
    doc.text(`Turnout: ${result.participation}%`, 14, 38);
    if (result.status === "tiebreaker-decided") {
      doc.text("Outcome: Decided by section-representative tiebreaker.", 14, 44);
    } else if (result.status === "tiebreaker-pending") {
      doc.text("Outcome: Tie — re-election in progress.", 14, 44);
    }
    if (result.resultsVisible && result.candidates?.length) {
      autoTable(doc, {
        startY: 52,
        head: [["#", "Candidate", "Department", "Votes"]],
        body: result.candidates.map((c, i) => [
          i + 1,
          c.name,
          `${c.department || ""} ${c.section || ""}`.trim(),
          c.votes,
        ]),
      });
    } else {
      doc.text("Candidate-wise results are sealed until election ends.", 14, 52);
    }
    doc.save(`results-${result.id}.pdf`);
  };

  const isStudent = role === "student";
  const isRep = isStudent && user?.isSectionRep;
  const repAlreadyVoted =
    result?.tiebreaker?.votes?.some((v) => v.section === user?.section) ?? false;
  const eligibleForTiebreaker =
    isRep &&
    result?.tiebreaker?.active &&
    result?.tiebreaker?.requiredSections?.includes(user?.section) &&
    !repAlreadyVoted;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="kicker">Secure VoteChain · Public Results</div>
          <h1 className="headline mt-1">Election Results</h1>
        </div>
        <select
          className="input max-w-xs"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {elections.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </div>

      {result && (
        <>
          {/* Per-election stats — never aggregated across elections */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <Metric icon={<Users size={16} />} label="Eligible Voters" value={result.totalVoters} />
            <Metric icon={<ShieldCheck size={16} />} label="Votes Cast" value={result.totalVotes} />
            <Metric icon={<ShieldCheck size={16} />} label="Turnout" value={`${result.participation}%`} />
            <Metric
              icon={result.resultsVisible ? <Trophy size={16} /> : <Lock size={16} />}
              label="Results"
              value={statusLabel(result)}
              hint={
                result.resultsVisible
                  ? null
                  : "Released automatically when polling ends."
              }
            />
          </div>

          {!result.resultsVisible ? (
            <GlassCard className="mt-6 text-center">
              <Lock size={42} className="mx-auto text-brand-cyan" />
              <h2 className="font-serif text-2xl font-semibold mt-3">
                Results sealed
              </h2>
              <p className="opacity-80 mt-1 text-sm max-w-md mx-auto">
                Candidate-wise totals are released by the configured close time.
                The schedule is the only authority — no admin or operator can
                release them early.
              </p>
              <div className="mt-4 inline-flex">
                <Countdown to={result.endTime} label="Auto-release in" />
              </div>
            </GlassCard>
          ) : (
            <>
              {/* RE-ELECTION PANEL — auto-shown whenever the election ended tied */}
              {result.tiebreaker && (
                <ReelectionPanel
                  result={result}
                  eligible={eligibleForTiebreaker}
                  isRep={isRep}
                  repAlreadyVoted={repAlreadyVoted}
                  userSection={user?.section}
                  submitting={submitting}
                  feedback={feedback}
                  castTiebreak={castTiebreak}
                />
              )}

              <div className="grid lg:grid-cols-3 gap-4 mt-6">
                {result.winner && (
                  <GlassCard className="lg:col-span-1">
                    <div className="flex items-center gap-2 text-brand-gold">
                      <Trophy size={18} />{" "}
                      <span className="kicker !text-brand-gold">
                        Declared Winner
                      </span>
                    </div>
                    <div className="font-serif text-2xl font-semibold mt-2">
                      {result.winner.name}
                    </div>
                    <div className="text-sm opacity-70">
                      {result.winner.department}-{result.winner.section}
                    </div>
                    {result.winner.viaTiebreaker && (
                      <div className="badge badge-gold mt-3">
                        <Gavel size={12} /> Decided by section reps
                      </div>
                    )}
                    <div className="mt-3 text-4xl font-extrabold text-brand-cyan font-serif">
                      {result.winner.votes}{" "}
                      <span className="text-base opacity-70 font-normal">
                        votes
                      </span>
                    </div>
                  </GlassCard>
                )}
                <GlassCard
                  className={result.winner ? "lg:col-span-2" : "lg:col-span-3"}
                >
                  <h3 className="section-title text-lg">Candidate Tally</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={result.candidates}>
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" fontSize={12} />
                      <YAxis stroke="rgba(255,255,255,0.7)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: "#0a1734",
                          border: "1px solid rgba(34,211,238,0.4)",
                          borderRadius: 12,
                        }}
                      />
                      <Bar dataKey="votes" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </GlassCard>
              </div>

              <div className="mt-4 flex justify-end">
                <button className="btn-primary" onClick={exportPdf}>
                  <FileDown size={16} /> Export PDF
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {result.candidates.map((c, i) => (
                  <GlassCard key={c.id} className="!p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-cyan/15 grid place-items-center font-bold text-brand-cyan">
                          {i + 1}
                        </div>
                        <div>
                          <div className="font-semibold">{c.name}</div>
                          <div className="text-xs opacity-70">
                            {c.department}-{c.section}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-xl">{c.votes}</div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function statusLabel(r) {
  if (!r.resultsVisible) return "SEALED";
  switch (r.status) {
    case "tiebreaker-decided":
      return "DECIDED";
    case "tiebreaker-pending":
      return "RE-ELECTION";
    case "tied":
      return "TIED";
    case "no-votes":
      return "NO VOTES";
    default:
      return "DECLARED";
  }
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

function ReelectionPanel({
  result,
  eligible,
  isRep,
  repAlreadyVoted,
  userSection,
  submitting,
  feedback,
  castTiebreak,
}) {
  const tb = result.tiebreaker;
  const decided = Boolean(tb.winnerId);
  return (
    <section className="reelection-panel mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <div className="seal">
            <Gavel size={22} />
          </div>
          <div>
            <div className="kicker !text-amber-300">
              Section Representative Tiebreaker
            </div>
            <h2 className="font-serif text-2xl font-semibold mt-1">
              {decided ? "Tiebreaker Decided" : "Re-Election in Progress"}
            </h2>
            <p className="text-sm text-slate-300/80 mt-1 max-w-xl">
              The election finished tied. Per the constitution, the three
              IT-department section representatives (A · B · C) cast a single
              tiebreaker vote each. The candidate with the majority of those
              three votes is declared the winner.
            </p>
          </div>
        </div>
        {decided ? (
          <span className="badge badge-verified">
            <CheckCircle2 size={12} /> Decided
          </span>
        ) : (
          <span className="badge badge-amber">
            <AlertTriangle size={12} /> {tb.sectionsVoted.length}/3 reps voted
          </span>
        )}
      </div>

      {/* Tied candidates with rep-vote counts */}
      <div className="grid md:grid-cols-2 gap-3 mt-5">
        {tb.candidates.map((c) => {
          const winning = decided && tb.winnerId === String(c.id);
          return (
            <article
              key={c.id}
              className={`rounded-xl border p-4 transition ${
                winning
                  ? "border-brand-gold/60 bg-brand-gold/10"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-xs opacity-70">
                    {c.department}-{c.section}
                  </div>
                </div>
                {winning && (
                  <span className="badge badge-gold">
                    <Trophy size={12} /> Winner
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between mt-3">
                <div>
                  <div className="metric-label">Public votes</div>
                  <div className="font-mono text-lg">{c.votes}</div>
                </div>
                <div className="text-right">
                  <div className="metric-label">Rep votes</div>
                  <div className="font-mono text-2xl text-brand-gold">
                    {c.repVotes}/3
                  </div>
                </div>
              </div>
              {eligible && !decided && (
                <button
                  className="btn-primary w-full mt-3"
                  onClick={() => castTiebreak(c.id)}
                  disabled={submitting}
                >
                  <Gavel size={14} /> Cast tiebreak vote for {c.name}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* Per-section progress */}
      <div className="grid grid-cols-3 gap-3 mt-5">
        {tb.requiredSections.map((s) => {
          const sectionVote = tb.votes.find((v) => v.section === s);
          return (
            <div
              key={s}
              className={`rounded-xl border p-3 ${
                sectionVote
                  ? "border-emerald-400/40 bg-emerald-400/[0.06]"
                  : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Section {s} Rep
                </div>
                {sectionVote ? (
                  <span className="badge badge-verified">
                    <CheckCircle2 size={12} /> Voted
                  </span>
                ) : (
                  <span className="badge badge-pending">Pending</span>
                )}
              </div>
              {sectionVote && (
                <div className="hash mt-2 text-[10px]">
                  tx {sectionVote.transactionHash.slice(0, 22)}…
                </div>
              )}
            </div>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`mt-4 text-sm rounded-lg px-3 py-2 border ${
            feedback.kind === "ok"
              ? "bg-emerald-400/10 text-emerald-200 border-emerald-300/30"
              : "bg-red-500/10 text-red-200 border-red-400/30"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {isRep && repAlreadyVoted && !decided && (
        <div className="mt-3 text-xs text-slate-300/80">
          You have already cast your section's tiebreaker vote. Waiting on the
          remaining {tb.sectionsPending.join(", ")} {tb.sectionsPending.length === 1 ? "rep" : "reps"}.
        </div>
      )}
      {!isRep && !decided && (
        <div className="mt-3 text-xs text-slate-300/70">
          <Award size={12} className="inline -mt-0.5" /> Only section
          representatives may cast tiebreaker votes. Pending sections:{" "}
          <span className="text-brand-gold">
            {tb.sectionsPending.join(", ") || "—"}
          </span>
        </div>
      )}
    </section>
  );
}
