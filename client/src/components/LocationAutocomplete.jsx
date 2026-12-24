import { useEffect, useRef, useState } from "react";
import { MapPin, LocateFixed, LoaderCircle, RotateCw } from "lucide-react";
import api from "../services/api";

export default function LocationAutocomplete({ value, onChange, onSelect, placeholder = "Search city, area, college or landmark", showCurrentLocation = true }) {
  const [suggestions,setSuggestions]=useState([]);
  const [loading,setLoading]=useState(false);
  const [locating,setLocating]=useState(false);
  const [error,setError]=useState("");
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(0);
  const [retryCount,setRetryCount]=useState(0);
  const requestId=useRef(0);
  const rootRef=useRef(null);
  const selectedLabel=useRef("");

  useEffect(()=>{
    const query=String(value||"").trim();
    if(query.length<3 || query===selectedLabel.current){setSuggestions([]);setLoading(false);return;}
    const id=++requestId.current;
    const controller=new AbortController();
    setLoading(true);setError("");
    const timer=setTimeout(async()=>{
      try{
        const {data}=await api.get("/locations/search",{params:{q:query},signal:controller.signal});
        if(requestId.current===id){setSuggestions(Array.isArray(data.suggestions)?data.suggestions:[]);setOpen(true);setActive(0);}
      }catch(err){
        if(requestId.current===id && err.code!=="ERR_CANCELED"){
          setError(err.response?.status===429?"Too many location searches. Wait a moment and retry.":"Location suggestions couldn't load. Retry or search by typing the full location.");
          setOpen(true);
        }
      }finally{if(requestId.current===id)setLoading(false);}
    },450);
    return()=>{clearTimeout(timer);controller.abort();};
  },[value,retryCount]);

  useEffect(()=>{
    const outside=event=>{if(rootRef.current&&!rootRef.current.contains(event.target))setOpen(false);};
    const escape=event=>{if(event.key==="Escape")setOpen(false);};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[]);

  function choose(place){
    selectedLabel.current=place.label;
    onChange(place.label);onSelect?.(place);setSuggestions([]);setOpen(false);setError("");
  }
  function handleKeyDown(event){
    if(event.key==="ArrowDown"&&suggestions.length){event.preventDefault();setOpen(true);setActive(i=>(i+1)%suggestions.length);}
    else if(event.key==="ArrowUp"&&suggestions.length){event.preventDefault();setActive(i=>(i-1+suggestions.length)%suggestions.length);}
    else if(event.key==="Enter"&&open&&suggestions[active]){event.preventDefault();choose(suggestions[active]);}
    else if(event.key==="Escape")setOpen(false);
  }
  function useCurrentLocation(){
    if(!navigator.geolocation){setError("Your browser does not support location access. Search manually.");return;}
    setLocating(true);setError("");
    navigator.geolocation.getCurrentPosition(async position=>{
      try{
        const {latitude,longitude}=position.coords;
        const {data}=await api.get("/locations/reverse",{params:{lat:latitude,lng:longitude}});
        choose({...data.location,latitude,longitude});
      }catch{setError("Could not identify your current location. Please search manually.");}
      finally{setLocating(false);}
    },err=>{
      setLocating(false);
      setError(err.code===1?"Location permission was denied. Enter a place manually.":err.code===2?"Your location is unavailable. Try manual search.":"Location request timed out. Please try again.");
    },{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
  }
  return <div className="location-autocomplete" ref={rootRef}>
    <div className="location-input-wrap">
      <MapPin size={18} aria-hidden="true"/>
      <input value={value} onChange={event=>{selectedLabel.current="";onChange(event.target.value);onSelect?.(null);setOpen(true);}} onKeyDown={handleKeyDown} onFocus={()=>{if(suggestions.length||error)setOpen(true);}} placeholder={placeholder} autoComplete="off" aria-label="Search location" aria-expanded={open} aria-controls="location-suggestion-list"/>
      {loading&&<LoaderCircle className="location-spinner" size={17}/>}
      {showCurrentLocation&&<button type="button" className="location-current-btn" onClick={useCurrentLocation} disabled={locating}>{locating?<LoaderCircle size={15} className="location-spinner"/>:<LocateFixed size={15}/>}<span>{locating?"Locating…":"Use my location"}</span></button>}
    </div>
    {open&&(suggestions.length>0||error||(!loading&&value.trim().length>=3))&&<div className="location-suggestions" id="location-suggestion-list" role="listbox">
      {loading&&<div className="location-suggestion-status"><LoaderCircle size={15} className="location-spinner"/> Searching locations…</div>}
      {!loading&&error&&<div className="location-suggestion-status error">{error}<button type="button" onClick={()=>{setError("");setSuggestions([]);setRetryCount(count=>count+1);}}> <RotateCw size={13}/> Retry</button></div>}
      {!loading&&!error&&suggestions.length===0&&<div className="location-suggestion-status">No locations found. Try a nearby city or landmark.</div>}
      {suggestions.map((place,index)=><button type="button" role="option" aria-selected={active===index} className={active===index?"active":""} key={`${place.latitude}-${place.longitude}-${index}`} onMouseEnter={()=>setActive(index)} onClick={()=>choose(place)}><MapPin size={15}/><span>{place.label}</span></button>)}
    </div>}
  </div>;
}
