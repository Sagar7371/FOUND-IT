import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Backpack, BadgeCheck, BookOpen, BriefcaseBusiness,
  Camera, CheckCircle2, ChevronRight, FileText, HeartHandshake, KeyRound,
  Laptop, LockKeyhole, MapPin, Package, Search, ShieldCheck, Sparkles,
  Watch, Wallet, Boxes, Users, RotateCcw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import ItemCard from "../components/ItemCard";
import LocationAutocomplete from "../components/LocationAutocomplete";

const categoryCards = [
  { name: "Electronics", icon: Laptop, description: "Phones, laptops and gadgets" },
  { name: "Bags & Wallets", icon: Wallet, description: "Bags, purses and wallets" },
  { name: "Keys", icon: KeyRound, description: "Keys and keychains" },
  { name: "Documents", icon: FileText, description: "Cards, IDs and papers" },
  { name: "Accessories", icon: Watch, description: "Watches and personal items" },
  { name: "Clothing", icon: Backpack, description: "Clothes and everyday wear" },
  { name: "Books & Stationery", icon: BookOpen, description: "Books and study essentials" },
  { name: "Other", icon: Boxes, description: "Other important belongings" }
];

const steps = [
  { icon: Camera, number: "01", title: "Report an item", text: "Share the item name, category, date, location and a photo when you have one." },
  { icon: Search, number: "02", title: "Discover reports", text: "Browse community reports and narrow results by keyword, category, date or location." },
  { icon: HeartHandshake, number: "03", title: "Reconnect safely", text: "Compare identifying details and verify ownership before arranging a handover." }
];

const benefits = [
  { icon: MapPin, title: "Location-based discovery", text: "Search reports by place and radius when location coordinates are available." },
  { icon: Camera, title: "Photo-supported reports", text: "Add an item photo to make a report easier for the community to recognise." },
  { icon: Search, title: "Flexible report search", text: "Filter by report type, category, date and keywords." },
  { icon: LockKeyhole, title: "Account-based reporting", text: "Sign in to create and manage your own lost and found reports." },
  { icon: BadgeCheck, title: "Clear report status", text: "See whether a report is open or marked as resolved." },
  { icon: Users, title: "Community-powered", text: "Bring local communities, campuses and public places together." }
];

