import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Vote as VoteIcon,
  CheckCircle2,
  ShieldCheck,
  Gavel,
  Clock,
  Calendar,
  Award,
  BarChart3,
} from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import GlassCard from "../components/GlassCard.jsx";
import Countdown from "../components/Countdown.jsx";

function statusBadge(e) {
  if (e.tiebreakerActive) {
    return (
      <span className="badge badge-amber">
        <Gavel size={12} /> Re-election in progress
      </span>
    );
  }
  if (e.isLive) {
    return (
      <span className="badge badge-live">
        <span className="live-dot" /> Polling open
      </span>
    );
  }
  if (e.resultsVisible) {
    return (
      <span className="badge badge-closed">
        <ShieldCheck size={12} /> Closed
      </span>
    );
  }
  return (
    <span className="badge badge-pending">
      <Clock size={12} /> Scheduled
    </span>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/elections");
        setElections(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Voter identity card */}
      <div className="official-banner">
        <div>
          <div className="kicker">Secure VoteChain · Voter Portal</div>
          <h1 className="headline mt-1">Good day, {user?.name}</h1>
          <div className="text-sm text-slate-300/80 mt-1.5">
            <span className="font-mono">{user?.registerNumber}</span> ·{" "}
            <span className="font-mono">{user?.voterId}</span> · Department{" "}
            {user?.department}-{user?.section}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {user?.isSectionRep && (
            <span className="badge badge-gold">
              <Award size={12} /> Section Representative · {user.section}
            </span>
          )}
          <span className="badge badge-verified">
            <ShieldCheck size={12} /> Identity verified on-chain
          </span>
        </div>
      </div>

      {/* Elections — each card carries its OWN stats. No cross-election aggregates. */}
      <div className="flex items-center justify-between mt-10">
        <h2 className="section-title">Elections</h2>
        <span className="text-xs uppercase tracking-wider text-slate-400">
          {elections.length} on record
        </span>
      </div>

      {loading ? (
        <div className="opacity-60 text-sm mt-3">Loading elections…</div>
      ) : elections.length === 0 ? (
        <GlassCard className="mt-3">
          <p className="opacity-70 text-sm">
            No elections have been scheduled.
          </p>
        </GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-5 mt-4">
          {elections.map((e) => (
            <ElectionCard key={e.id} e={e} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}

function ElectionCard({ e, user }) {
  const voted = Boolean(e.myVote?.voted);
  const showCastButton = e.isLive && !voted && !e.tiebreakerActive;
  const isRepEligible = user?.isSectionRep && e.tiebreakerActive && !e.tiebreakerDecided;

  return (
    <article className="election-card">
      <header className="flex items-start justify-between gap-2">
        <div>
          <div className="kicker text-[10px]">
            <Calendar size={11} className="inline -mt-0.5" />{" "}
            {new Date(e.startTime).toLocaleDateString()} —{" "}
            {new Date(e.endTime).toLocaleDateString()}
          </div>
          <h3 className="text-lg font-semibold mt-1.5 leading-snug">{e.title}</h3>
          {e.description && (
            <p className="text-sm text-slate-300/80 mt-1 line-clamp-2">
              {e.description}
            </p>
          )}
        </div>
        {statusBadge(e)}
      </header>

      {/* Per-election stats — no aggregation across elections */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="metric">
          <div className="metric-label">Votes cast</div>
          <div className="metric-value">{e.totalVotes}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Turnout</div>
          <div className="metric-value">{e.participation.toFixed(1)}%</div>
        </div>
        <div className="metric">
          <div className="metric-label">
            {e.isLive ? "Closes" : e.resultsVisible ? "Closed" : "Opens"}
          </div>
          <div className="metric-value text-base">
            <Countdown
              to={e.isLive || e.resultsVisible ? e.endTime : e.startTime}
              inline
            />
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-brand-cyan"
            style={{ width: `${Math.min(100, e.participation)}%` }}
          />
        </div>
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {voted && (
          <span className="badge badge-verified">
            <CheckCircle2 size={12} /> Your vote is recorded
          </span>
        )}
        {!voted && e.tiebreakerActive && isRepEligible && (
          <span className="badge badge-amber">
            <Gavel size={12} /> You may cast a tiebreaker vote
          </span>
        )}
        <div className="ml-auto flex gap-2">
          {showCastButton && (
            <Link to={`/vote/${e.id}`} className="btn-primary">
              <VoteIcon size={14} /> Cast Vote
            </Link>
          )}
          <Link to={`/results/${e.id}`} className="btn-ghost">
            <BarChart3 size={14} /> View Results
          </Link>
        </div>
      </footer>
    </article>
  );
}
