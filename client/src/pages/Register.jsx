import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Register() {
  const { register }=useAuth();const navigate=useNavigate();const [form,setForm]=useState({name:"",email:"",password:""});const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();
    setError("");
    const name=form.name.trim();
    const email=form.email.trim().toLowerCase();
    if(name.length<2){setError("Name must contain at least 2 characters.");return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setError("Enter a valid email address.");return;}
    if(form.password.length<8){setError("Password must be at least 8 characters.");return;}
    setBusy(true);
    try{
      await register({name,email,password:form.password});
      navigate("/dashboard");
    }catch(err){
      if(!err.response) setError("The server is unreachable. Start the FindIt server and try again.");
      else setError(err.response?.data?.message||"Unable to create your account. Please try again.");
    }finally{setBusy(false);}
  }
  return <main className="auth-page"><section className="auth-card"><div className="auth-symbol"><UserPlus/></div><div className="eyebrow">JOIN THE COMMUNITY</div><h1>Create your account</h1><p className="muted">A little detail can help bring something back.</p><form onSubmit={submit} className="form-stack"><label>Full name<input autoComplete="name" required minLength="2" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" autoComplete="new-password" required minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="form-error">{error}</div>}<button className="btn btn-primary btn-full btn-large" disabled={busy}>{busy?"Creating account…":"Create account"} <ArrowRight size={17}/></button></form><p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p></section></main>;
}
