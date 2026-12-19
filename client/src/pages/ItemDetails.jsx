import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, UserRound } from "lucide-react";
import api from "../services/api";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function ItemDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get(`/items/${id}`).then(({data}) => setItem(data.item)).catch((err) => setError(err.response?.data?.message || "Unable to load this report.")); }, [id]);
  if (error) return <main className="dashboard-page section-wrap"><Link to="/explore" className="btn btn-ghost"><ArrowLeft size={16}/> Back to explore</Link><p className="form-error">{error}</p></main>;
  if (!item) return <div className="page-loader">Loading item details…</div>;
  return <main className="dashboard-page section-wrap">
    <Link to="/explore" className="btn btn-ghost"><ArrowLeft size={16}/> Back to explore</Link>
    <section className="item-detail">
      <div className="item-detail-image">{item.imageUrl ? <img src={`${API_ORIGIN}${item.imageUrl}`} alt={item.title}/> : <div className="item-image-placeholder"><span>No image uploaded</span></div>}</div>
      <div className="item-detail-content">
        <span className={`item-type-badge inline-badge ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
        <h1>{item.title}</h1><p className="muted">{item.description}</p>
        <div className="detail-facts"><span><MapPin size={17}/>{item.location}</span><span><CalendarDays size={17}/>{new Date(item.eventDate).toLocaleDateString()}</span><span><UserRound size={17}/>{item.owner?.name || "Community member"}</span></div>
        <div className="detail-info"><b>Category</b><span>{item.category}</span>{item.color && <><b>Color</b><span>{item.color}</span></>}{item.identifyingDetails && <><b>Identifying details</b><span>{item.identifyingDetails}</span></>}</div>
        <p className="privacy-note">For privacy, contact details are not displayed publicly. Use FindIt’s in-app contact and claim workflow when available.</p>
      </div>
    </section>
  </main>;
}
