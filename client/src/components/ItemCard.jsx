import { Link } from "react-router-dom";
import { MapPin, CalendarDays, Image as ImageIcon } from "lucide-react";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function ItemCard({ item, actions }) {
  const image = item.imageUrl ? `${API_ORIGIN}${item.imageUrl}` : "";
  return <article className="item-card">
    <Link to={`/items/${item._id}`} className="item-image-wrap">
      {image ? <img src={image} alt={item.title} className="item-image"/> : <div className="item-image-placeholder"><ImageIcon size={34}/><span>No image uploaded</span></div>}
      <span className={`item-type-badge ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
    </Link>
    <div className="item-card-body">
      <div className="item-card-meta"><span>{item.category}</span><span className={`status-dot ${item.status}`}>{item.status}</span></div>
      <Link to={`/items/${item._id}`}><h3>{item.title}</h3></Link>
      <p className="item-description">{item.description}</p>
      <div className="item-card-footer"><span><MapPin size={14}/>{item.location}</span><span><CalendarDays size={14}/>{new Date(item.eventDate).toLocaleDateString()}</span></div>
      <Link className="item-card-details" to={`/items/${item._id}`}>View Details</Link>
      {actions}
    </div>
  </article>;
}
