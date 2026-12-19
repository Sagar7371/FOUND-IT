import { ShieldCheck, Users, PackageSearch, Flag } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function AdminDashboard() {
  const {user}=useAuth();
  return <main className="dashboard-page section-wrap"><div className="dashboard-heading"><div><div className="eyebrow">ADMINISTRATION</div><h1>Admin dashboard</h1><p className="muted">Welcome, {user?.name}. Manage the FindIt platform from one place.</p></div><span className="role-pill"><ShieldCheck size={16}/> Administrator</span></div>
  <div className="stats-grid"><article className="stat-card"><span className="stat-icon"><Users/></span><span className="stat-label">Registered users</span><strong>—</strong><small>Analytics module planned</small></article><article className="stat-card"><span className="stat-icon amber"><PackageSearch/></span><span className="stat-label">Item reports</span><strong>—</strong><small>Reports module planned</small></article><article className="stat-card"><span className="stat-icon green"><Flag/></span><span className="stat-label">Open flags</span><strong>—</strong><small>Moderation module planned</small></article></div><section className="dashboard-panel"><h2>Platform controls</h2><p className="muted">User management, report moderation, analytics, and platform settings will be added in the next development phases.</p></section></main>;
}
