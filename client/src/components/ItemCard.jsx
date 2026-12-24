import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, CalendarDays, Image as ImageIcon, LockKeyhole, ArrowUpRight, MessageCircle, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import BookmarkButton from "./BookmarkButton";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

function resolveImageUrl(path) {
  if (!path || typeof path !== "string") return "";
  const value = path.trim();
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
}

export default function ItemCard({ item, actions }) {
  const { user } = useAuth();
  const navigate=useNavigate();
  const [messaging,setMessaging]=useState(false);
  const [messageError,setMessageError]=useState("");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const image = resolveImageUrl(item.imageUrl);
  const detailsPath = `/items/${item._id}`;
  const eventDate = item.eventDate && !Number.isNaN(new Date(item.eventDate).getTime())
    ? new Date(item.eventDate).toLocaleDateString()
    : "Date not provided";

  async function startMessage(){
    if(!user){navigate("/login",{state:{from:detailsPath}});return;}
    setMessaging(true);setMessageError("");
    try{const {data}=await api.post(`/user/conversations/item/${item._id}`);navigate(`/messages/${data.conversationId}`);}
    catch(e){setMessageError(e.response?.data?.message||"Could not open messages.");}
    finally{setMessaging(false);}
  }

  function openItem(event) {
    if (!user) {
      event.preventDefault();
      setShowAuthPrompt(true);
    }
  }

  return <>
    <article className="item-card">
      <Link to={detailsPath} onClick={openItem} className="item-image-wrap" aria-label={`View ${item.title}`}>
        {image && !imageFailed
          ? <img src={image} alt={item.title} className="item-image" loading="lazy" onError={() => setImageFailed(true)}/>
          : <div className="item-image-placeholder"><ImageIcon size={34}/><span>{image ? "Image unavailable" : "No image uploaded"}</span></div>}
        <span className={`item-type-badge ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
      </Link>
      <div className="item-card-body">
        <div className="item-card-meta"><span>{item.category}</span><span className={`status-dot ${item.status}`}>{item.status}</span></div>
        <Link to={detailsPath} onClick={openItem} className="item-card-title-link"><h3>{item.title}</h3></Link>
        <p className="item-description">{item.description}</p>
        <div className="item-card-footer">
          <span title={item.location}><MapPin size={14}/>{item.location}</span>
          <span><CalendarDays size={14}/>{eventDate}</span>
        </div>
        {Number.isFinite(item.distanceKm) && <div className="item-card-distance"><MapPin size={13}/>{item.distanceKm.toFixed(2)} km away</div>}
        <div className="item-card-actions">
          <Link to={detailsPath} onClick={openItem} className="item-view-details">View details <ArrowUpRight size={15}/></Link>{item.type==="found"&&item.status==="open"&&String(item.owner?._id||item.owner)!==String(user?.id||user?._id)&&<button type="button" className="item-message-action" onClick={startMessage} disabled={messaging}>{messaging?<LoaderCircle size={15} className="findit-spin"/>:<MessageCircle size={15}/>} Message</button>}<BookmarkButton itemId={item._id} compact/>
          {actions}
        </div>
      </div>
    </article>
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}>
      <section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby={`item-auth-prompt-title-${item._id}`}>
        <button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button>
        <span className="auth-prompt-icon"><LockKeyhole size={27}/></span>
        <h2 id={`item-auth-prompt-title-${item._id}`}>Log in to view item details</h2>
        <p>Create a free account or log in to view this report and help reunite an item with its owner.</p>
        <div className="auth-prompt-actions">
          <Link to="/login" state={{ from: detailsPath }} className="auth-prompt-login">Log in</Link>
          <Link to="/register" state={{ from: detailsPath }} className="auth-prompt-register">Create account</Link>
        </div>
        <button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button>
      </section>
    </div>}
  </>;
}
