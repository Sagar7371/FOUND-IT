import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, SlidersHorizontal, PackageSearch, PlusCircle, LockKeyhole, MapPin, Sparkles } from "lucide-react";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
import LocationAutocomplete from "../components/LocationAutocomplete";
import FilterDropdown from "../components/FilterDropdown";
import DatePicker from "../components/DatePicker";
import { useAuth } from "../context/AuthContext";

const categories = ["All categories", "Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];
const radiusOptions = ["1", "5", "10", "25", "50", "100", "any"].map(value => ({ value, label: value === "any" ? "Any distance" : `${value} km` }));
const typeOptions = [{ value: "all", label: "Lost & Found" }, { value: "lost", label: "Lost items" }, { value: "found", label: "Found items" }];
const sortOptions = [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }, { value: "event-date", label: "Event date" }];


export default function Explore() {
  const { user } = useAuth();
  const routeLocation = useLocation();
  const initialSearch = new URLSearchParams(routeLocation.search);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);\n  const [naturalQuery,setNaturalQuery]=useState("");\n  const [interpreted,setInterpreted]=useState(null);\n  const [interpreting,setInterpreting]=useState(false);\n  const [interpretError,setInterpretError]=useState("");
  const [availableCategories, setAvailableCategories] = useState(categories.slice(1));
  const categoryOptions = [{ value: "All categories", label: "All categories" }, ...availableCategories.map(category => ({ value: category, label: category }))];
  const [filters, setFilters] = useState({ q: initialSearch.get("q") || "", type: "all", category: initialSearch.get("category") || "All categories", location: routeLocation.state?.browseFilters?.location || initialSearch.get("location") || "", sort: "newest", radius: routeLocation.state?.browseFilters?.radius || "10", dateFrom: "", dateTo: "" });
  const [selectedLocation, setSelectedLocation] = useState(routeLocation.state?.selectedLocation || null);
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

  useEffect(() => {
    api.get("/items/categories").then(({ data }) => {
      if (Array.isArray(data.categories)) {
        const merged = [...new Set([...categories.slice(1), ...data.categories.filter(Boolean)])];
        setAvailableCategories(merged);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => { loadItems(); }, [filters.type, filters.category, filters.sort, page]);
  async function interpretSearch(event){
    event.preventDefault();if(!naturalQuery.trim())return;setInterpreting(true);setInterpretError("");
    try{
      const {data}=await api.post("/user/search/interpret",{query:naturalQuery});
      const next=data.interpreted||{};setInterpreted(next);
      setFilters(current=>({...current,q:next.q||current.q,type:next.type||current.type,category:next.category||current.category,location:next.location||current.location,dateFrom:next.dateFrom||current.dateFrom,dateTo:next.dateTo||current.dateTo,radius:next.radius||current.radius}));
      setSelectedLocation(null);setPage(1);
      if(data.needsLocationSelection)setInterpretError("Select the suggested location in the location field to enable distance filtering.");
    }catch(e){setInterpretError(e.response?.data?.message||"Could not interpret this search. You can still use the manual filters.");}
    finally{setInterpreting(false);}
  }
  function updateFilter(key, value) { setFilters(current => ({ ...current, [key]: value })); setPage(1); }
  function submitSearch(event) {
    event.preventDefault();
    if (page !== 1) setPage(1);
    else loadItems();
  }

  return <main className="dashboard-page section-wrap">
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}><section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby="explore-auth-prompt-title"><button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button><span className="auth-prompt-icon"><LockKeyhole size={27}/></span><h2 id="explore-auth-prompt-title">Join FindIt to create a report</h2><p>Create a free account or log in to report a lost or found item and manage your submissions.</p><div className="auth-prompt-actions"><Link to="/login" state={{ from: "/dashboard/create-report" }} className="auth-prompt-login" onClick={() => setShowAuthPrompt(false)}>Log in</Link><Link to="/register" state={{ from: "/dashboard/create-report" }} className="auth-prompt-register" onClick={() => setShowAuthPrompt(false)}>Create account</Link></div><button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button></section></div>}
    <div className="explore-page-heading"><div><div className="eyebrow">COMMUNITY LISTINGS</div><h1>Explore lost & found items</h1><p className="muted">Find reports by keyword, category, date and nearby location.</p></div><div className="explore-report-actions"><Link className="btn btn-secondary" to="/dashboard/create-report?type=lost" onClick={handleCreateReport}><PlusCircle size={16}/> Report Lost</Link><Link className="btn btn-primary" to="/dashboard/create-report?type=found" onClick={handleCreateReport}><PlusCircle size={16}/> Report Found</Link></div></div>
    <form className="findit-natural-search" onSubmit={interpretSearch}><label><Sparkles size={18}/> Describe what you are looking for</label><div><input value={naturalQuery} onChange={e=>setNaturalQuery(e.target.value)} maxLength={300} placeholder="e.g. I lost a black wallet near railway station yesterday"/><button className="btn btn-primary" disabled={interpreting||naturalQuery.trim().length<3}><Sparkles size={16}/>{interpreting?"Understanding…":"Understand search"}</button></div>{interpreted&&<p className="findit-interpreted-note">Interpreted: {interpreted.type!=="all"?interpreted.type+" · ":""}{interpreted.category!=="All categories"?interpreted.category+" · ":""}{interpreted.location||"Any location"}{interpreted.radius?" · "+interpreted.radius+" km":""}. Review or edit the filters below, then apply.</p>}{interpretError&&<p className="form-error">{interpretError}</p>}</form>\n    <form className="explore-toolbar location-search-toolbar" onSubmit={submitSearch}>
      <label className="search-field"><Search size={18}/><input value={filters.q} onChange={event=>updateFilter("q",event.target.value)} placeholder="Search item, keyword or description" aria-label="Search reports"/></label>
      <div className="location-search-block"><LocationAutocomplete value={filters.location} onChange={value=>updateFilter("location",value)} onSelect={setSelectedLocation} placeholder="City, locality, college or landmark"/></div>
      <FilterDropdown label="Report type" value={filters.type} options={typeOptions} onChange={value=>updateFilter("type",value)}/>
      <FilterDropdown label="Category" value={filters.category} options={categoryOptions} onChange={value=>updateFilter("category",value)}/>
      <FilterDropdown label="Radius" value={filters.radius} options={radiusOptions} onChange={value=>updateFilter("radius",value)}/>
      <DatePicker label="From date" value={filters.dateFrom} max={filters.dateTo} onChange={value=>{setFilters(current=>({...current,dateFrom:value,dateTo:current.dateTo&&value&&current.dateTo<value?"":current.dateTo}));setPage(1);}}/>
      <DatePicker label="To date" value={filters.dateTo} min={filters.dateFrom} onChange={value=>updateFilter("dateTo",value)}/>
      <FilterDropdown label="Sort" value={filters.sort} options={sortOptions} onChange={value=>updateFilter("sort",value)}/>
      <button className="btn btn-primary location-search-submit" type="submit"><SlidersHorizontal size={16}/> Apply filters & search</button>
    </form>
    {selectedLocation && <p className="location-selected-note"><MapPin size={15}/> Searching around {selectedLocation.label} · {filters.radius === "any" ? "Any distance" : `${filters.radius} km radius`}</p>}
    {error && <p className="form-error">{error}</p>}
    <div className="listing-heading"><b>{loading ? "Loading reports…" : `${pagination?.total ?? items.length} reports found`}</b>{selectedLocation && <span>Sorted by nearest location</span>}</div>
    {loading ? <div className="page-loader">Loading community reports…</div> : items.length ? <><div className="items-grid">{items.map(item=><div className="location-result-card" key={item._id}><ItemCard item={item}/></div>)}</div>{pagination?.pages > 1 && <div className="location-pagination"><button type="button" disabled={page <= 1 || loading} onClick={()=>setPage(current=>current-1)}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button type="button" disabled={page >= pagination.pages || loading} onClick={()=>setPage(current=>current+1)}>Next</button></div>}</> : <section className="empty-state"><span className="empty-icon"><PackageSearch size={34}/></span><h2>No reports found</h2><p>Try a wider radius, another location or different filters. Reports without saved coordinates won't appear in radius results.</p></section>}
  </main>;
}
