import { useEffect, useMemo, useState } from "react";
import { api, formatApiError, formatDate } from "../lib/api";
import { toast } from "sonner";
import { Check, Lock } from "lucide-react";
import ChampionsBanner from "../components/ChampionsBanner";

function MatchCard({ match, prediction, onSaved }) {
  const [home, setHome] = useState(prediction?.goles_local ?? "");
  const [away, setAway] = useState(prediction?.goles_visitante ?? "");
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const finalized = match.estado === "finalizado";

  useEffect(() => {
    setHome(prediction?.goles_local ?? "");
    setAway(prediction?.goles_visitante ?? "");
  }, [prediction?.goles_local, prediction?.goles_visitante]);

  const dirty = useMemo(() => {
    const h = String(home), a = String(away);
    const ph = prediction?.goles_local ?? "", pa = prediction?.goles_visitante ?? "";
    return (h !== "" && a !== "" && (h !== String(ph) || a !== String(pa)));
  }, [home, away, prediction]);

  const submit = async (e) => {
    e.preventDefault();
    if (finalized) return;
    if (home === "" || away === "") {
      toast.error("Ingresa ambos marcadores");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post("/predictions", {
        match_id: match.id,
        goles_local: Number(home),
        goles_visitante: Number(away),
      });
      onSaved(data);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
      toast.success("Guardado con éxito", { description: `${match.equipo_local} ${home} - ${away} ${match.equipo_visitante}` });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card-surface p-6 animate-fade-up" data-testid={`match-card-${match.id}`}>
      <div className="flex items-center justify-between mb-1">
        <span className="label-eyebrow !text-purple-300/80">{match.ronda || "Champions"}</span>
        {finalized ? (
          <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-md inline-flex items-center gap-1">
            <Check className="w-3 h-3" /> Finalizado
          </span>
        ) : (
          <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded-md">
            Pendiente
          </span>
        )}
      </div>
      <div className="text-xs text-zinc-500 mb-4">{formatDate(match.fecha)}</div>

      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
          <img src={match.logo_local} alt={match.equipo_local} className="team-logo" />
          <div className="text-sm font-semibold text-center truncate w-full" title={match.equipo_local}>
            {match.equipo_local}
          </div>
        </div>
        <div className="font-display font-black text-zinc-500 text-2xl">VS</div>
        <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
          <img src={match.logo_visitante} alt={match.equipo_visitante} className="team-logo" />
          <div className="text-sm font-semibold text-center truncate w-full" title={match.equipo_visitante}>
            {match.equipo_visitante}
          </div>
        </div>
      </div>

      {finalized && (
        <div className="text-center mb-4">
          <span className="label-eyebrow">Resultado real</span>
          <div className="font-display font-black text-3xl mt-1">
            {match.goles_real_local} <span className="text-zinc-500">–</span> {match.goles_real_visitante}
          </div>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        <div className="text-center">
          <span className="label-eyebrow">Tu pronóstico</span>
        </div>
        <div className="flex items-center justify-center gap-3">
          <input
            type="number" min={0} max={20} value={home}
            onChange={(e) => setHome(e.target.value)} disabled={finalized || busy}
            className="score-input" data-testid={`score-home-${match.id}`}
          />
          <span className="font-display font-bold text-zinc-600 text-2xl">:</span>
          <input
            type="number" min={0} max={20} value={away}
            onChange={(e) => setAway(e.target.value)} disabled={finalized || busy}
            className="score-input" data-testid={`score-away-${match.id}`}
          />
        </div>

        {finalized ? (
          <button type="button" disabled className="btn-ghost w-full inline-flex items-center justify-center gap-2 cursor-not-allowed">
            <Lock className="w-4 h-4" /> Cerrado
          </button>
        ) : savedFlash ? (
          <button type="button" disabled className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
            <Check className="w-4 h-4" /> Guardado con éxito
          </button>
        ) : (
          <button
            type="submit" disabled={busy || !dirty && prediction == null && (home === "" || away === "")}
            className="btn-primary w-full"
            data-testid={`save-prediction-${match.id}`}
          >
            {busy ? "Guardando…" : (prediction ? "Actualizar pronóstico" : "Guardar pronóstico")}
          </button>
        )}
      </form>
    </div>
  );
}

export default function Dashboard() {
  const [matches, setMatches] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [m, p] = await Promise.all([
        api.get("/matches"),
        api.get("/predictions/me"),
      ]);
      setMatches(m.data);
      setPredictions(p.data);
    } catch (e) {
      toast.error("No se pudieron cargar los partidos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const predByMatch = useMemo(() => {
    const map = {};
    for (const p of predictions) map[p.match_id] = p;
    return map;
  }, [predictions]);

  const onSaved = (saved) => {
    setPredictions((prev) => {
      const others = prev.filter((p) => p.match_id !== saved.match_id);
      return [...others, saved];
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <ChampionsBanner />
      <div className="mb-8 animate-fade-up">
        <span className="label-eyebrow">Próximos partidos</span>
        <h1 className="font-display font-black text-4xl sm:text-5xl mt-1 tracking-tight">
          Pronostica los <span className="text-purple-400">5 partidos</span>
        </h1>
        <p className="text-zinc-400 mt-2 text-sm sm:text-base max-w-2xl">
          Suma 3 pts por marcador exacto, 2 pts por ganador correcto y 1 pt si aciertas los goles de un equipo.
        </p>
      </div>

      {loading ? (
        <div className="text-zinc-400">Cargando partidos…</div>
      ) : matches.length === 0 ? (
        <div className="text-zinc-400">No hay partidos disponibles.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="matches-grid">
          {matches.map((m) => (
            <MatchCard key={m.id} match={m} prediction={predByMatch[m.id]} onSaved={onSaved} />
          ))}
        </div>
      )}
    </div>
  );
}
