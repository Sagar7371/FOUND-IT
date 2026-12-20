import { Link } from "react-router-dom";
import { ArrowRight, Bell, CalendarDays, Camera, CheckCircle2, GraduationCap, HeartHandshake, KeyRound, MapPin, Package, Search, ShieldCheck, Sparkles, TrainFront, Users, Wallet, Glasses, Headphones, Backpack } from "lucide-react";

const reports = [
  { title: "Wallet", place: "College Campus", date: "Dec 6, 2026", type: "Found", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&q=85", icon: Wallet },
  { title: "AirPods", place: "Railway Station", date: "Dec 5, 2026", type: "Lost", image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=85", icon: Headphones },
  { title: "Backpack", place: "Bus Stand", date: "Dec 4, 2026", type: "Found", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85", icon: Backpack },
  { title: "Spectacles", place: "College Campus", date: "Dec 3, 2026", type: "Lost", image: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=700&q=85", icon: Glasses }
];
const features = [
  { icon: Camera, title: "Report with Photos", text: "Add clear photos of lost or found items" },
  { icon: Search, title: "Smart Matching", text: "Find exact matches using AI" },
  { icon: MapPin, title: "Location-Based Search", text: "Discover items near you" },
  { icon: ShieldCheck, title: "Secure & Verified", text: "Trusted claim process" },
  { icon: Bell, title: "Real-Time Alerts", text: "Get instant notifications" },
  { icon: Users, title: "Admin Monitoring", text: "Prevent fraud & misuse" }
];

export default function Home() {
  return <main className="home-page">
    <section className="findit-hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-pill"><Sparkles size={14} fill="currentColor"/> Smart Lost & Found Platform</div>
          <h1>Lost Something?<br/>Let’s <span>Find It</span> Together.</h1>
          <p>Report lost items, discover found belongings,<br className="desktop-break"/> and reconnect with what matters.</p>
          <div className="hero-actions">
            <Link className="findit-btn findit-btn-primary" to="/dashboard/create-report"><SendIcon/> Report Lost Item <ArrowRight size={16}/></Link>
            <Link className="findit-btn findit-btn-outline" to="/dashboard/create-report?type=found"><Package size={17}/> Report Found Item</Link>
          </div>
        </div>
        <div className="hero-art" aria-label="Illustration of a magnifying glass searching for belongings">
          <div className="hero-scene-blur"/>
          <div className="hero-item item-wallet"><Wallet size={29}/></div>
          <div className="hero-item item-phone"><Package size={28}/></div>
          <div className="hero-item item-key"><KeyRound size={29}/></div>
          <div className="hero-item item-earbuds"><Headphones size={29}/></div>
          <div className="magnifier"><div className="magnifier-glass"><BriefcaseIcon/></div><div className="magnifier-handle"/></div>
          <div className="hero-hand-note">Because<br/>Every Item<br/>Matters...</div>
        </div>
      </div>
      <div className="hero-corner hero-corner-left"/><div className="hero-corner hero-corner-right"/>
    </section>

    <section className="feature-ribbon" id="how-it-works" aria-label="FindIt features">
      <div className="feature-ribbon-inner">{features.map(({icon: Icon,title,text}) => <div className="ribbon-feature" key={title}><span className="ribbon-icon"><Icon size={20} fill={title === "Smart Matching" ? "none" : "currentColor"}/></span><span><b>{title}</b><small>{text}</small></span></div>)}</div>
    </section>

    <section className="recent-section">
      <div className="recent-heading"><div><h2>Recent Reports</h2><p>Check out the latest lost and found items in your area.</p></div><Link to="/explore" className="view-all-link">View All Items <ArrowRight size={16}/></Link></div>
      <div className="recent-layout">
        <div className="recent-cards">{reports.map(({title,place,date,type,image,icon: Icon}) => <Link to="/explore" className="recent-card" key={title}><div className="recent-image"><img src={image} alt={title}/><span className={type.toLowerCase()+"-tag"}>{type}</span></div><div className="recent-card-info"><b><Icon size={13}/>{title}</b><span><MapPin size={12}/>{place}</span><span><CalendarDays size={12}/>{date}</span></div></Link>)}</div>
        <div className="reunite-card"><div className="reunite-pin"><MapPin size={36}/></div><div><h3>Together,<br/>Let’s Reunite!</h3><p>A smarter way to recover<br/>your lost belongings.</p><Link to="/register">Join FindIt Today <ArrowRight size={14}/></Link></div></div>
      </div>
    </section>

    <section className="trust-strip"><div className="trust-brand"><GraduationCap size={24}/><b>IIT</b></div><div className="trust-brand"><TrainFront size={24}/><b>Railway</b></div><span className="trust-divider"/><p>Trusted by students, travelers and communities</p><span className="trust-divider"/><div className="trust-brand"><GraduationCap size={24}/><b>Universities</b></div><div className="trust-brand"><ShieldCheck size={24}/><b>Public Places</b></div></section>
    <footer className="home-footer" id="contact"><Link to="/" className="home-brand"><span className="home-brand-mark"><Search size={22}/></span>FindIt</Link><span>© 2026 FindIt — Because every item matters.</span><div><Link to="/explore">Browse</Link><a href="#how-it-works">How It Works</a><a href="#contact">Contact</a></div></footer>
  </main>;
}
function SendIcon(){return <span className="send-glyph">➤</span>}
function BriefcaseIcon(){return <Package size={66} strokeWidth={1.5}/>}
