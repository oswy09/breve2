import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { getInitials } from "../lib/api";
import { Trophy, Medal } from "lucide-react";
import usePolling from "../lib/usePolling";

export default function Ranking() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  usePolling(async () => {
    try {
      const { data } = await api.get("/ranking");
      setRows(data);
    } finally {
      setLoading(false);
    }
  }, 20000);

  const podiumColors = ["text-yellow-300", "text-zinc-300", "text-amber-500"];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8 animate-fade-up">
        <span className="label-eyebrow">Tabla de posiciones</span>
        <h1 className="font-display font-black text-4xl sm:text-5xl mt-1 tracking-tight">
          Ranking <span className="text-purple-400">Polla Breve</span>
        </h1>
        <p className="text-zinc-400 mt-2 text-sm">El podio se actualiza al finalizar cada partido.</p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-3 text-[11px] uppercase tracking-[0.18em] font-bold text-zinc-500 border-b border-white/5">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Jugador</div>
          <div className="col-span-2 text-center">Exactos</div>
          <div className="col-span-2 text-center">Ganador</div>
          <div className="col-span-2 text-right">Puntos</div>
        </div>

        {loading ? (
          <div className="px-5 py-8 text-zinc-400">Cargando ranking…</div>
        ) : rows.length === 0 ? (
          <div className="px-5 py-8 text-zinc-400">Aún no hay puntuaciones. Espera a que finalicen los partidos.</div>
        ) : (
          rows.map((r, i) => {
            const isMe = user && r.user_id === user.id;
            return (
              <div
                key={r.user_id}
                className={`grid grid-cols-12 items-center px-5 py-4 border-b border-white/5 transition-colors ${isMe ? "row-highlight" : "hover:bg-white/[0.03]"}`}
                data-testid={`rank-row-${i + 1}`}
              >
                <div className="col-span-1 font-display font-black text-lg flex items-center gap-1">
                  {i < 3 ? <Medal className={`w-5 h-5 ${podiumColors[i]}`} /> : null}
                  <span className={i < 3 ? podiumColors[i] : ""}>{i + 1}</span>
                </div>
                <div className="col-span-5 flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-purple-600 text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                    {getInitials(r.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{r.name} {isMe && <span className="text-purple-300 text-xs ml-1">(tú)</span>}</div>
                    <div className="text-[11px] text-zinc-500">{r.parciales} parciales</div>
                  </div>
                </div>
                <div className="col-span-2 text-center font-display font-bold text-emerald-300">{r.exactos}</div>
                <div className="col-span-2 text-center font-display font-bold text-purple-300">{r.ganadores}</div>
                <div className="col-span-2 text-right font-display font-black text-2xl flex items-center justify-end gap-1">
                  {r.points}
                  <Trophy className="w-4 h-4 text-purple-400" />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-6 text-xs text-zinc-500">
        <span className="font-semibold text-zinc-400">Reglas:</span> 3 pts marcador exacto · 2 pts ganador correcto · 1 pt acierto de goles de un equipo · 0 pts sin aciertos.
      </div>
    </div>
  );
}
