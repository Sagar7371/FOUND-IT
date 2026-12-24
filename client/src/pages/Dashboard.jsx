import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Search, Plus, Package, Clock3, CheckCircle2, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
import { Bookmark,MessageCircle } from "lucide-react";

export default function Dashboard() {
  const {user}=useAuth();
  const location=useLocation();
  const [items,setItems]=useState([]);
  const [summary,setSummary]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState(location.state?.notice || "");
  const [activityTab,setActivityTab]=useState("all");
  async function loadMine(){try{const {data}=await api.get("/user/dashboard");setItems(data.items||[]);setSummary(data.summary||null);}catch(err){setError(err.response?.data?.message||"Could not load your reports.");}finally{setLoading(false);}}
  useEffect(()=>{loadMine();},[]);
  async function removeItem(id){if(!window.confirm("Delete this report permanently?"))return;try{await api.delete(`/items/${id}`);setItems(current=>current.filter(item=>item._id!==id));setNotice("Report deleted.");}catch(err){setError(err.response?.data?.message||"Could not delete report.");}}
  const resolved=items.filter(item=>item.status==="resolved").length;
  const visibleItems=items.filter(item=>activityTab==="all"||(activityTab==="lost"&&item.type==="lost"&&item.status==="open")||(activityTab==="found"&&item.type==="found"&&item.status==="open")||(activityTab==="resolved"&&item.status==="resolved"));
  return <main className="dashboard-page section-wrap">
    <div className="dashboard-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h1 className="dashboard-welcome-title">Welcome back, {user?.name?.split(" ")[0]}.</h1><p className="muted">Keep track of your reports and explore community listings.</p></div><Link to="/explore" className="btn btn-outline"><Search size={17}/> Explore items</Link></div>
    {notice&&<p className="success-message">{notice}</p>}{error&&<p className="form-error">{error}</p>}
    <div className="stats-grid"><article className="stat-card"><span className="stat-icon"><Bookmark/></span><span className="stat-label">Saved reports</span><strong>{summary?.savedItems??"—"}</strong><small><Link to="/saved">Open saved items</Link></small></article><article className="stat-card"><span className="stat-icon"><MessageCircle/></span><span className="stat-label">Unread messages</span><strong>{summary?.unreadMessages??"—"}</strong><small><Link to="/inbox">Open inbox</Link></small></article><article className="stat-card"><span className="stat-icon"><Package/></span><span className="stat-label">Your reports</span><strong>{summary?.totalReports??items.length}</strong><small>All reports you have published</small></article><article className="stat-card"><span className="stat-icon amber"><Clock3/></span><span className="stat-label">Open reports</span><strong>{(summary?.activeLostReports??0)+(summary?.activeFoundReports??0)}</strong><small>Active lost and found reports</small></article><article className="stat-card"><span className="stat-icon green"><CheckCircle2/></span><span className="stat-label">Resolved</span><strong>{summary?.resolvedReports??resolved}</strong><small>Reports marked as resolved</small></article></div>
    <section className="dashboard-panel"><div className="eyebrow">YOUR TOOLS</div><div className="dashboard-feature-links"><Link to="/saved" className="btn btn-outline"><Bookmark size={16}/> Saved Items</Link><Link to="/inbox" className="btn btn-outline"><MessageCircle size={16}/> Messages</Link></div><div className="eyebrow">GET STARTED</div><h2>What would you like to do?</h2><p className="muted">Create a report or browse items shared by the community.</p><div className="action-grid"><Link to="/dashboard/create-report?type=lost" className="action-tile"><span className="action-icon"><Plus/></span><b>Report a lost item</b><small>Tell the community what went missing.</small><ArrowUpRight className="action-arrow"/></Link><Link to="/dashboard/create-report?type=found" className="action-tile"><span className="action-icon violet"><Package/></span><b>Report a found item</b><small>Help its owner find it again.</small><ArrowUpRight className="action-arrow"/></Link></div></section>
    <section className="my-reports"><div className="findit-dashboard-tabs" role="tablist" aria-label="Filter your reports">{[{id:"all",label:"All reports"},{id:"lost",label:"My Lost"},{id:"found",label:"My Found"},{id:"resolved",label:"Resolved"}].map(tab=><button type="button" role="tab" aria-selected={activityTab===tab.id} className={activityTab===tab.id?"active":""} onClick={()=>setActivityTab(tab.id)} key={tab.id}>{tab.label}</button>)}</div><div className="listing-heading"><div><div className="eyebrow">YOUR ACTIVITY</div><h2>My reports</h2></div><span>{items.length} total</span></div>
      {loading?<div className="page-loader">Loading your reports…</div>:visibleItems.length?<div className="items-grid">{visibleItems.map(item=><ItemCard key={item._id} item={item} actions={<button className="btn btn-ghost delete-report" onClick={()=>removeItem(item._id)}><Trash2 size={15}/> Delete report</button>}/>)}</div>:<div className="empty-state"><span className="empty-icon"><Package/></span><h2>{items.length?"No reports in this view":"No reports yet"}</h2><p>{items.length?"Choose another activity tab to see your reports.":"Your lost and found reports will appear here."}</p></div>}
    </section>
  </main>;
}
