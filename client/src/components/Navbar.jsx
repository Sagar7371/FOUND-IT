import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LogOut, Search, UserRound, Menu, X, Bookmark, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdminArea = location.pathname.startsWith("/admin");
  const closeMenu = () => setMenuOpen(false);

  function goToSection(event, sectionId) {
    event.preventDefault();
    closeMenu();
    if (location.pathname === "/") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.assign(`/#${sectionId}`);
    }
  }

  async function handleLogout() {
    closeMenu();
    await logout();
    navigate("/");
  }

  return (
    <header className={"navbar findit-navbar " + (isAdminArea ? "admin-app-navbar" : "")}>
      <div className="nav-inner">
        <Link to="/" className="home-brand" onClick={closeMenu}>
          <span className="home-brand-mark"><Search size={23}/></span><span>FindIt</span>
        </Link>
        <nav className={"nav-links " + (menuOpen ? "mobile-open" : "")} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/explore" onClick={closeMenu}>Browse</NavLink>
          <a href="/#how-it-works" onClick={event => goToSection(event, "how-it-works")}>How It Works</a>
          <a href="/#about" onClick={event => goToSection(event, "about")}>About</a>
          <a href="/#contact" onClick={event => goToSection(event, "contact")}>Contact</a>
          {user && <Link to="/saved" onClick={closeMenu}>Saved Items</Link>}{user && <Link to="/inbox" onClick={closeMenu}>Inbox</Link>}{user && <Link className="mobile-menu-dashboard" to={user.role === "admin" ? "/admin" : "/dashboard"} onClick={closeMenu}>My {user.role === "admin" ? "Admin" : "Dashboard"}</Link>}
          {user && <button className="mobile-menu-logout" onClick={handleLogout}><LogOut size={16}/> Logout</button>}
          {!user && <><Link className="mobile-menu-login" to="/login" onClick={closeMenu}>Login</Link><Link className="mobile-menu-signup" to="/register" onClick={closeMenu}>Sign Up</Link></>}
        </nav>
        <div className="nav-actions">
          {user ? <><Link className="nav-feature-link" to="/saved" title="Saved reports"><Bookmark size={17}/></Link><Link className="nav-feature-link" to="/inbox" title="Inbox"><MessageCircle size={17}/></Link><Link className="nav-user" to={user.role === "admin" ? "/admin" : "/dashboard"}><UserRound size={16}/><span>{user.name.split(" ")[0]}</span></Link><button className="findit-nav-btn" onClick={handleLogout}><LogOut size={16}/><span>Logout</span></button></> : <><Link className="findit-login" to="/login">Login</Link><Link className="findit-signup" to="/register">Sign Up</Link></>}
        </div>
        <button className="mobile-menu-toggle" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </header>
  );
}
