import { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UploadCloud, ShieldCheck } from "lucide-react";
import api from "../services/api";
import LocationAutocomplete from "../components/LocationAutocomplete";
import DatePicker from "../components/DatePicker";

const categories = ["Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];
const today = new Date().toISOString().slice(0, 10);

export default function CreateReport() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const type = params.get("type") === "found" ? "found" : "lost";
  const [form, setForm] = useState({ title: "", description: "", category: "Electronics", location: "", eventDate: today, color: "", identifyingDetails: "", contactPhone: "" });
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  function update(event) { setForm({...form, [event.target.name]: event.target.value}); }
  function chooseLocation(place) {
    setSelectedLocation(place);
    if (place) setForm(current => ({ ...current, location: place.label }));
  }
  function chooseImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { event.target.value = ""; setError("Choose a JPG, PNG, or WEBP image. HEIC photos are not supported yet."); return; }
    if (file.size > 5 * 1024 * 1024) { event.target.value = ""; setError("Image must be 5 MB or smaller."); return; }
    setImage(file); setPreview(URL.createObjectURL(file)); setError("");
  }
  async function submit(event) {
    event.preventDefault(); setError(""); setSaving(true);
    try {
      const body = new FormData();
      body.append("type", type);
      Object.entries(form).forEach(([key,value])=>body.append(key,value));
      if (selectedLocation) {
        body.append("latitude", selectedLocation.latitude);
        body.append("longitude", selectedLocation.longitude);
        body.append("address", selectedLocation.address || selectedLocation.label);
        body.append("city", selectedLocation.city || "");
        body.append("state", selectedLocation.state || "");
        body.append("country", selectedLocation.country || "");
        body.append("landmark", selectedLocation.landmark || "");
      }
      if (image) body.append("image", image);
      await api.post("/items", body);
      navigate("/dashboard", { state: { notice: "Your report has been published." } });
    } catch (err) { setError(err.response?.data?.message || "Could not publish your report. Please try again."); }
    finally { setSaving(false); }
  }
  return <main className="dashboard-page section-wrap report-page">
    <Link to="/dashboard" className="btn btn-ghost"><ArrowLeft size={16}/> Back to dashboard</Link>
    <div className="report-intro"><div className="eyebrow">COMMUNITY REPORT</div><h1>{type === "lost" ? "Report a lost item" : "Report a found item"}</h1><p className="muted">{type === "lost" ? "Tell the community what went missing. A few clear details can make all the difference." : "Help an item's owner find it again by sharing where and when you found it."}</p></div>
    <form className="report-form" onSubmit={submit}>
      {error && <p className="form-error">{error}</p>}
      <div className="form-section-title"><span>01</span><div><b>Item information</b><small>Describe the item as clearly as possible.</small></div></div>
      <div className="report-fields">
        <label className="field-wide">Item name *<input name="title" value={form.title} onChange={update} minLength="3" maxLength="100" required placeholder="e.g. Black leather wallet"/></label>
        <label>Category *<select name="category" value={form.category} onChange={update}>{categories.map(category=><option key={category}>{category}</option>)}</select></label>
        <label>Primary color<input name="color" value={form.color} onChange={update} maxLength="50" placeholder="e.g. Black"/></label>
        <label className="field-wide">Description *<textarea name="description" value={form.description} onChange={update} minLength="10" maxLength="2000" required rows="4" placeholder="Brand, model, visible marks, contents (avoid sharing sensitive personal information)…"/></label>
        <label className="field-wide">Distinctive details<textarea name="identifyingDetails" value={form.identifyingDetails} onChange={update} maxLength="500" rows="2" placeholder="Unique stickers, scratches, initials, or other details"/></label>
      </div>
      <div className="form-section-title"><span>02</span><div><b>When and where</b><small>Select a suggested place to enable nearby search. You can still enter a plain-text location.</small></div></div>
      <div className="report-fields">
        <div className="field-wide"><label>Location *</label><LocationAutocomplete value={form.location} onChange={value=>setForm(current=>({...current,location:value}))} onSelect={chooseLocation} placeholder="Search city, area, college, station or landmark"/></div>
        <div><DatePicker label={`Date ${type === "lost" ? "lost" : "found"} *`} value={form.eventDate} max={today} onChange={value=>setForm(current=>({...current,eventDate:value}))}/></div>
      </div>
      {selectedLocation && <p className="location-selected-note"><ShieldCheck size={15}/> Location coordinates saved for nearby search.</p>}
      <div className="form-section-title"><span>03</span><div><b>Add a photo</b><small>Optional. Upload one clear image, up to 5 MB.</small></div></div>
      <label className="upload-zone">{preview ? <img src={preview} alt="Selected item preview"/> : <><UploadCloud size={30}/><b>Choose an item photo</b><span>JPG, PNG or WEBP · Maximum 5 MB</span></>}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage}/></label>
      <div className="form-section-title"><span>04</span><div><b>Contact preference</b><small>Phone number is stored privately and is not shown on public listings.</small></div></div>
      <label className="contact-field">Phone number (optional)<input name="contactPhone" type="tel" value={form.contactPhone} onChange={update} maxLength="25" placeholder="Your preferred contact number"/></label>
      <div className="privacy-note"><ShieldCheck size={17}/> Your phone number is kept private. Never include passwords, OTPs, full ID numbers, or other sensitive details in a report.</div>
      <div className="report-actions"><button type="submit" className="btn btn-primary btn-large" disabled={saving}>{saving ? "Publishing…" : "Publish report"}</button><Link to="/dashboard" className="btn btn-outline btn-large">Cancel</Link></div>
    </form>
  </main>;
}
