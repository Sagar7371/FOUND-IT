import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, PackageSearch, PlusCircle, LockKeyhole, MapPin } from "lucide-react";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
import LocationAutocomplete from "../components/LocationAutocomplete";
import { useAuth } from "../context/AuthContext";

const categories = ["All categories", "Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];
const radii = ["1", "5", "10", "25", "50", "100", "any"];

export default function Explore() {
  const { user } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [filters, setFilters] = useState({ q: "", type: "all", category: "All categories", location: "", sort: "newest", radius: "10", dateFrom: "", dateTo: "" });
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function handleCreateReport(event) {
    if (!user) { event.preventDefault(); setShowAuthPrompt(true); }
  }

  async function loadItems(event) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 12 };
      if (filters.q.trim()) params.q = filters.q.trim();
      if (filters.type !== "all") params.type = filters.type;
      if (filters.category !== "All categories") params.category = filters.category;
      if (filters.location.trim() && !selectedLocation) params.location = filters.location.trim();
      if (filters.sort) params.sort = filters.sort;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;
      if (selectedLocation) {
        params.lat = selectedLocation.latitude;
        params.lng = selectedLocation.longitude;
        params.radius = filters.radius;
      }
      const { data } = await api.get("/items", { params });
      setItems(data.items || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load reports. Please try again.");
    } finally { setLoading(false); }
  }

  useEffect(() => { loadItems(); }, [filters.type, filters.category, filters.sort, page]);
  function updateFilter(key, value) { setFilters(current => ({ ...current, [key]: value })); }
  function submitSearch(event) {
    event.preventDefault();
    if (page !== 1) setPage(1);
    else loadItems();
  }

  return <main className="dashboard-page section-wrap">
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}><section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby="explore-auth-prompt-title"><button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button><span className="auth-prompt-icon"><LockKeyhole size={27}/></span><h2 id="explore-auth-prompt-title">Join FindIt to create a report</h2><p>Create a free account or log in to report a lost or found item and manage your submissions.</p><div className="auth-prompt-actions"><Link to="/login" state={{ from: "/dashboard/create-report" }} className="auth-prompt-login" onClick={() => setShowAuthPrompt(false)}>Log in</Link><Link to="/register" state={{ from: "/dashboard/create-report" }} className="auth-prompt-register" onClick={() => setShowAuthPrompt(false)}>Create account</Link></div><button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button></section></div>}
    <div className="explore-page-heading"><div><div className="eyebrow">COMMUNITY LISTINGS</div><h1>Explore lost & found items</h1><p className="muted">Find reports by keyword, category, date and nearby location.</p></div><div className="explore-report-actions"><Link className="btn btn-secondary" to="/dashboard/create-report?type=lost" onClick={handleCreateReport}><PlusCircle size={16}/> Report Lost</Link><Link className="btn btn-primary" to="/dashboard/create-report?type=found" onClick={handleCreateReport}><PlusCircle size={16}/> Report Found</Link></div></div>
    <form className="explore-toolbar location-search-toolbar" onSubmit={submitSearch}>
      <label className="search-field"><Search size={18}/><input value={filters.q} onChange={event=>updateFilter("q",event.target.value)} placeholder="Search item, keyword or description"/></label>
      <div className="location-search-block"><LocationAutocomplete value={filters.location} onChange={value=>updateFilter("location",value)} onSelect={setSelectedLocation} placeholder="City, locality, college or landmark"/></div>
      <label className="filter-select-label"><span>Report type</span><select className="filter-input" value={filters.type} onChange={event=>updateFilter("type",event.target.value)}><option value="all">Lost & Found</option><option value="lost">Lost items</option><option value="found">Found items</option></select></label>
      <label className="filter-select-label"><span>Category</span><select className="filter-input" value={filters.category} onChange={event=>updateFilter("category",event.target.value)}>{categories.map(category=><option key={category}>{category}</option>)}</select></label>
      <label className="filter-select-label"><span>Radius</span><select className="filter-input" value={filters.radius} onChange={event=>updateFilter("radius",event.target.value)}>{radii.map(radius=><option key={radius} value={radius}>{radius === "any" ? "Any distance" : `${radius} km`}</option>)}</select></label>
      <label className="filter-select-label"><span>From date</span><input className="filter-input" type="date" value={filters.dateFrom} onChange={event=>updateFilter("dateFrom",event.target.value)}/></label>
      <label className="filter-select-label"><span>To date</span><input className="filter-input" type="date" value={filters.dateTo} onChange={event=>updateFilter("dateTo",event.target.value)}/></label>
      <label className="filter-select-label"><span>Sort</span><select className="filter-input" value={filters.sort} onChange={event=>updateFilter("sort",event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="event-date">Event date</option></select></label>
      <button className="btn btn-primary location-search-submit" type="submit"><SlidersHorizontal size={16}/> Search nearby</button>
    </form>
    {selectedLocation && <p className="location-selected-note"><MapPin size={15}/> Searching around {selectedLocation.label} · {filters.radius === "any" ? "Any distance" : `${filters.radius} km radius`}</p>}
    {error && <p className="form-error">{error}</p>}
    <div className="listing-heading"><b>{loading ? "Loading reports…" : `${pagination?.total ?? items.length} reports found`}</b>{selectedLocation && <span>Sorted by nearest location</span>}</div>
    {loading ? <div className="page-loader">Loading community reports…</div> : items.length ? <><div className="items-grid">{items.map(item=><div className="location-result-card" key={item._id}><ItemCard item={item}/>{Number.isFinite(item.distanceKm) && <div className="distance-chip"><MapPin size={13}/>{item.distanceKm.toFixed(2)} km away</div>}</div>)}</div>{pagination?.pages > 1 && <div className="location-pagination"><button type="button" disabled={page <= 1 || loading} onClick={()=>setPage(current=>current-1)}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button type="button" disabled={page >= pagination.pages || loading} onClick={()=>setPage(current=>current+1)}>Next</button></div>}</> : <section className="empty-state"><span className="empty-icon"><PackageSearch size={34}/></span><h2>No reports found</h2><p>Try a wider radius, another location or different filters. Reports without saved coordinates won't appear in radius results.</p></section>}
  </main>;
}
