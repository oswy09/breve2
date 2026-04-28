import { useEffect, useState } from "react";
import { api, formatApiError, formatDate } from "../lib/api";
import { toast } from "sonner";
import { ShieldCheck, RotateCcw, Users, Trophy, Check, X, Trash2 } from "lucide-react";
import { getInitials } from "../lib/api";

const formatCOP = (n) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

function AdminMatchRow({ match, onUpdated }) {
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
      toast.success("Resultado guardado");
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
          <span className="label-eyebrow !text-purple-300/80">{match.ronda || "Champions"}</span>
          <span className={`text-[10px] uppercase tracking-[0.18em] font-bold px-2 py-0.5 rounded ${
            finalized ? "text-emerald-300 bg-emerald-500/10 border border-emerald-500/20" : "text-purple-300 bg-purple-500/10 border border-purple-500/20"
          }`}>
            {finalized ? "Finalizado" : "Pendiente"}
          </span>
          <span className="text-[10px] text-zinc-500 ml-auto">{formatDate(match.fecha)}</span>
        </div>
        <div className="flex items-center gap-3">
          <img src={match.logo_local} alt="" className="w-10 h-10 object-contain" />
          <div className="font-semibold flex-1 truncate">{match.equipo_local}</div>
          <span className="text-zinc-500 font-bold">vs</span>
          <div className="font-semibold flex-1 truncate text-right">{match.equipo_visitante}</div>
          <img src={match.logo_visitante} alt="" className="w-10 h-10 object-contain" />
        </div>
      </div>

      <form onSubmit={finalize} className="flex items-center gap-2 flex-wrap justify-center">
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

function PaidToggle({ paid, onClick, busy, testId }) {
  return (
    <button
      type="button" onClick={onClick} disabled={busy}
      data-testid={testId}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-[0.15em] transition-all border ${
        paid
          ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25"
          : "bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
      } ${busy ? "opacity-50 cursor-wait" : ""}`}
    >
      {paid ? <><Check className="w-3.5 h-3.5" /> Pagado</> : <><X className="w-3.5 h-3.5" /> Pendiente</>}
    </button>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const togglePaid = async (u) => {
    setBusyId(u.id);
    try {
      const { data } = await api.put(`/admin/users/${u.id}/paid`, { paid: !u.paid });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? data : x)));
      toast.success(data.paid ? `${data.name} marcado como pagado` : `${data.name} marcado como pendiente`);
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || "No se pudo actualizar");
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`¿Eliminar a ${u.name}? Se borrarán también sus pronósticos.`)) return;
    setBusyId(u.id);
    try {
      await api.delete(`/admin/users/${u.id}`);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      toast.success(`${u.name} eliminado`);
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || "No se pudo eliminar");
    } finally {
      setBusyId(null);
    }
  };

  const paidCount = users.filter((u) => u.paid).length;
  const pendingCount = users.length - paidCount;

  return (
    <>
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="card-surface p-4">
          <div className="label-eyebrow">Inscritos</div>
          <div className="font-display font-black text-3xl mt-1">{users.length}</div>
        </div>
        <div className="card-surface p-4">
          <div className="label-eyebrow">Pagados</div>
          <div className="font-display font-black text-3xl mt-1 text-emerald-300">{paidCount}</div>
        </div>
        <div className="card-surface p-4">
          <div className="label-eyebrow">Por cobrar</div>
          <div className="font-display font-black text-3xl mt-1 text-rose-300">{pendingCount}</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">{formatCOP(pendingCount * 30000)}</div>
        </div>
      </div>

      {loading ? (
        <div className="text-zinc-400">Cargando inscritos…</div>
      ) : users.length === 0 ? (
        <div className="card-surface p-8 text-center text-zinc-400">No hay inscritos todavía.</div>
      ) : (
        <div className="card-surface overflow-hidden" data-testid="admin-users-list">
          <div className="grid grid-cols-12 px-5 py-3 text-[11px] uppercase tracking-[0.18em] font-bold text-zinc-500 border-b border-white/5">
            <div className="col-span-5 sm:col-span-4">Usuario</div>
            <div className="col-span-4 sm:col-span-4">Correo</div>
            <div className="hidden sm:block col-span-2">Inscrito</div>
            <div className="col-span-3 sm:col-span-2 text-right">Estado</div>
          </div>
          {users.map((u) => (
            <div
              key={u.id}
              className="grid grid-cols-12 items-center px-5 py-3 border-b border-white/5 hover:bg-white/[0.02]"
              data-testid={`admin-user-row-${u.id}`}
            >
              <div className="col-span-5 sm:col-span-4 flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-full text-white font-display font-bold flex items-center justify-center text-sm shrink-0 ${u.role === "admin" ? "bg-gradient-to-br from-purple-500 to-purple-700" : "bg-purple-600"}`}>
                  {getInitials(u.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate">{u.name}</div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{u.role}</div>
                </div>
              </div>
              <div className="col-span-4 sm:col-span-4 text-sm text-zinc-300 truncate">{u.email}</div>
              <div className="hidden sm:block col-span-2 text-xs text-zinc-500">{u.created_at ? formatDate(u.created_at) : "—"}</div>
              <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-2">
                <PaidToggle
                  paid={u.paid}
                  busy={busyId === u.id}
                  onClick={() => togglePaid(u)}
                  testId={`admin-paid-toggle-${u.id}`}
                />
                {u.role !== "admin" && (
                  <button
                    type="button"
                    onClick={() => removeUser(u)}
                    disabled={busyId === u.id}
                    className="text-zinc-500 hover:text-rose-400 transition-colors p-1.5"
                    data-testid={`admin-delete-${u.id}`}
                    title="Eliminar usuario"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function MatchesTab() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get("/matches");
      setMatches(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onUpdated = (m) => setMatches((prev) => prev.map((x) => (x.id === m.id ? m : x)));

  if (loading) return <div className="text-zinc-400">Cargando…</div>;
  return (
    <div className="space-y-4">
      {matches.map((m) => <AdminMatchRow key={m.id} match={m} onUpdated={onUpdated} />)}
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("matches");

  const tabBtn = (key, icon, label, testId) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      data-testid={testId}
      className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-all ${
        tab === key
          ? "bg-purple-600/25 border border-purple-500/40 text-white shadow-[0_0_18px_rgba(139,92,246,0.25)]"
          : "bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10"
      }`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8 animate-fade-up flex items-start gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="label-eyebrow">Panel administrador</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-1 tracking-tight">
            Gestiona partidos & inscritos
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Cierra resultados o controla quién ya pagó la cuota.</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {tabBtn("matches", <Trophy className="w-4 h-4" />, "Partidos", "admin-tab-matches")}
        {tabBtn("users", <Users className="w-4 h-4" />, "Inscritos", "admin-tab-users")}
      </div>

      {tab === "matches" ? <MatchesTab /> : <UsersTab />}
    </div>
  );
}
