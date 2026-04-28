import { useEffect, useState } from "react";
import { api, formatApiError, formatDate } from "../lib/api";
import { toast } from "sonner";
import { ShieldCheck, RotateCcw } from "lucide-react";

function AdminRow({ match, onUpdated }) {
  const [home, setHome] = useState(match.goles_real_local ?? "");
  const [away, setAway] = useState(match.goles_real_visitante ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setHome(match.goles_real_local ?? "");
    setAway(match.goles_real_visitante ?? "");
  }, [match.goles_real_local, match.goles_real_visitante]);

  const finalize = async (e) => {
    e.preventDefault();
    if (home === "" || away === "") {
      toast.error("Ingresa el resultado real");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.put(`/matches/${match.id}/result`, {
        goles_real_local: Number(home),
        goles_real_visitante: Number(away),
      });
      toast.success("Partido finalizado");
      onUpdated(data);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  const reopen = async () => {
    setBusy(true);
    try {
      const { data } = await api.put(`/matches/${match.id}/reopen`);
      toast.success("Partido reabierto");
      onUpdated(data);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "No se pudo reabrir");
    } finally {
      setBusy(false);
    }
  };

  const finalized = match.estado === "finalizado";

  return (
    <div className="card-surface p-5 flex flex-col sm:flex-row items-center gap-4" data-testid={`admin-row-${match.id}`}>
      <div className="flex-1 w-full">
        <div className="flex items-center gap-3 mb-1.5">
          <span className="label-eyebrow">{formatDate(match.fecha)}</span>
          <span className={`text-[10px] uppercase tracking-[0.18em] font-bold px-2 py-0.5 rounded ${
            finalized ? "text-emerald-300 bg-emerald-500/10 border border-emerald-500/20" : "text-purple-300 bg-purple-500/10 border border-purple-500/20"
          }`}>
            {finalized ? "Finalizado" : "Pendiente"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <img src={match.logo_local} alt="" className="w-10 h-10 object-contain" />
          <div className="font-semibold flex-1 truncate">{match.equipo_local}</div>
          <span className="text-zinc-500 font-bold">vs</span>
          <div className="font-semibold flex-1 truncate text-right">{match.equipo_visitante}</div>
          <img src={match.logo_visitante} alt="" className="w-10 h-10 object-contain" />
        </div>
      </div>

      <form onSubmit={finalize} className="flex items-center gap-2">
        <input
          type="number" min={0} max={20} value={home} onChange={(e) => setHome(e.target.value)}
          disabled={busy} className="score-input !w-14 !h-12 !text-xl"
          data-testid={`admin-home-${match.id}`}
        />
        <span className="font-display font-bold text-zinc-600">:</span>
        <input
          type="number" min={0} max={20} value={away} onChange={(e) => setAway(e.target.value)}
          disabled={busy} className="score-input !w-14 !h-12 !text-xl"
          data-testid={`admin-away-${match.id}`}
        />
        <button type="submit" disabled={busy} className="btn-primary text-sm" data-testid={`admin-finalize-${match.id}`}>
          {finalized ? "Actualizar" : "Finalizar"}
        </button>
        {finalized && (
          <button type="button" onClick={reopen} disabled={busy} className="btn-ghost text-sm inline-flex items-center gap-1" data-testid={`admin-reopen-${match.id}`}>
            <RotateCcw className="w-3.5 h-3.5" /> Reabrir
          </button>
        )}
      </form>
    </div>
  );
}

export default function Admin() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/matches");
      setMatches(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onUpdated = (m) => {
    setMatches((prev) => prev.map((x) => (x.id === m.id ? m : x)));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8 animate-fade-up flex items-start gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="label-eyebrow">Panel administrador</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-1 tracking-tight">
            Cierra partidos & registra resultados
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Al finalizar un partido se calcula el ranking automáticamente.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-zinc-400">Cargando…</div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => (
            <AdminRow key={m.id} match={m} onUpdated={onUpdated} />
          ))}
        </div>
      )}
    </div>
  );
}
