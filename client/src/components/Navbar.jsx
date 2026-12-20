import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, LogOut, Search, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() { await logout(); navigate("/"); }
  return <header className="navbar findit-navbar"><div className="nav-inner">
    <Link to="/" className="home-brand"><span className="home-brand-mark"><Search size={23}/></span><span>FindIt</span></Link>
    <nav className="nav-links"><NavLink to="/" end>Home</NavLink><NavLink to="/explore">Browse</NavLink><a href="/#how-it-works">How It Works</a><a href="/#about">About</a><a href="/#contact">Contact</a></nav>
    <div className="nav-actions">{user ? <><button className="nav-bell" aria-label="Notifications"><Bell size={18}/><i/></button><Link className="nav-user" to={user.role === "admin" ? "/admin" : "/dashboard"}><UserRound size={16}/>{user.name.split(" ")[0]}</Link><button className="findit-nav-btn" onClick={handleLogout}><LogOut size={15}/> Logout</button></> : <><button className="nav-bell" aria-label="Notifications"><Bell size={18}/><i/></button><Link className="findit-login" to="/login">Login</Link><Link className="findit-signup" to="/register">Sign Up</Link></>}</div>
  </div></header>;
}
