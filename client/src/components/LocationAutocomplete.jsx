import { useEffect, useRef, useState } from "react";
import { MapPin, LocateFixed, LoaderCircle } from "lucide-react";
import api from "../services/api";

export default function LocationAutocomplete({ value, onChange, onSelect, placeholder = "Search city, area, college or landmark", showCurrentLocation = true }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const requestId = useRef(0);
  const rootRef = useRef(null);

  useEffect(() => {
    const query = String(value || "").trim();
    if (query.length < 3) { setSuggestions([]); setOpen(false); return; }
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/locations/search", { params: { q: query } });
        if (requestId.current === id) {
          setSuggestions(data.suggestions || []);
          setOpen(true);
        }
      } catch {
        if (requestId.current === id) setError("Location suggestions are temporarily unavailable. You can still search by text.");
      } finally {
        if (requestId.current === id) setLoading(false);
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [value]);

  function choose(place) {
    onChange(place.label);
    onSelect?.(place);
    setSuggestions([]);
    setOpen(false);
    setError("");
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Your browser does not support location access. Search for a place manually.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const { latitude, longitude } = position.coords;
        const { data } = await api.get("/locations/reverse", { params: { lat: latitude, lng: longitude } });
        choose(data.location);
      } catch {
        setError("Could not identify your current location. Please search manually.");
      } finally {
        setLocating(false);
      }
    }, geoError => {
      setLocating(false);
      if (geoError.code === 1) setError("Location permission was denied. You can enter a place manually.");
      else if (geoError.code === 2) setError("Your location is unavailable. Please try manual search.");
      else setError("Location request timed out. Please try again.");
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  return <div className="location-autocomplete" ref={rootRef}>
    <div className="location-input-wrap">
      <MapPin size={18} aria-hidden="true"/>
      <input value={value} onChange={event => { onChange(event.target.value); onSelect?.(null); setOpen(true); }} onFocus={() => suggestions.length && setOpen(true)} placeholder={placeholder} autoComplete="off" aria-label="Search location"/>
      {loading && <LoaderCircle className="location-spinner" size={17}/>}
      {showCurrentLocation && <button type="button" className="location-current-btn" onClick={useCurrentLocation} disabled={locating}>{locating ? <LoaderCircle size={15} className="location-spinner"/> : <LocateFixed size={15}/>}<span>{locating ? "Locating…" : "Use my location"}</span></button>}
    </div>
    {open && suggestions.length > 0 && <div className="location-suggestions" role="listbox">{suggestions.map((place,index)=><button type="button" role="option" key={`${place.latitude}-${place.longitude}-${index}`} onClick={()=>choose(place)}><MapPin size={15}/><span>{place.label}</span></button>)}</div>}
    {error && <small className="location-help location-error">{error}</small>}
    {!error && value?.trim().length >= 3 && !loading && open && suggestions.length === 0 && <small className="location-help">No matching places found. Try a nearby city, landmark or station.</small>}
  </div>;
}
