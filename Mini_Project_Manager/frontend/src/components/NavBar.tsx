import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="container-page h-14 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold tracking-tight">
          Mini Project Manager
        </Link>
        <nav className="flex items-center gap-3">
          <Link className="btn-ghost px-3 py-2" to="/login">Login</Link>
          <Link className="btn-primary px-4 py-2" to="/register">Register</Link>
        </nav>
      </div>
    </header>
  );
}
