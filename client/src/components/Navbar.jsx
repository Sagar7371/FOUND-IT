import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LogOut, Search, UserRound, Menu, X, Bookmark, MessageCircle, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);\n  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";\n  const isDashboardPath = location.pathname === "/dashboard" || location.pathname.startsWith("/dashboard/") || location.pathname === "/admin" || location.pathname.startsWith("/admin/");\n  useEffect(() => {\n    if (!isDashboardPath) {\n      const current = location.pathname + location.search + location.hash;\n      sessionStorage.setItem("findit-return-after-dashboard", current);\n    }\n  }, [location.pathname, location.search, location.hash, isDashboardPath]);\n\n  function handleAvatarClick(event) {\n    event.preventDefault();\n    closeMenu();\n    if (isDashboardPath) {\n      const returnTo = sessionStorage.getItem("findit-return-after-dashboard");\n      if (returnTo && returnTo !== location.pathname + location.search + location.hash) {\n        sessionStorage.removeItem("findit-return-after-dashboard");\n        navigate(returnTo);\n      } else {\n        navigate("/");\n      }\n    } else {\n      sessionStorage.setItem("findit-return-after-dashboard", location.pathname + location.search + location.hash);\n      navigate(dashboardPath);\n    }\n  }
  const [darkMode, setDarkMode] = useState(() => typeof window !== "undefined" && localStorage.getItem("findit-theme") === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("findit-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const isAdminArea = location.pathname.startsWith("/admin");
  const closeMenu = () => setMenuOpen(false);
  const avatarUrl = user?.avatar || user?.profileImage || user?.photoURL || user?.image || "";
  const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
  const avatarSrc = avatarUrl ? (avatarUrl.startsWith("http") ? avatarUrl : `${apiOrigin}/${avatarUrl.replace(/^\/+/, "")}`) : "";
  const initials = (user?.name || "User").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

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
          {user && <Link to="/saved" onClick={closeMenu}>Saved Items</Link>}
          {user && <Link to="/inbox" onClick={closeMenu}>Inbox</Link>}
          {user && <Link className="mobile-menu-dashboard" to={user.role === "admin" ? "/admin" : "/dashboard"} onClick={closeMenu}>My {user.role === "admin" ? "Admin" : "Dashboard"}</Link>}
          {user && <button className="mobile-menu-logout" onClick={handleLogout}><LogOut size={16}/> Logout</button>}
          {!user && <><Link className="mobile-menu-login" to="/login" onClick={closeMenu}>Login</Link><Link className="mobile-menu-signup" to="/register" onClick={closeMenu}>Sign Up</Link></>}
        </nav>
        <div className="nav-actions">
          <button type="button" className="findit-theme-toggle" onClick={() => setDarkMode(value => !value)} aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} title={darkMode ? "Light mode" : "Dark mode"}>
            {darkMode ? <Sun size={18}/> : <Moon size={18}/>}<span>{darkMode ? "Light" : "Dark"}</span>
          </button>
          {user ? <>
            <Link className="nav-feature-link" to="/saved" title="Saved reports"><Bookmark size={17}/></Link>
            <Link className="nav-feature-link" to="/inbox" title="Inbox"><MessageCircle size={17}/></Link>
            <button type="button" className="nav-user" onClick={handleAvatarClick} title={isDashboardPath ? "Return to previous page" : `Open dashboard for ${user.name}`} aria-label={isDashboardPath ? "Return to previous page" : `Open dashboard for ${user.name}`}>
              <span className="findit-profile-avatar">{avatarSrc ? <img src={avatarSrc} alt={`${user.name} profile`}/> : (initials || <UserRound size={17}/>)}</span>
              <span>{(user.name || "User").split(" ")[0]}</span>
            </Link>
            <button className="findit-nav-btn" onClick={handleLogout}><LogOut size={16}/><span>Logout</span></button>
          </> : <>
            <Link className="findit-login" to="/login">Login</Link>
            <Link className="findit-signup" to="/register">Sign Up</Link>
          </>}
        </div>
        <button className="mobile-menu-toggle" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </header>
  );
}
