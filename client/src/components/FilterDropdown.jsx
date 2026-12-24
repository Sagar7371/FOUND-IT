import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function FilterDropdown({ label, value, options, onChange, className = "" }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const id = useId();
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value));

  useEffect(() => {
    function closeOutside(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function choose(option) {
    onChange(option.value);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") { setOpen(false); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) { setOpen(true); setActive(selectedIndex); }
      else setActive(index => (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (event.key === "Home" && open) {
      event.preventDefault(); setActive(0);
    } else if (event.key === "End" && open) {
      event.preventDefault(); setActive(options.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault(); choose(options[active]);
    }
  }

  return <div className={`filter-select-label custom-filter ${open ? "is-open" : ""} ${className}`} ref={rootRef}>
    <span>{label}</span>
    <button type="button" className="filter-dropdown-trigger" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={() => { setActive(selectedIndex); setOpen(value => !value); }} onKeyDown={handleKeyDown}>
      <span>{options[selectedIndex]?.label ?? "Select"}</span><ChevronDown size={16}/>
    </button>
    {open && <div className="filter-dropdown-menu" id={id} role="listbox" aria-label={label}>
      {options.map((option,index)=><button type="button" role="option" aria-selected={option.value === value} className={`filter-dropdown-option ${index === active ? "is-active" : ""}`} key={option.value} onMouseEnter={()=>setActive(index)} onClick={()=>choose(option)}>
        <span>{option.label}</span>{option.value === value && <Check size={15}/>}
      </button>)}
    </div>}
  </div>;
}
