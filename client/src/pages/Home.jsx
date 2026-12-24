import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, Bell, CalendarDays, Camera, CheckCircle2, GraduationCap, HeartHandshake, KeyRound, MapPin, Package, Search, ShieldCheck, Sparkles, TrainFront, Users, Wallet, Glasses, Headphones, Backpack, ClipboardList, MessageCircle, BadgeCheck, MapPinned, LockKeyhole, Building2, Smartphone, FileSearch, ChevronRight } from "lucide-react";

const reports = [
  { title:"Wallet",place:"College Campus",date:"Dec 6, 2026",type:"Found",image:"https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&q=85",icon:Wallet },
  { title:"AirPods",place:"Railway Station",date:"Dec 5, 2026",type:"Lost",image:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=85",icon:Headphones },
  { title:"Backpack",place:"Bus Stand",date:"Dec 4, 2026",type:"Found",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85",icon:Backpack },
  { title:"Spectacles",place:"College Campus",date:"Dec 3, 2026",type:"Lost",image:"https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=700&q=85",icon:Glasses }
];
const features = [
  {icon:Camera,title:"Report with Photos",text:"Add clear photos of lost or found items"},
  {icon:Search,title:"Smart Matching",text:"Discover similar item reports"},
  {icon:MapPin,title:"Location-Based Search",text:"Discover items near you"},
  {icon:ShieldCheck,title:"Secure & Verified",text:"A safer, guided claim process"},
  {icon:Bell,title:"Stay Updated",text:"Keep track of report activity"},
  {icon:Users,title:"Community Support",text:"Help your community reconnect"}
];
const categories = [
  {icon:Smartphone,title:"Phones & Electronics",desc:"Phones, laptops, chargers and gadgets"},
  {icon:Wallet,title:"Wallets & Cards",desc:"Wallets, ID cards and documents"},
  {icon:KeyRound,title:"Keys & Accessories",desc:"Keys, watches, jewellery and more"},
  {icon:Backpack,title:"Bags & Luggage",desc:"Backpacks, handbags and suitcases"},
  {icon:Glasses,title:"Personal Items",desc:"Glasses, clothing and daily essentials"},
  {icon:Package,title:"Other Belongings",desc:"Anything important that needs a way home"}
];
const steps = [
  {number:"01",icon:ClipboardList,title:"Create a report",desc:"Choose Lost or Found, add the item name, category, location, date and a clear description."},
  {number:"02",icon:FileSearch,title:"Browse possible matches",desc:"Search reports and compare item details, photos and locations to spot a possible match."},
  {number:"03",icon:HeartHandshake,title:"Connect & reunite",desc:"Use the report information to coordinate a safe return with the rightful owner."}
];
const faqs = [
  {q:"Is FindIt free to use?",a:"FindIt is designed as a community lost-and-found platform. You can create an account, browse reports and submit lost or found item reports without a paid AI service."},
  {q:"What details should I add to a report?",a:"Add a clear item title, category, approximate location, date, description and a photo if available. Avoid publishing sensitive personal information such as full ID numbers or private contact details."},
  {q:"How do I claim an item?",a:"Find a potentially matching found-item report and review its details. Be prepared to describe distinguishing features that are not publicly visible so ownership can be checked."},
  {q:"Does FindIt guarantee that an item will be recovered?",a:"No platform can guarantee recovery. FindIt helps people publish, discover and compare reports; the actual return depends on the information available and cooperation between users."}
];

export default function Home() {
 const { user } = useAuth();
 const [showAuthPrompt, setShowAuthPrompt] = useState(false);
 function requireAccount(event) {
  if (!user) { event.preventDefault(); setShowAuthPrompt(true); }
 }
 return <main className="home-page" id="top">
  {showAuthPrompt && <div className="auth-prompt-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowAuthPrompt(false); }}><section className="auth-prompt-modal" role="dialog" aria-modal="true" aria-labelledby="auth-prompt-title"><button type="button" className="auth-prompt-close" aria-label="Close" onClick={() => setShowAuthPrompt(false)}>×</button><span className="auth-prompt-icon"><LockKeyhole size={27}/></span><h2 id="auth-prompt-title">Join FindIt to create a report</h2><p>Create a free account or log in to report a lost or found item and manage your submissions.</p><div className="auth-prompt-actions"><Link to="/login" state={{ from: "/dashboard/create-report" }} className="auth-prompt-login" onClick={() => setShowAuthPrompt(false)}>Log in</Link><Link to="/register" state={{ from: "/dashboard/create-report" }} className="auth-prompt-register" onClick={() => setShowAuthPrompt(false)}>Create account</Link></div><button type="button" className="auth-prompt-dismiss" onClick={() => setShowAuthPrompt(false)}>Maybe later</button></section></div> }
  <section className="findit-hero"><div className="hero-inner"><div className="hero-copy">
   <div className="hero-pill"><Sparkles size={14} fill="currentColor"/> Smart Lost & Found Platform</div>
   <h1>Lost Something?<br/>Let’s <span>Find It</span> Together.</h1>
   <p>Report lost items, discover found belongings,<br className="desktop-break"/> and reconnect with what matters.</p>
   <div className="hero-actions"><Link className="findit-btn findit-btn-primary" to="/dashboard/create-report" onClick={requireAccount}><span className="send-glyph">➤</span> Report Lost Item <ArrowRight size={16}/></Link><Link className="findit-btn findit-btn-outline" to="/dashboard/create-report?type=found" onClick={requireAccount}><Package size={17}/> Report Found Item</Link></div>
  </div><div className="hero-art" aria-label="Illustration of a magnifying glass searching for belongings">
   <div className="hero-scene-blur"/><div className="hero-item item-wallet"><Wallet size={29}/></div><div className="hero-item item-phone"><Package size={28}/></div><div className="hero-item item-key"><KeyRound size={29}/></div><div className="hero-item item-earbuds"><Headphones size={29}/></div><div className="magnifier"><div className="magnifier-glass"><Package size={66} strokeWidth={1.5}/></div><div className="magnifier-handle"/></div><div className="hero-hand-note">Because<br/>Every Item<br/>Matters...</div>
  </div></div><div className="hero-corner hero-corner-left"/><div className="hero-corner hero-corner-right"/></section>

  <section className="feature-ribbon" aria-label="FindIt features"><div className="feature-ribbon-inner">{features.map(({icon:Icon,title,text})=><div className="ribbon-feature" key={title}><span className="ribbon-icon"><Icon size={20}/></span><span><b>{title}</b><small>{text}</small></span></div>)}</div></section>

  <section className="recent-section"><div className="recent-heading"><div><h2>Recent Reports</h2><p>Explore examples of the belongings people can report on FindIt.</p></div><Link to="/explore" className="view-all-link">Browse All Items <ArrowRight size={16}/></Link></div>
   <div className="recent-layout"><div className="recent-cards">{reports.map(({title,place,date,type,image,icon:Icon})=><Link to="/explore" className="recent-card" key={title}><div className="recent-image"><img src={image} alt={title}/><span className={type.toLowerCase()+"-tag"}>{type}</span></div><div className="recent-card-info"><b><Icon size={13}/>{title}</b><span><MapPin size={12}/>{place}</span><span><CalendarDays size={12}/>{date}</span></div></Link>)}</div>
   <div className="reunite-card"><div className="reunite-pin"><MapPin size={36}/></div><div><h3>Together,<br/>Let’s Reunite!</h3><p>A smarter way to recover<br/>your lost belongings.</p><Link to="/register">Join FindIt Today <ArrowRight size={14}/></Link></div></div></div>
  </section>

  <section className="landing-section category-section" id="categories"><div className="landing-section-heading"><span className="landing-kicker">BROWSE BY CATEGORY</span><h2>Whatever you’ve lost, <span>start here.</span></h2><p>Explore common item categories and find reports that may match what you’re looking for.</p></div>
   <div className="category-grid">{categories.map(({icon:Icon,title,desc})=><Link to="/explore" className="category-card" key={title}><span className="category-icon"><Icon size={23}/></span><span className="category-copy"><b>{title}</b><small>{desc}</small></span><ChevronRight className="category-arrow" size={18}/></Link>)}</div><div className="section-center-action"><Link to="/explore" className="section-outline-btn">Explore all reports <ArrowRight size={16}/></Link></div>
  </section>

  <section className="landing-section how-section" id="how-it-works"><div className="landing-section-heading"><span className="landing-kicker">SIMPLE. CLEAR. COMMUNITY-POWERED.</span><h2>How <span>FindIt</span> works</h2><p>Three simple steps to help a lost belonging find its way back.</p></div>
   <div className="steps-grid">{steps.map(({number,icon:Icon,title,desc})=><article className="step-card" key={number}><div className="step-top"><span className="step-icon"><Icon size={23}/></span><b>{number}</b></div><h3>{title}</h3><p>{desc}</p></article>)}</div>
  </section>

  <section className="about-section" id="about"><div className="about-inner"><div className="about-visual"><div className="about-orbit orbit-a"/><div className="about-orbit orbit-b"/><div className="about-center-icon"><HeartHandshake size={62}/></div><span className="about-float float-one"><Search size={18}/> Discover</span><span className="about-float float-two"><BadgeCheck size={18}/> Reconnect</span></div>
   <div className="about-copy"><span className="landing-kicker">WHY FINDIT EXISTS</span><h2>Because every item has a <span>story.</span></h2><p>Misplacing something important can disrupt your day. FindIt brings lost and found reports into one organised place, making it easier for people in campuses, workplaces, transit hubs and local communities to help each other.</p><ul><li><CheckCircle2 size={18}/> One place to publish lost and found reports</li><li><CheckCircle2 size={18}/> Clear item details, categories and locations</li><li><CheckCircle2 size={18}/> Community-driven discovery and recovery</li><li><CheckCircle2 size={18}/> Account-based access and report management</li></ul><Link to="/register" className="findit-btn findit-btn-primary">Become a member <ArrowRight size={16}/></Link></div>
  </div></section>

  <section className="landing-section safety-section" id="safety"><div className="landing-section-heading"><span className="landing-kicker">YOUR TRUST MATTERS</span><h2>Find things. <span>Stay careful.</span></h2><p>Helpful tools and sensible precautions make the recovery process safer.</p></div>
   <div className="safety-grid"><article className="safety-card"><span><LockKeyhole size={23}/></span><h3>Account-based reporting</h3><p>Sign in to manage your reports and keep your activity organised.</p></article><article className="safety-card"><span><MapPinned size={23}/></span><h3>Useful location details</h3><p>Share an approximate public location instead of exposing private addresses.</p></article><article className="safety-card"><span><BadgeCheck size={23}/></span><h3>Verify before handover</h3><p>Ask the claimant to describe unique details before returning an item.</p></article><article className="safety-card"><span><MessageCircle size={23}/></span><h3>Meet in a safe place</h3><p>Arrange handovers in a public, well-lit place and take someone along if needed.</p></article></div>
   <p className="safety-note"><ShieldCheck size={16}/> FindIt helps people discover reports; always verify ownership and use your judgement before handing over an item.</p>
  </section>

  <section className="faq-section" id="faq"><div className="landing-section-heading"><span className="landing-kicker">NEED A LITTLE CLARITY?</span><h2>Frequently asked <span>questions</span></h2><p>Quick answers to help you get started with FindIt.</p></div><div className="faq-list">{faqs.map(({q,a})=><details className="faq-item" key={q}><summary><span>{q}</span><ChevronRight size={19}/></summary><p>{a}</p></details>)}</div></section>

  <section className="final-cta"><div className="final-cta-copy"><span className="landing-kicker">LET’S BRING BELONGINGS BACK</span><h2>Someone may have found<br/>what you’re looking for.</h2><p>Join the FindIt community. Post a report, browse items and help make a reunion happen.</p></div><div className="final-cta-actions"><Link to="/register" className="final-cta-primary">Create free account <ArrowRight size={17}/></Link><Link to="/explore" className="final-cta-secondary">Browse reports</Link></div></section>

  <section className="trust-strip"><div className="trust-brand"><GraduationCap size={24}/><b>Students</b></div><div className="trust-brand"><TrainFront size={24}/><b>Travelers</b></div><span className="trust-divider"/><p>Built for campuses, workplaces and local communities</p><span className="trust-divider"/><div className="trust-brand"><Building2 size={24}/><b>Universities</b></div><div className="trust-brand"><ShieldCheck size={24}/><b>Public Places</b></div></section>
  <footer className="home-footer" id="contact"><div className="footer-main"><Link to="/" className="home-brand"><span className="home-brand-mark"><Search size={22}/></span>FindIt</Link><p>A community-powered way to report, discover and reunite lost belongings.</p></div><div className="footer-links"><b>Explore</b><Link to="/explore">Browse reports</Link><Link to="/dashboard/create-report" onClick={requireAccount}>Report an item</Link><a href="#categories">Categories</a></div><div className="footer-links"><b>FindIt</b><a href="#about">About us</a><a href="#how-it-works">How it works</a><a href="#safety">Safety tips</a><a href="#faq">FAQs</a></div><div className="footer-bottom" id="footer"><span>© 2026 FindIt. All rights reserved.</span><span>Made to help belongings find their way home.</span><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});}}>Back to top ↑</a></div></footer>
 </main>;
}
