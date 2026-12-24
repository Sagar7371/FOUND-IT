import { useEffect,useState } from "react";
import { Link,useNavigate,useParams } from "react-router-dom";
import { ArrowLeft,CalendarDays,MapPin,UserRound,MessageCircle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BookmarkButton from "../components/BookmarkButton";
const API_ORIGIN=(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/api\/?$/,"");
export default function ItemDetails(){
 const {id}=useParams(),{user}=useAuth(),navigate=useNavigate();const [item,setItem]=useState(null),[error,setError]=useState(""),[starting,setStarting]=useState(false);
 useEffect(()=>{let active=true;api.get(`/items/${id}`).then(({data})=>{if(active)setItem(data.item);}).catch(e=>{if(active)setError(e.response?.data?.message||"Unable to load this report.");});return()=>{active=false;};},[id]);
 async function messageReporter(){if(!user){navigate("/login",{state:{from:`/items/${id}`}});return;}setStarting(true);setError("");try{const {data}=await api.post(`/user/conversations/item/${id}`);navigate(`/messages/${data.conversationId}`);}catch(e){setError(e.response?.data?.message||"Could not start a conversation.");}finally{setStarting(false);}}
 if(error&&!item)return <main className="dashboard-page section-wrap"><Link to="/explore" className="btn btn-ghost"><ArrowLeft size={16}/> Back to explore</Link><p className="form-error">{error}</p></main>;
 if(!item)return <div className="page-loader">Loading item details…</div>;
 const own=String(item.owner?._id)===String(user?.id||user?._id);
 return <main className="dashboard-page section-wrap"><Link to="/explore" className="btn btn-ghost"><ArrowLeft size={16}/> Back to explore</Link><section className="item-detail"><div className="item-detail-image">{item.imageUrl?<img src={item.imageUrl.startsWith("http")?item.imageUrl:`${API_ORIGIN}${item.imageUrl}`} alt={item.title}/>:<div className="item-image-placeholder"><span>No image uploaded</span></div>}</div><div className="item-detail-content"><span className={`item-type-badge inline-badge ${item.type}`}>{item.type==="lost"?"Lost item":"Found item"}</span><h1>{item.title}</h1><p className="muted">{item.description}</p><div className="detail-facts"><span><MapPin size={17}/>{item.location}</span><span><CalendarDays size={17}/>{new Date(item.eventDate).toLocaleDateString()}</span><span><UserRound size={17}/>{item.owner?.name||"Community member"}</span></div><div className="detail-info"><b>Category</b><span>{item.category}</span>{item.color&&<><b>Color</b><span>{item.color}</span></>}</div><p className="privacy-note">Private identifying details are shared only with the report owner through appropriate verification. Do not post sensitive information publicly.</p><div className="item-detail-actions"><BookmarkButton itemId={item._id}/>{!own&&item.status==="open"&&<button className="btn btn-primary" onClick={messageReporter} disabled={starting}><MessageCircle size={16}/>{starting?"Opening…":"Message Reporter"}</button>}</div>{error&&<p className="form-error">{error}</p>}</div></section></main>;
}
