import { createContext,useCallback,useContext,useEffect,useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../services/api";
const FeatureContext=createContext(null);
export function FeatureProvider({children}){
 const {user}=useAuth();const [savedIds,setSavedIds]=useState([]);
 const refresh=useCallback(async()=>{if(!user){setSavedIds([]);return;}try{const {data}=await api.get("/user/saved/ids");setSavedIds(data.ids||[]);}catch{setSavedIds([]);}},[user]);
 useEffect(()=>{refresh();},[refresh]);
 const toggle=useCallback(async itemId=>{const saved=savedIds.includes(String(itemId));if(saved){await api.delete(`/user/saved/${itemId}`);setSavedIds(ids=>ids.filter(id=>id!==String(itemId)));return false;}await api.put(`/user/saved/${itemId}`);setSavedIds(ids=>[...ids,String(itemId)]);return true;},[savedIds]);
 return <FeatureContext.Provider value={{savedIds,toggleSaved:toggle,refreshSaved:refresh}}>{children}</FeatureContext.Provider>;
}
export function useFeatures(){const value=useContext(FeatureContext);if(!value)throw new Error("useFeatures must be used inside FeatureProvider");return value;}
