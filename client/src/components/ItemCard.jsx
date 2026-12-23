import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, CalendarDays, Image as ImageIcon, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\\/api\\/?$/, "");

export default function ItemCard({ item, actions }) {
  const { user } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const image = item.imageUrl ? `${API_ORIGIN}${item.imageUrl}` : "";

  function openItem(event) {
    if (!user) {
      event.preventDefault();
      setShowAuthPrompt(true);
    }
  }

  return <>
    <article className="item-card">
      <Link to={`/items/${item._id}`} onClick={openItem} className="item-image-wrap">
        {image ? <img src={image} alt={item.title} className="item-image"/> : <div className="item-image-placeholder"><ImageIcon size={34}/><span>No image uploaded</span></div>}
        <span className={`item-type-badge ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
      </Link>
      <div className="item-card-body">
        <div className="item-card-meta"><span>{item.category}</span><span className={`status-dot ${item.status}`}>{item.status}</span></div>
        <Link to={`/items/${item._id}`} onClick={openItem}><h3>{item.title}</h3></Link>
        <p className="item-description">{item.description}</p>
        <div className="item-card-footer"><span><MapPin size={14}/>{item.location}</span><span><CalendarDays size={14}/>{new Date(item.eventDate).toLocaleDateString()}</span></div>
        {actions}
      </div>
    </article>
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}>
      <section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby={`item-auth-prompt-title-${item._id}`}>
        <button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button>
        <span className="auth-prompt-icon"><LockKeyhole size={27}/></span>
        <h2 id={`item-auth-prompt-title-${item._id}`}>Log in to view item details</h2>
        <p>Create a free account or log in to view this report and help reunite an item with its owner.</p>
        <div className="auth-prompt-actions">
          <Link to="/login" state={{ from: `/items/${item._id}` }} className="auth-prompt-login">Log in</Link>
          <Link to="/register" state={{ from: `/items/${item._id}` }} className="auth-prompt-register">Create account</Link>
        </div>
        <button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button>
      </section>
    </div>}
  </>;
}
