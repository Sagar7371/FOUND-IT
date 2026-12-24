import { useEffect,useRef,useState } from "react";
import { Link,useParams } from "react-router-dom";
import { ArrowLeft,Send,RefreshCw } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
export default function Conversation(){
 const {id}=useParams(),{user}=useAuth();const [conversation,setConversation]=useState(null),[messages,setMessages]=useState([]),[body,setBody]=useState(""),[loading,setLoading]=useState(true),[sending,setSending]=useState(false),[error,setError]=useState("");const bottom=useRef(null);
 async function load(){try{const {data}=await api.get(`/user/conversations/${id}`);setConversation(data.conversation);setMessages(data.messages||[]);setError("");}catch(e){setError(e.response?.data?.message||"Could not load this conversation.");}finally{setLoading(false);}}
 useEffect(()=>{load();const timer=setInterval(load,6000);return()=>clearInterval(timer);},[id]);
 useEffect(()=>{bottom.current?.scrollIntoView({behavior:"smooth"});},[messages.length]);
 async function send(e){e.preventDefault();const text=body.trim();if(!text||sending)return;setSending(true);try{const {data}=await api.post(`/user/conversations/${id}/messages`,{body:text});setMessages(m=>[...m,data.message]);setBody("");setError("");}catch(e){setError(e.response?.data?.message||"Message could not be sent.");}finally{setSending(false);}}
 const other=conversation?.participants?.find(p=>String(p._id)!==String(user?.id||user?._id));
 return <main className="dashboard-page section-wrap"><Link to="/inbox" className="btn btn-ghost"><ArrowLeft size={16}/> Inbox</Link>{loading?<div className="page-loader">Loading conversation…</div>:error&&!conversation?<p className="form-error">{error}</p>:<section className="findit-chat-window"><header><div><b>{other?.name||"FindIt member"}</b><small>Regarding: {conversation?.item?.title||"Report"}</small></div><button className="btn btn-ghost" onClick={load}><RefreshCw size={15}/> Refresh</button></header><div className="findit-chat-messages">{messages.map(m=><article key={m._id} className={String(m.sender?._id||m.sender)===String(user?.id||user?._id)?"mine":"theirs"}><p>{m.body}</p><small>{m.sender?.name||"Member"} · {new Date(m.createdAt).toLocaleString()}</small></article>)}<div ref={bottom}/></div>{error&&<p className="form-error">{error}</p>}<form onSubmit={send}><input value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} placeholder="Write a message…" aria-label="Write a message"/><button className="btn btn-primary" disabled={sending||!body.trim()}><Send size={16}/> Send</button></form></section>}</main>;
}
