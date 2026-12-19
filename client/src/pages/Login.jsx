import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [form,setForm]=useState({email:"",password:""}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(event){event.preventDefault();setError("");setBusy(true);try{const user=await login(form);navigate(user.role==="admin"?"/admin":"/dashboard");}catch(err){setError(err.response?.data?.message||"Unable to log in. Please try again.");}finally{setBusy(false);}}
  return <main className="auth-page"><section className="auth-card"><div className="auth-symbol"><LockKeyhole/></div><div className="eyebrow">WELCOME BACK</div><h1>Log in to FindIt</h1><p className="muted">Continue your search and stay connected.</p><form onSubmit={submit} className="form-stack"><label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" autoComplete="current-password" required placeholder="Enter your password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="form-error">{error}</div>}<button className="btn btn-primary btn-full btn-large" disabled={busy}>{busy?"Logging in…":"Log in"} <ArrowRight size={17}/></button></form><p className="auth-switch">New to FindIt? <Link to="/register">Create an account</Link></p></section></main>;
}
