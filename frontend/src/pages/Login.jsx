import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Trophy } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await login(email, password);
    setBusy(false);
    if (res.ok) {
      toast.success("Sesión iniciada");
      navigate("/");
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 opacity-25"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1616514169928-a1e40c6f791c?crop=entropy&cs=srgb&fm=jpg&w=1600)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(2px)",
        }}
      />
      <div className="absolute inset-0 -z-10 bg-[#030008]/85" />

      <div className="w-full max-w-md animate-fade-up">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-[0_0_24px_rgba(139,92,246,0.5)]">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-display font-black text-2xl">Polla Breve</div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-purple-300/70">
              Champions League
            </div>
          </div>
        </div>

        <div className="card-surface p-8">
          <span className="label-eyebrow">Acceso</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-2 mb-1">Bienvenido de vuelta</h1>
          <p className="text-sm text-zinc-400 mb-6">
            Pronostica los próximos 5 partidos y compite por el primer puesto.
          </p>

          <form onSubmit={onSubmit} className="space-y-4" data-testid="login-form">
            <div>
              <label className="label-eyebrow block mb-2">Correo</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 outline-none transition"
                placeholder="tu@correo.com"
                data-testid="login-email-input"
              />
            </div>
            <div>
              <label className="label-eyebrow block mb-2">Contraseña</label>
              <input
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 outline-none transition"
                placeholder="••••••••"
                data-testid="login-password-input"
              />
            </div>

            {error && (
              <div className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2" data-testid="login-error">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full" data-testid="login-submit-button">
              {busy ? "Entrando…" : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-6 text-sm text-zinc-400 text-center">
            ¿No tienes cuenta?{" "}
            <Link to="/register" className="text-purple-300 hover:text-purple-200 font-semibold" data-testid="goto-register-link">
              Crear cuenta
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-zinc-500 mt-6">
          Demo Admin: <span className="text-zinc-400">admin@pollabreve.com / Admin123!</span>
        </p>
      </div>
    </div>
  );
}