const emptyStats = { totalReports: 0, lostItems: 0, foundItems: 0, successfullyReunited: 0 };

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [overview, setOverview] = useState({ stats: emptyStats, categories: [], recentItems: [] });
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [recentTab, setRecentTab] = useState("all");
  const [location, setLocation] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [radius, setRadius] = useState("10");

  useEffect(() => {
    let active = true;
    api.get("/items/overview")
      .then(({ data }) => {
        if (active) setOverview({
          stats: { ...emptyStats, ...(data.stats || {}) },
          categories: Array.isArray(data.categories) ? data.categories : [],
          recentItems: Array.isArray(data.recentItems) ? data.recentItems : []
        });
      })
      .catch(error => {
        if (active) setOverviewError(error.response?.data?.message || "Community data could not be loaded right now.");
      })
      .finally(() => { if (active) setOverviewLoading(false); });
    return () => { active = false; };
  }, []);

  const recentItems = useMemo(() => recentTab === "all"
    ? overview.recentItems
    : overview.recentItems.filter(item => item.type === recentTab), [overview.recentItems, recentTab]);

  function requireAccount(event) {
    if (!user) { event.preventDefault(); setShowAuthPrompt(true); }
  }

  function openLocationSearch(event) {
    event.preventDefault();
    navigate("/explore", {
      state: {
        browseFilters: { location, radius },
        selectedLocation
      }
    });
  }

  const statCards = [
    { label: "Total reports", value: overview.stats.totalReports, icon: Package },
    { label: "Lost items", value: overview.stats.lostItems, icon: Search },
    { label: "Found items", value: overview.stats.foundItems, icon: CheckCircle2 },
    { label: "Successfully reunited", value: overview.stats.successfullyReunited, icon: HeartHandshake }
  ];

  return <main className="aurora-home" id="top">
    {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}>
      <section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby="home-auth-prompt-title">
        <button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button>
        <span className="auth-prompt-icon"><LockKeyhole size={27}/></span>
        <h2 id="home-auth-prompt-title">Join FindIt to create a report</h2>
        <p>Create a free account or log in to report a lost or found item and manage your submissions.</p>
        <div className="auth-prompt-actions">
          <Link to="/login" state={{ from: "/dashboard/create-report" }} className="auth-prompt-login">Log in</Link>
          <Link to="/register" state={{ from: "/dashboard/create-report" }} className="auth-prompt-register">Create account</Link>
        </div>
        <button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button>
      </section>
    </div>}

    <section className="aurora-hero">
      <div className="aurora-orb aurora-orb-one"/><div className="aurora-orb aurora-orb-two"/>
      <div className="aurora-hero-inner">
        <div className="aurora-hero-copy">
          <span className="aurora-eyebrow"><Sparkles size={14}/> COMMUNITY-POWERED LOST & FOUND</span>
          <h1>Every lost item deserves a <span>second chance.</span></h1>
          <p>Discover lost belongings, report found items and reconnect people with what matters. One helpful report can make a real difference.</p>
          <div className="aurora-hero-actions">
            <Link to="/dashboard/create-report?type=lost" onClick={requireAccount} className="aurora-button aurora-button-primary">Report lost item <ArrowRight size={17}/></Link>
            <Link to="/dashboard/create-report?type=found" onClick={requireAccount} className="aurora-button aurora-button-glass">Report found item <Package size={17}/></Link>
            <Link to="/explore" className="aurora-text-link">Browse items <ArrowUpRight size={17}/></Link>
          </div>
          <div className="aurora-hero-note"><ShieldCheck size={16}/> Browse public reports. Sign in when you’re ready to publish one.</div>
        </div>
        <div className="aurora-hero-visual" aria-label="Illustration representing searching for lost belongings">
          <div className="aurora-visual-ring ring-one"/><div className="aurora-visual-ring ring-two"/>
          <div className="aurora-visual-core"><div className="aurora-search-glass"><Search size={76} strokeWidth={1.5}/></div><div className="aurora-core-spark"><Sparkles size={25}/></div></div>
          <div className="aurora-float-card float-wallet"><span><Wallet size={21}/></span><div><b>Lost wallet?</b><small>Start with a search</small></div></div>
          <div className="aurora-float-card float-pin"><span><MapPin size={21}/></span><div><b>Nearby reports</b><small>Explore your community</small></div></div>
          <div className="aurora-float-dot dot-one"/><div className="aurora-float-dot dot-two"/>
        </div>
      </div>
      <div className="aurora-hero-bottom"><span>FindIt connects people with their belongings</span><span><span className="aurora-live-dot"/> Real community reports</span></div>
    </section>

    <section className="aurora-stats-section" aria-label="FindIt community statistics">
      <div className="aurora-stats-grid">
        {statCards.map(({ label, value, icon: Icon }) => <article className="aurora-stat-card" key={label}>
          <span className="aurora-stat-icon"><Icon size={20}/></span>
          <div><strong>{overviewLoading ? "—" : value.toLocaleString("en-IN")}</strong><span>{label}</span></div>
        </article>)}
      </div>
      {overviewError && <p className="aurora-data-note" role="status">{overviewError}</p>}
    </section>

    <section className="aurora-section aurora-category-section" id="categories">
      <div className="aurora-section-heading">
        <div><span className="aurora-kicker">EXPLORE CATEGORIES</span><h2>Start with what you’re <span>looking for.</span></h2><p>Choose a category to discover matching lost and found reports.</p></div>
        <Link to="/explore" className="aurora-section-link">All reports <ArrowRight size={16}/></Link>
      </div>
      <div className="aurora-category-grid">
        {categoryCards.map(({ name, icon: Icon, description }) => {
          const count = overview.categories.find(category => category.name === name)?.count ?? 0;
          return <Link to={`/explore?category=${encodeURIComponent(name)}`} className="aurora-category-card" key={name}>
            <span className="aurora-category-icon"><Icon size={22}/></span>
            <span className="aurora-category-copy"><b>{name}</b><small>{description}</small><em>{overviewLoading ? "Loading count…" : `${count.toLocaleString("en-IN")} reports`}</em></span>
            <ChevronRight size={18} className="aurora-category-arrow"/>
          </Link>;
        })}
      </div>
    </section>

    <section className="aurora-recent-section" id="recent-reports">
      <div className="aurora-section aurora-recent-inner">
        <div className="aurora-section-heading">
          <div><span className="aurora-kicker">FROM THE COMMUNITY</span><h2>Recently <span>reported items.</span></h2><p>Explore the latest open reports published by FindIt members.</p></div>
          <Link to="/explore" className="aurora-section-link">View all reports <ArrowRight size={16}/></Link>
        </div>
        <div className="aurora-tabs" role="tablist" aria-label="Filter recent reports">
          {[["all","All items"],["lost","Lost items"],["found","Found items"]].map(([value,label]) => <button type="button" role="tab" aria-selected={recentTab===value} className={recentTab===value?"active":""} onClick={()=>setRecentTab(value)} key={value}>{label}</button>)}
        </div>
        {overviewLoading ? <div className="aurora-loading-state"><RotateCcw size={20} className="aurora-spin"/> Loading recent reports…</div>
          : overviewError ? <div className="aurora-empty-state"><Package size={30}/><b>Reports are unavailable</b><span>Refresh the page to try loading community reports again.</span></div>
          : recentItems.length ? <div className="aurora-recent-grid">{recentItems.slice(0,4).map(item=><ItemCard item={item} key={item._id}/>)}</div>
          : <div className="aurora-empty-state"><Package size={30}/><b>{recentTab==="all"?"No reports have been published yet":`No ${recentTab} reports yet`}</b><span>When community members publish reports, they’ll appear here.</span><Link to="/dashboard/create-report" onClick={requireAccount}>Be the first to report an item <ArrowRight size={15}/></Link></div>}
      </div>
    </section>

    <section className="aurora-location-section" id="nearby">
      <div className="aurora-location-panel">
        <div className="aurora-location-copy"><span className="aurora-kicker">DISCOVER AROUND YOU</span><h2>Find items <span>near you.</span></h2><p>Search reports by a city, neighbourhood, campus or landmark. Use your current location for radius-based discovery.</p>
          <form className="aurora-location-form" onSubmit={openLocationSearch}>
            <LocationAutocomplete value={location} onChange={value=>{setLocation(value);setSelectedLocation(null);}} onSelect={setSelectedLocation} placeholder="Enter a city, area or landmark"/>
            <label className="aurora-radius-label"><span>Search radius</span><select value={radius} onChange={event=>setRadius(event.target.value)}><option value="1">1 km</option><option value="5">5 km</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option><option value="any">Any distance</option></select></label>
            <button type="submit" className="aurora-button aurora-button-primary">Search nearby reports <ArrowRight size={16}/></button>
          </form>
        </div>
        <div className="aurora-location-art"><div className="aurora-map-grid"/><div className="aurora-map-pin pin-main"><MapPin size={31}/></div><div className="aurora-map-pin pin-small pin-a"><Package size={17}/></div><div className="aurora-map-pin pin-small pin-b"><KeyRound size={17}/></div><div className="aurora-map-circle circle-a"/><div className="aurora-map-circle circle-b"/><span className="aurora-map-label label-a">Community</span><span className="aurora-map-label label-b">Nearby search</span></div>
      </div>
    </section>

    <section className="aurora-section aurora-how-section" id="how-it-works">
      <div className="aurora-section-heading centered"><div><span className="aurora-kicker">SIMPLE STEPS, REAL HELP</span><h2>How <span>FindIt works.</span></h2><p>A clear path from a missing belonging to a possible reunion.</p></div></div>
      <div className="aurora-steps-grid">{steps.map(({ icon: Icon, number, title, text })=><article className="aurora-step-card" key={number}><div className="aurora-step-top"><span className="aurora-step-icon"><Icon size={23}/></span><b>{number}</b></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>

    <section className="aurora-benefits-section" id="why-findit">
      <div className="aurora-section">
        <div className="aurora-section-heading centered"><div><span className="aurora-kicker">BUILT AROUND WHAT MATTERS</span><h2>A more thoughtful way to <span>find and return.</span></h2><p>Practical tools that help people share useful information and discover relevant reports.</p></div></div>
        <div className="aurora-benefits-grid">{benefits.map(({ icon: Icon, title, text })=><article className="aurora-benefit-card" key={title}><span><Icon size={21}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div>
    </section>

    <section className="aurora-final-cta">
      <div className="aurora-cta-glow"/>
      <div><span className="aurora-kicker">A SMALL ACT CAN MEAN A LOT</span><h2>Found something? <span>Make someone’s day.</span></h2><p>Your small action could help someone reconnect with something important.</p></div>
      <div className="aurora-cta-actions"><Link to="/dashboard/create-report?type=found" onClick={requireAccount} className="aurora-button aurora-button-white">Report found item <ArrowRight size={16}/></Link><Link to="/explore" className="aurora-button aurora-button-cta-outline">Explore reports</Link></div>
    </section>

    <footer className="aurora-footer" id="contact">
      <div className="aurora-footer-main">
        <div className="aurora-footer-brand"><Link to="/" className="aurora-brand"><span className="aurora-brand-mark"><Search size={20}/></span>FindIt</Link><p>A community-powered platform to report, discover and help reunite lost belongings.</p></div>
        <div className="aurora-footer-links"><b>Explore</b><Link to="/explore">Browse reports</Link><a href="#categories">Categories</a><a href="#nearby">Find nearby</a></div>
        <div className="aurora-footer-links"><b>Quick links</b><Link to="/dashboard/create-report" onClick={requireAccount}>Report an item</Link><a href="#how-it-works">How it works</a><a href="#why-findit">Why FindIt</a></div>
        <div className="aurora-footer-links"><b>Account</b>{user?<Link to="/dashboard">My dashboard</Link>:<><Link to="/login">Log in</Link><Link to="/register">Create account</Link></>}<a href="#top" onClick={event=>{event.preventDefault();window.scrollTo({top:0,behavior:"smooth"});}}>Back to top ↑</a></div>
      </div>
      <div className="aurora-footer-bottom"><span>© {new Date().getFullYear()} FindIt. All rights reserved.</span><span>Built to help belongings find their way home.</span></div>
    </footer>
  </main>;
}
