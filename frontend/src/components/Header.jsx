import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { getInitials } from "../lib/api";
import { Trophy, ShieldCheck, LogOut, LayoutGrid, ListChecks } from "lucide-react";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user && user.role === "admin";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const linkBase = "px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2";
  const linkClass = ({ isActive }) =>
    `${linkBase} ${isActive ? "bg-purple-600/25 text-white" : "text-zinc-400 hover:text-white hover:bg-white/5"}`;

  return (
    <header className="glass sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5" data-testid="brand-link">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-[0_0_18px_rgba(139,92,246,0.45)]">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div className="leading-none">
            <div className="font-display font-black text-lg tracking-tight">Polla Breve</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-purple-300/70">Champions League</div>
          </div>
        </Link>

        {user && (
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={linkClass} data-testid="nav-matches">
              <LayoutGrid className="w-4 h-4" /> Partidos
            </NavLink>
            <NavLink to="/resultados" className={linkClass} data-testid="nav-results">
              <ListChecks className="w-4 h-4" /> Resultados
            </NavLink>
            <NavLink to="/ranking" className={linkClass} data-testid="nav-ranking">
              <Trophy className="w-4 h-4" /> Ranking
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass} data-testid="nav-admin">
                <ShieldCheck className="w-4 h-4" /> Admin
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2.5" data-testid="user-info">
                <div
                  className="w-9 h-9 rounded-full bg-purple-600 text-white font-display font-bold flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.5)]"
                  data-testid="user-avatar"
                >
                  {getInitials(user.name)}
                </div>
                <div className="hidden sm:flex flex-col leading-tight">
                  <span className="text-sm font-semibold" data-testid="user-name">{user.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    {isAdmin ? "Admin" : "Jugador"}
                  </span>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 text-sm" data-testid="logout-button">
                <LogOut className="w-4 h-4" /> Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-sm" data-testid="header-login-link">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>

      {user && (
        <nav className="md:hidden border-t border-white/5 px-2 py-2 flex items-center gap-1 overflow-x-auto">
          <NavLink to="/" end className={linkClass}>
            <LayoutGrid className="w-4 h-4" /> Partidos
          </NavLink>
          <NavLink to="/resultados" className={linkClass}>
            <ListChecks className="w-4 h-4" /> Resultados
          </NavLink>
          <NavLink to="/ranking" className={linkClass}>
            <Trophy className="w-4 h-4" /> Ranking
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              <ShieldCheck className="w-4 h-4" /> Admin
            </NavLink>
          )}
        </nav>
      )}
    </header>
  );
}
