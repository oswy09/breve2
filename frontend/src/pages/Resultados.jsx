import { useEffect, useState } from "react";
import { api, formatDate, getInitials } from "../lib/api";
import { useAuth } from "../lib/auth";
import { ChevronDown, ChevronUp, Trophy, Medal, Minus } from "lucide-react";
import usePolling from "../lib/usePolling";

const POINT_BADGE = {
  3: { label: "Exacto", cls: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300" },
  2: { label: "Ganador", cls: "bg-purple-500/15 border-purple-400/30 text-purple-200" },
  1: { label: "Parcial", cls: "bg-amber-500/15 border-amber-400/30 text-amber-200" },
  0: { label: "Sin aciertos", cls: "bg-white/5 border-white/10 text-zinc-400" },
};

function PointsBadge({ pts }) {
  if (pts == null) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.18em] font-bold px-2 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-500">
        <Minus className="w-3 h-3" /> Sin pronóstico
      </span>
    );
  }
  const cfg = POINT_BADGE[pts] || POINT_BADGE[0];
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.18em] font-bold px-2 py-1 rounded-md border ${cfg.cls}`}>
      <Trophy className="w-3 h-3" /> {cfg.label} · {pts} pt
    </span>
  );
}

function ResultRow({ row }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [leaders, setLeaders] = useState(null);
  const [loadingL, setLoadingL] = useState(false);
  const m = row.match;
  const pred = row.my_prediction;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && leaders == null) {
      setLoadingL(true);
      try {
        const { data } = await api.get(`/matches/${m.id}/leaderboard?limit=5`);
        setLeaders(data);
      } finally {
        setLoadingL(false);
      }
    }
  };

  return (
    <div className="card-surface overflow-hidden animate-fade-up" data-testid={`result-row-${m.id}`}>
      <button
        type="button"
        onClick={toggle}
        className="w-full text-left p-5 sm:p-6 flex items-center gap-4 sm:gap-6 hover:bg-white/[0.02] transition-colors"
        data-testid={`result-toggle-${m.id}`}
      >
        <div className="hidden sm:flex flex-col items-start min-w-[150px]">
          <span className="label-eyebrow">{m.ronda || "Champions"}</span>
          <span className="text-xs text-zinc-500 mt-1">{formatDate(m.fecha)}</span>
        </div>

        <div className="flex-1 flex items-center gap-3 min-w-0">
          <img src={m.logo_local} alt={m.equipo_local} className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold truncate">{m.equipo_local}</div>
            <div className="text-zinc-500 text-xs">vs</div>
            <div className="font-semibold truncate">{m.equipo_visitante}</div>
          </div>
          <img src={m.logo_visitante} alt={m.equipo_visitante} className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0 ml-auto" />
        </div>

        <div className="hidden md:flex flex-col items-center min-w-[110px]">
          <span className="label-eyebrow">Real</span>
          <span className="font-display font-black text-2xl mt-0.5">
            {m.goles_real_local}<span className="text-zinc-600 mx-1">–</span>{m.goles_real_visitante}
          </span>
        </div>

        <div className="hidden md:flex flex-col items-center min-w-[110px]">
          <span className="label-eyebrow">Tu pick</span>
          <span className={`font-display font-black text-2xl mt-0.5 ${pred ? "text-purple-200" : "text-zinc-600"}`}>
            {pred ? `${pred.goles_local} – ${pred.goles_visitante}` : "—"}
          </span>
        </div>

        <div className="flex flex-col items-end gap-2 min-w-[120px]">
          <PointsBadge pts={row.my_points} />
          {open ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
        </div>
      </button>

      {/* Mobile real/pick row */}
      <div className="md:hidden px-5 pb-4 -mt-2 grid grid-cols-2 gap-3 text-center">
        <div className="card-surface !bg-white/[0.02] py-2">
          <div className="label-eyebrow">Real</div>
          <div className="font-display font-black text-xl">{m.goles_real_local} – {m.goles_real_visitante}</div>
        </div>
        <div className="card-surface !bg-white/[0.02] py-2">
          <div className="label-eyebrow">Tu pick</div>
          <div className={`font-display font-black text-xl ${pred ? "text-purple-200" : "text-zinc-600"}`}>
            {pred ? `${pred.goles_local} – ${pred.goles_visitante}` : "—"}
          </div>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/5 px-5 sm:px-6 py-5 bg-black/20" data-testid={`result-leaderboard-${m.id}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="label-eyebrow">Top 5 en este partido</span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-[0.18em]">Mejor pronóstico</span>
          </div>
          {loadingL ? (
            <div className="text-zinc-400 text-sm">Cargando…</div>
          ) : !leaders || leaders.length === 0 ? (
            <div className="text-zinc-400 text-sm">Aún no hay pronósticos para este partido.</div>
          ) : (
            <ul className="space-y-2">
              {leaders.map((u, i) => {
                const isMe = user && user.id === u.user_id;
                const podium = i < 3 ? ["text-yellow-300", "text-zinc-300", "text-amber-500"][i] : "";
                return (
                  <li
                    key={u.user_id}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg ${isMe ? "row-highlight" : "bg-white/[0.02] hover:bg-white/[0.04]"}`}
                  >
                    <div className="w-6 text-center font-display font-black flex items-center justify-center">
                      {i < 3 ? <Medal className={`w-4 h-4 ${podium}`} /> : <span className="text-zinc-500 text-sm">{i + 1}</span>}
                    </div>
                    <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(u.name)}
                    </div>
                    <div className="flex-1 min-w-0 truncate">
                      <span className="font-semibold">{u.name}</span>
                      {isMe && <span className="text-purple-300 text-xs ml-1">(tú)</span>}
                    </div>
                    <span className="font-display font-bold text-zinc-300">
                      {u.goles_local} – {u.goles_visitante}
                    </span>
                    <PointsBadge pts={u.points} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function Resultados() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  usePolling(async () => {
    try {
      const { data } = await api.get("/results");
      setRows(data);
    } finally {
      setLoading(false);
    }
  }, 20000);

  const totalPts = rows.reduce((s, r) => s + (r.my_points || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8 animate-fade-up flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="label-eyebrow">Resultados</span>
          <h1 className="font-display font-black text-4xl sm:text-5xl mt-1 tracking-tight">
            Tus picks vs <span className="text-purple-400">la realidad</span>
          </h1>
          <p className="text-zinc-400 mt-2 text-sm sm:text-base">
            Solo aparecen los partidos finalizados. Toca cada uno para ver el top 5 de aciertos.
          </p>
        </div>
        {rows.length > 0 && (
          <div className="card-surface px-5 py-3 flex items-center gap-3" data-testid="results-total">
            <span className="label-eyebrow">Total ganado</span>
            <span className="font-display font-black text-3xl text-emerald-300">{totalPts}</span>
            <span className="text-xs text-zinc-500">pts</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-zinc-400">Cargando resultados…</div>
      ) : rows.length === 0 ? (
        <div className="card-surface p-8 text-center text-zinc-400">
          Aún no hay partidos finalizados. Vuelve cuando se cierre el primer encuentro.
        </div>
      ) : (
        <div className="space-y-3" data-testid="results-list">
          {rows.map((r) => <ResultRow key={r.match.id} row={r} />)}
        </div>
      )}
    </div>
  );
}
