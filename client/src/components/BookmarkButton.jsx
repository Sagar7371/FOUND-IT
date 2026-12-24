import { useState } from "react";
import { Bookmark,LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useFeatures } from "../context/FeatureContext";
import { useNavigate,useLocation } from "react-router-dom";
export default function BookmarkButton({itemId,compact=false}){
 const {user}=useAuth();const {savedIds,toggleSaved}=useFeatures();const navigate=useNavigate(),route=useLocation();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const saved=savedIds.includes(String(itemId));
 async function click(){if(!user){navigate("/login",{state:{from:route.pathname}});return;}setBusy(true);setError("");try{await toggleSaved(itemId);}catch(e){setError(e.response?.data?.message||"Could not update saved reports.");}finally{setBusy(false);}}
 return <span className="findit-bookmark-wrap"><button type="button" className={`findit-bookmark ${saved?"is-saved":""} ${compact?"compact":""}`} onClick={click} disabled={busy} aria-pressed={saved} aria-label={saved?"Remove saved report":"Save report"} title={saved?"Remove from saved reports":"Save report"}>{busy?<LoaderCircle size={16} className="findit-spin"/>:<Bookmark size={16} fill={saved?"currentColor":"none"}/>}<span>{compact?"":saved?"Saved":"Save"}</span></button>{error&&<small role="alert">{error}</small>}</span>;
}
