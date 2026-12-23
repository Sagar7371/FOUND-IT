import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Moon, Search, Sun, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  async function handleLogout() { await logout(); navigate("/"); }
  return <header className="navbar findit-navbar"><div className="nav-inner">
    <Link to="/" className="home-brand"><span className="home-brand-mark"><Search size={23}/></span><span>FindIt</span></Link>
    <nav className="nav-links"><a href="/#features">Features</a><NavLink to="/browse">Browse Items</NavLink><a href="/#how-it-works">How It Works</a><a href="/#about">About Us</a></nav>
    <div className="nav-actions"><button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === "dark" ? <Moon size={12}/> : <Sun size={12}/>}</span></span></button>{user ? <><button className="nav-bell" aria-label="Notifications"><Bell size={18}/><i/></button><Link className="nav-user" to={user.role === "admin" ? "/admin" : "/dashboard"}><span className="nav-user-avatar"><UserRound size={15}/></span><span>{user.name.split(" ")[0]}</span><ChevronDown size={14}/></Link><button className="findit-nav-btn" onClick={handleLogout}><LogOut size={15}/><span>Logout</span></button></> : <><button className="nav-bell" aria-label="Notifications"><Bell size={18}/><i/></button><Link className="findit-login" to="/login">Login</Link><Link className="findit-signup" to="/register">Sign Up</Link></>}</div>
  </div></header>;
}
