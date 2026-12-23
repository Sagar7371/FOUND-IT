import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, PackageSearch } from "lucide-react";
import api from "../services/api";
import ItemCard from "../components/ItemCard";

const categories = ["All categories", "Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];

export default function Explore() {
  const [filters, setFilters] = useState({ q: "", type: "all", category: "All categories", location: "", sort: "newest" });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
  return <main className="browse-page dashboard-page section-wrap">
    <div className="browse-heading"><div><span className="eyebrow">COMMUNITY LISTINGS</span><h1>Browse Lost & Found Items</h1><p>Search reports and help reunite people with their belongings.</p></div><span className="browse-live"><i/> Live reports</span></div>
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
