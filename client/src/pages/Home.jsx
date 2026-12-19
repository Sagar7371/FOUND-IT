import { Link } from "react-router-dom";
import { ArrowRight, Search, ShieldCheck, HeartHandshake, PackageSearch, MapPin, Sparkles } from "lucide-react";
const features = [
  { icon: <PackageSearch/>, title: "Report in seconds", text: "Share a lost or found item with clear details and a photo." },
  { icon: <Search/>, title: "Search with ease", text: "Explore community reports and narrow results by category or location." },
  { icon: <ShieldCheck/>, title: "Safer reunions", text: "A secure account system helps keep conversations and reports organized." }
];
export default function Home() {
  return <main>
    <section className="hero section-wrap"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> COMMUNITY-POWERED LOST & FOUND</div><h1>Lost something?<br/><span>Let's bring it</span> back.</h1><p className="hero-text">A simple way to report lost belongings, share found items, and reconnect people with what matters.</p><div className="hero-actions"><Link className="btn btn-primary btn-large" to="/register">Get started <ArrowRight size={18}/></Link><Link className="btn btn-outline btn-large" to="/explore"><Search size={18}/> Explore items</Link></div><div className="trust-line"><ShieldCheck size={16}/> Built for communities. Designed for safer connections.</div></div>
    <div className="hero-visual"><div className="visual-orbit orbit-one"></div><div className="visual-orbit orbit-two"></div><div className="hero-illustration"><div className="illustration-circle"><PackageSearch size={88} strokeWidth={1.2}/></div><div className="illustration-spark spark-a">✦</div><div className="illustration-spark spark-b">✧</div></div><div className="floating-card card-top"><span className="mini-icon"><MapPin size={18}/></span><div><b>Location matters</b><small>Search around your area</small></div></div><div className="floating-card card-bottom"><span className="mini-icon green"><HeartHandshake size={18}/></span><div><b>Back where it belongs</b><small>One community, many connections</small></div></div></div></section>
    <section className="features section-wrap" id="how-it-works"><div className="section-heading"><div className="eyebrow">A BETTER WAY TO RECONNECT</div><h2>Small reports. <span>Big relief.</span></h2><p>Everything you need to make the search a little easier.</p></div><div className="feature-grid">{features.map(item=><article className="feature-card" key={item.title}><div className="feature-icon">{item.icon}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></section>
    <section className="cta-band section-wrap"><div><h2>Make someone's day a little better.</h2><p>Join FindIt and help lost things find their way home.</p></div><Link className="btn btn-white" to="/register">Join FindIt <ArrowRight size={17}/></Link></section>
    <footer className="footer section-wrap"><Link to="/" className="brand"><span className="brand-mark">F</span><span>Find<span className="brand-accent">It</span></span></Link><span>© {new Date().getFullYear()} FindIt. Built for community.</span></footer>
  </main>;
}
