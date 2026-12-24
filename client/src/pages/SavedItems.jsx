import { useEffect,useState } from "react";
import { Bookmark,RefreshCw } from "lucide-react";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
export default function SavedItems(){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[page,setPage]=useState(1),[pagination,setPagination]=useState(null);
 async function load(){setLoading(true);setError("");try{const {data}=await api.get("/user/saved",{params:{page,limit:12}});setItems(data.items||[]);setPagination(data.pagination||null);}catch(e){setError(e.response?.data?.message||"Could not load saved reports.");}finally{setLoading(false);}}
 useEffect(()=>{load();},[page]);
 return <main className="dashboard-page section-wrap"><div className="dashboard-heading"><div><div className="eyebrow">YOUR COLLECTION</div><h1>Saved reports</h1><p className="muted">Reports you bookmarked for quick access.</p></div><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh</button></div>{error&&<p className="form-error">{error}</p>}{loading?<div className="page-loader">Loading saved reports…</div>:items.length?<div className="items-grid">{items.map(item=><ItemCard key={item._id} item={item}/>)}</div>:<section className="empty-state"><span className="empty-icon"><Bookmark size={30}/></span><h2>No saved reports yet</h2><p>Use the bookmark button on a report to save it here.</p></section>}{pagination?.pages>1&&<div className="location-pagination"><button type="button" disabled={page<=1||loading} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button type="button" disabled={page>=pagination.pages||loading} onClick={()=>setPage(p=>p+1)}>Next</button></div>}</main>;
}
