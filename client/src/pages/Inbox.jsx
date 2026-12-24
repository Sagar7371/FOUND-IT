import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle,RefreshCw } from "lucide-react";
import api from "../services/api";
export default function Inbox(){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 async function load(){setLoading(true);setError("");try{const {data}=await api.get("/user/conversations");setRows(data.conversations||[]);}catch(e){setError(e.response?.data?.message||"Could not load your inbox.");}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 const apiOrigin=(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/api\/?$/,"");
 return <main className="dashboard-page section-wrap"><div className="dashboard-heading"><div><div className="eyebrow">PRIVATE MESSAGES</div><h1>Your inbox</h1><p className="muted">Conversations about FindIt reports.</p></div><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh</button></div>{error&&<p className="form-error">{error}</p>}{loading?<div className="page-loader">Loading conversations…</div>:rows.length?<div className="findit-inbox-list">{rows.map(c=><Link to={`/messages/${c._id}`} key={c._id} className="findit-inbox-row"><span className="findit-inbox-thumb">{c.item?.imageUrl?<img src={/^(https?:)?\/\//i.test(c.item.imageUrl)?c.item.imageUrl:`${apiOrigin}/${c.item.imageUrl.replace(/^\/+/, "")}`} alt={c.item?.title||"Item"}/>:<MessageCircle/>}</span><span className="findit-inbox-copy"><b>{c.item?.title||"Report unavailable"}</b><small>{c.lastMessage?.body||"No messages yet"} · {c.lastMessageAt?new Date(c.lastMessageAt).toLocaleString():""}</small><small>{c.participants?.map(p=>p.name).join(" · ")}</small></span>{c.unreadCount>0&&<span className="findit-unread">{c.unreadCount}</span>}</Link>)}</div>:<section className="empty-state"><span className="empty-icon"><MessageCircle/></span><h2>No conversations yet</h2><p>Open a report and select Message Reporter to start a conversation.</p></section>}</main>;
}
