import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

const pad = value => String(value).padStart(2, "0");
const formatLocal = date => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
const parseLocal = value => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};
const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const weekdays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export default function DatePicker({ label, value, onChange, min, max, placeholder = "Select date" }) {
  const selected = parseLocal(value);
  const today = new Date();
  const [open,setOpen] = useState(false);
  const [view,setView] = useState(() => selected ? new Date(selected.getFullYear(),selected.getMonth(),1) : new Date(today.getFullYear(),today.getMonth(),1));
  const [focusDate,setFocusDate] = useState(selected || today);
  const root = useRef(null);
  const minDate = parseLocal(min);
  const maxDate = parseLocal(max);
  const cells = useMemo(() => {
    const first = new Date(view.getFullYear(),view.getMonth(),1);
    const mondayOffset = (first.getDay()+6)%7;
    const start = new Date(first.getFullYear(),first.getMonth(),1-mondayOffset);
    return Array.from({length:42},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i));
  },[view]);
  useEffect(() => {
    const outside = event => { if(root.current && !root.current.contains(event.target)) setOpen(false); };
    const escape = event => { if(event.key==="Escape") setOpen(false); };
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return () => {document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[]);
  function disabled(date) {
    const key=formatLocal(date);
    return (minDate && key<formatLocal(minDate)) || (maxDate && key>formatLocal(maxDate));
  }
  function moveMonth(amount) { setView(current=>new Date(current.getFullYear(),current.getMonth()+amount,1)); }
  function choose(date) {
    if(disabled(date)) return;
    onChange(formatLocal(date)); setOpen(false);
  }
  function keyboard(event,date) {
    const delta = {"ArrowLeft":-1,"ArrowRight":1,"ArrowUp":-7,"ArrowDown":7}[event.key];
    if(delta) {
      event.preventDefault();
      const next=new Date(date.getFullYear(),date.getMonth(),date.getDate()+delta);
      setFocusDate(next); setView(new Date(next.getFullYear(),next.getMonth(),1));
    } else if(event.key==="Enter" || event.key===" ") {event.preventDefault();choose(date);}
  }
  return <div className="findit-date-picker" ref={root}>
    <label className="findit-date-label">{label}
      <button type="button" className="findit-date-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setView(new Date((selected||today).getFullYear(),(selected||today).getMonth(),1));setFocusDate(selected||today);setOpen(v=>!v);}}>
        <CalendarDays size={16}/><span>{selected ? selected.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : placeholder}</span>
        {value && <span role="button" tabIndex={0} className="findit-date-clear" aria-label={`Clear ${label}`} onClick={event=>{event.stopPropagation();onChange("");setOpen(false);}} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();event.stopPropagation();onChange("");setOpen(false);}}}><X size={14}/></span>}
      </button>
    </label>
    {open && <section className="findit-calendar-popover" role="dialog" aria-label={`${label} calendar`}>
      <header className="findit-calendar-header">
        <button type="button" aria-label="Previous month" onClick={()=>moveMonth(-1)}><ChevronLeft size={18}/></button>
        <strong>{monthNames[view.getMonth()]} {view.getFullYear()}</strong>
        <button type="button" aria-label="Next month" onClick={()=>moveMonth(1)}><ChevronRight size={18}/></button>
      </header>
      <div className="findit-calendar-grid">
        {weekdays.map(day=><span className="findit-calendar-weekday" key={day}>{day}</span>)}
        {cells.map(date=>{
          const key=formatLocal(date), isSelected=key===value, isToday=key===formatLocal(today), outside=date.getMonth()!==view.getMonth(), isDisabled=disabled(date), isFocused=key===formatLocal(focusDate);
          return <button type="button" key={key} disabled={isDisabled} tabIndex={isFocused?0:-1} aria-label={date.toLocaleDateString("en-IN",{dateStyle:"full"})} aria-pressed={isSelected} className={["findit-calendar-day",outside?"outside":"",isToday?"today":"",isSelected?"selected":"",isFocused?"focused":""].join(" ")} onClick={()=>choose(date)} onKeyDown={event=>keyboard(event,date)}>{date.getDate()}</button>;
        })}
      </div>
      <footer className="findit-calendar-footer">
        <button type="button" onClick={()=>{onChange("");setOpen(false);}}>Clear</button>
        <button type="button" onClick={()=>choose(today)} disabled={disabled(today)}>Today</button>
      </footer>
    </section>}
  </div>;
}
