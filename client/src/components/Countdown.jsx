import { useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");

export default function Countdown({ to, label = "Closes in", inline = false }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(to).getTime();
  const ms = Math.max(0, target - now);
  const days = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const compact =
    days > 0
      ? `${days}d ${pad(h)}h ${pad(m)}m`
      : `${pad(h)}:${pad(m)}:${pad(s)}`;
  if (inline) {
    return <span className="font-mono">{compact}</span>;
  }
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs opacity-70">{label}</span>
      <div className="font-mono text-brand-cyan tracking-widest text-lg">
        {compact}
      </div>
    </div>
  );
}
