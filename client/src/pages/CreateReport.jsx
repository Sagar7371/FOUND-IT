import { useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";

export default function CreateReport() {
  const [params] = useSearchParams();
  const type = params.get("type") === "found" ? "found" : "lost";
  return <main className="dashboard-page section-wrap">
    <Link to="/dashboard" className="btn btn-ghost"><ArrowLeft size={16}/> Back to dashboard</Link>
    <section className="empty-state">
      <span className="empty-icon"><Construction size={34}/></span>
      <div className="eyebrow" style={{justifyContent:"center"}}>PHASE 2 FEATURE</div>
      <h2>{type === "lost" ? "Report a lost item" : "Report a found item"}</h2>
      <p>The report form, image upload, and MongoDB item workflow are the next implementation phase.</p>
    </section>
  </main>;
}
