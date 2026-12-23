import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, PackageSearch, PlusCircle, LockKeyhole } from "lucide-react";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
import { useAuth } from "../context/AuthContext";

const categories = ["All categories", "Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];

export default function Explore() {
  const { user } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [filters, setFilters] = useState({ q: "", type: "all", category: "All categories", location: "", sort: "newest" });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function handleCreateReport(event, type) {
    if (!user) {
      event.preventDefault();
      setShowAuthPrompt(true);
    }
  }

  async function loadItems() {
    setLoading(true); setError("");
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([key, value]) => value && value !== "all" && value !== "All categories"));
      const { data } = await api.get("/items", { params });
      setItems(data.items);
    } catch (err) { setError(err.response?.data?.message || "Could not load reports."); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadItems(); }, [filters.type, filters.category, filters.sort]);
  function submitSearch(event) { event.preventDefault(); loadItems(); }

  return <main className="dashboard-page section-wrap">
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}><section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby="explore-auth-prompt-title"><button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button><span className="auth-prompt-icon"><LockKeyhole size={27}/></span><h2 id="explore-auth-prompt-title">Join FindIt to create a report</h2><p>Create a free account or log in to report a lost or found item and manage your submissions.</p><div className="auth-prompt-actions"><Link to="/login" state={{ from: "/dashboard/create-report" }} className="auth-prompt-login" onClick={() => setShowAuthPrompt(false)}>Log in</Link><Link to="/register" state={{ from: "/dashboard/create-report" }} className="auth-prompt-register" onClick={() => setShowAuthPrompt(false)}>Create account</Link></div><button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button></section></div>}
    <div className="explore-page-heading"><div><div className="eyebrow">COMMUNITY LISTINGS</div><h1>Explore lost & found items</h1><p className="muted">Search community reports and help reunite people with their belongings.</p></div><div className="explore-report-actions"><Link className="btn btn-secondary" to="/dashboard/create-report?type=lost" onClick={event => handleCreateReport(event, "lost")}><PlusCircle size={16}/> Report Lost</Link><Link className="btn btn-primary" to="/dashboard/create-report?type=found" onClick={event => handleCreateReport(event, "found")}><PlusCircle size={16}/> Report Found</Link></div></div>
    <form className="explore-toolbar" onSubmit={submitSearch}>
      <label className="search-field"><Search size={18}/><input value={filters.q} onChange={e=>setFilters({...filters,q:e.target.value})} placeholder="Search by item, keyword or description"/></label>
      <input className="filter-input" value={filters.location} onChange={e=>setFilters({...filters,location:e.target.value})} placeholder="Location"/>
      <select className="filter-input" value={filters.type} onChange={e=>setFilters({...filters,type:e.target.value})}><option value="all">Lost & Found</option><option value="lost">Lost items</option><option value="found">Found items</option></select>
      <select className="filter-input" value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select>
      <select className="filter-input" value={filters.sort} onChange={e=>setFilters({...filters,sort:e.target.value})}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="event-date">Event date</option></select>
      <button className="btn btn-primary" type="submit"><SlidersHorizontal size={16}/> Search</button>
    </form>
    {error && <p className="form-error">{error}</p>}
    <div className="listing-heading"><b>{loading ? "Loading reports…" : `${items.length} reports found`}</b></div>
    {loading ? <div className="page-loader">Loading community reports…</div> : items.length ? <div className="items-grid">{items.map(item=><ItemCard key={item._id} item={item}/>)}</div> : <section className="empty-state"><span className="empty-icon"><PackageSearch size={34}/></span><h2>No reports found</h2><p>Try changing your filters or be the first to report an item.</p></section>}
  </main>;
}
