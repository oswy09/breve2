import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Trophy } from "lucide-react";
import { toast } from "sonner";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await register(name, email, password);
    setBusy(false);
    if (res.ok) {
      toast.success("Cuenta creada");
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
          backgroundSize: "cover", backgroundPosition: "center", filter: "blur(2px)",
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
            <div className="text-[11px] uppercase tracking-[0.25em] text-purple-300/70">Champions League</div>
          </div>
        </div>

        <div className="card-surface p-8">
          <span className="label-eyebrow">Registro</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-2 mb-1">Crea tu cuenta</h1>
          <p className="text-sm text-zinc-400 mb-6">Empieza a pronosticar y entra al ranking.</p>

          <form onSubmit={onSubmit} className="space-y-4" data-testid="register-form">
            <div>
              <label className="label-eyebrow block mb-2">Nombre</label>
              <input
                type="text" required minLength={2} value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 outline-none"
                placeholder="Tu nombre" data-testid="register-name-input"
              />
            </div>
            <div>
              <label className="label-eyebrow block mb-2">Correo</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 outline-none"
                placeholder="tu@correo.com" data-testid="register-email-input"
              />
            </div>
            <div>
              <label className="label-eyebrow block mb-2">Contraseña</label>
              <input
                type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 outline-none"
                placeholder="Mínimo 6 caracteres" data-testid="register-password-input"
              />
            </div>

            {error && (
              <div className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2" data-testid="register-error">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full" data-testid="register-submit-button">
              {busy ? "Creando…" : "Crear cuenta"}
            </button>
          </form>

          <div className="mt-6 text-sm text-zinc-400 text-center">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="text-purple-300 hover:text-purple-200 font-semibold" data-testid="goto-login-link">
              Iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
