import { Link, NavLink, useNavigate } from "react-router-dom";
import { UserRound, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() { await logout(); navigate("/"); }
  return <header className="navbar"><div className="nav-inner">
    <Link to="/" className="brand"><span className="brand-mark">F</span><span>Find<span className="brand-accent">It</span></span></Link>
    <nav className="nav-links"><NavLink to="/" end>Home</NavLink><NavLink to="/explore">Explore items</NavLink><a href="/#how-it-works">How it works</a></nav>
    <div className="nav-actions">{user ? <><Link className="nav-user" to={user.role === "admin" ? "/admin" : "/dashboard"}><UserRound size={17}/>{user.name.split(" ")[0]}</Link><button className="btn btn-ghost btn-small" onClick={handleLogout}><LogOut size={16}/> Logout</button></> : <><Link className="btn btn-ghost btn-small" to="/login">Log in</Link><Link className="btn btn-primary btn-small" to="/register">Get started</Link></>}</div>
  </div></header>;
}
