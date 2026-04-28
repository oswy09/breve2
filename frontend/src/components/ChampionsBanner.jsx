import { useState } from "react";
import { api } from "../lib/api";
import usePolling from "../lib/usePolling";
import { Trophy, Users, Coins, Medal } from "lucide-react";

const formatCOP = (n) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const compactCOP = (n) => {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M`;
  if (n >= 1000) return `$${Math.round(n / 1000)}k`;
  return `$${n}`;
};

export default function ChampionsBanner() {
  const [stats, setStats] = useState({
    participants: 0, total_collected_cop: 0, entry_fee_cop: 30000,
    prize_first_cop: 0, prize_second_cop: 0, prize_third_cop: 0,
    prize_first_pct: 70, prize_second_pct: 20, prize_third_pct: 10,
  });

  usePolling(() => {
    api.get("/stats").then((r) => setStats(r.data)).catch(() => {});
  }, 20000);

  const podium = [
    { place: "1°", icon: "text-yellow-300", pct: stats.prize_first_pct, amount: stats.prize_first_cop },
    { place: "2°", icon: "text-zinc-300", pct: stats.prize_second_pct, amount: stats.prize_second_cop },
    { place: "3°", icon: "text-amber-500", pct: stats.prize_third_pct, amount: stats.prize_third_cop },
  ];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-white/10 mb-8 animate-fade-up"
      data-testid="champions-banner"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1522778034537-20a2486be803?w=1600&q=80)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(115deg, rgba(3,0,8,0.95) 0%, rgba(76,29,149,0.85) 45%, rgba(124,58,237,0.55) 100%)",
        }}
      />

      <div className="relative px-6 sm:px-10 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.25em] uppercase px-2.5 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-purple-100">
              <Trophy className="w-3 h-3" /> UCL · Temporada 2025-26
            </span>
            <span className="inline-flex text-[10px] font-bold tracking-[0.25em] uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-200">
              Final · 30 May · Budapest
            </span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl leading-[1.05] tracking-tight">
            Quién levantará la <span className="text-purple-300">Orejona</span>
          </h2>
          <p className="text-zinc-200/85 mt-3 max-w-xl text-sm sm:text-base">
            Pronostica las semifinales y la final. La precisión vale puntos, la suerte se cobra en la Polla Breve.
          </p>
          <div className="mt-5 flex items-center gap-2 text-sm">
            <span className="label-eyebrow !text-purple-200/80">Cuota de entrada</span>
            <span className="font-display font-bold text-white text-lg">
              {formatCOP(stats.entry_fee_cop)}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="card-surface !bg-black/35 backdrop-blur-md p-4" data-testid="stat-participants">
              <div className="flex items-center gap-2 mb-1.5">
                <Users className="w-4 h-4 text-purple-300" />
                <span className="label-eyebrow">Participantes</span>
              </div>
              <div className="font-display font-black text-3xl">{stats.participants}</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">han pagado</div>
            </div>
            <div className="card-surface !bg-black/35 backdrop-blur-md p-4" data-testid="stat-pot">
              <div className="flex items-center gap-2 mb-1.5">
                <Coins className="w-4 h-4 text-emerald-300" />
                <span className="label-eyebrow">Bolsa actual</span>
              </div>
              <div className="font-display font-black text-2xl text-emerald-200 leading-tight">
                {formatCOP(stats.total_collected_cop)}
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5">{stats.participants} × {formatCOP(stats.entry_fee_cop)}</div>
            </div>
          </div>

          <div className="card-surface !bg-black/35 backdrop-blur-md p-4" data-testid="prize-distribution">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-300" />
                <span className="label-eyebrow">Distribución del premio</span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">70 / 20 / 10</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {podium.map((p, i) => (
                <div key={p.place} className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-center">
                  <div className="flex items-center justify-center gap-1 mb-0.5">
                    <Medal className={`w-3.5 h-3.5 ${p.icon}`} />
                    <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">{p.place}</span>
                  </div>
                  <div className="font-display font-black text-lg sm:text-xl leading-tight" data-testid={`prize-amount-${i+1}`}>
                    {compactCOP(p.amount)}
                  </div>
                  <div className="text-[10px] text-zinc-500">{p.pct}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
