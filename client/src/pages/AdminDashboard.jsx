import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BadgeCheck, BarChart3, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Database, FileText, Filter, HeartPulse, Image, LayoutDashboard, LogOut, MapPin, Moon, MoreHorizontal, Package, PackageCheck, RefreshCw, Search, Server, Shield, ShieldAlert, ShieldCheck, Sun, Trash2, Users, UserRound, X } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const moneyDate = value => value ? new Date(value).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "—";
const initials = name => (name || "U").split(" ").slice(0,2).map(part=>part[0]).join("").toUpperCase();

export default function AdminDashboard() {
 const { user, logout } = useAuth();
 const navigate = useNavigate();
 const { theme, toggleTheme } = useTheme();
 const [tab,setTab]=useState("overview");
 const [overview,setOverview]=useState(null);
 const [users,setUsers]=useState([]);
 const [items,setItems]=useState([]);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [query,setQuery]=useState("");
 const [statusFilter,setStatusFilter]=useState("all");
 const [typeFilter,setTypeFilter]=useState("all");
 const [page,setPage]=useState(1);
 const [pagination,setPagination]=useState(null);
 const [globalQuery,setGlobalQuery]=useState("");
 const [collapsed,setCollapsed]=useState(false);
 const [searchResults,setSearchResults]=useState({users:[],items:[]});
 const [searchOpen,setSearchOpen]=useState(false);
 const [searching,setSearching]=useState(false);
 const [profileOpen,setProfileOpen]=useState(false);

 const loadOverview=useCallback(async()=>{const {data}=await api.get("/admin/overview");setOverview(data);},[]);
 const loadList=useCallback(async()=>{const params={page,limit:10,q:query};if(tab==="users"){if(statusFilter!=="all")params.status=statusFilter;const {data}=await api.get("/admin/users",{params});setUsers(data.users||[]);setPagination(data.pagination);}else if(tab==="reports"){if(statusFilter!=="all")params.status=statusFilter;if(typeFilter!=="all")params.type=typeFilter;const {data}=await api.get("/admin/items",{params});setItems(data.items||[]);setPagination(data.pagination);}},[page,query,statusFilter,typeFilter,tab]);

 const refresh=useCallback(async()=>{setLoading(true);setError("");try{await loadOverview();if(tab!=="overview")await loadList();}catch(err){setError(err.response?.data?.message||"Unable to load admin data. Check that the server is running.");}finally{setLoading(false);}},[loadOverview,loadList,tab]);
 useEffect(()=>{refresh();},[refresh]);
 useEffect(()=>{const timer=setTimeout(()=>{if(tab!=="overview")loadList().catch(err=>setError(err.response?.data?.message||"Could not load records."));},250);return()=>clearTimeout(timer);},[query,tab,statusFilter,typeFilter,page,loadList]);
 useEffect(()=>{
  const term=globalQuery.trim();
  if(term.length<2){setSearchResults({users:[],items:[]});setSearchOpen(false);setSearching(false);return;}
  setSearching(true);setSearchOpen(true);
  const timer=setTimeout(()=>{
   api.get("/admin/search",{params:{q:term}})
    .then(({data})=>setSearchResults({users:data.users||[],items:data.items||[]}))
    .catch(()=>setSearchResults({users:[],items:[]}))
    .finally(()=>setSearching(false));
  },300);
  return ()=>clearTimeout(timer);
 },[globalQuery]);
 const stats=overview?.stats||{};
 const chart=useMemo(()=>{const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=d.toISOString().slice(0,10);days.push({key,label:d.toLocaleDateString("en-IN",{weekday:"short"}),count:overview?.daily?.find(x=>x._id===key)?.count||0});}return days;},[overview]);
 const maxChart=Math.max(1,...chart.map(x=>x.count));

 async function changeUserStatus(target){const next=target.status==="active"?"suspended":"active";if(!window.confirm((next==="suspended"?"Suspend":"Reactivate")+" "+target.name+"'s account?"))return;setBusy(target._id);setError("");try{await api.patch("/admin/users/"+target._id+"/status",{status:next});setNotice("Account "+(next==="active"?"reactivated":"suspended")+".");await refresh();}catch(err){setError(err.response?.data?.message||"Could not update account.");}finally{setBusy("");}}
 async function changeItemStatus(target){const next=target.status==="open"?"resolved":"open";setBusy(target._id);setError("");try{await api.patch("/admin/items/"+target._id+"/status",{status:next});setNotice("Report marked "+next+".");await refresh();}catch(err){setError(err.response?.data?.message||"Could not update report.");}finally{setBusy("");}}
 async function deleteItem(target){if(!window.confirm("Permanently delete the report “"+target.title+"”? This cannot be undone."))return;setBusy(target._id);setError("");try{await api.delete("/admin/items/"+target._id);setNotice("Report deleted.");await refresh();}catch(err){setError(err.response?.data?.message||"Could not delete report.");}finally{setBusy("");}}
 function selectTab(next){setTab(next);setPage(1);setQuery("");setStatusFilter("all");setTypeFilter("all");setError("");setNotice("");}
 async function handleLogout(){await logout();navigate("/");}
 function runGlobalSearch(event){event.preventDefault();const term=globalQuery.trim();if(!term)return;setSearchOpen(false);setTab("reports");setTypeFilter("all");setStatusFilter("all");setPage(1);setQuery(term);}

 const nav=[
  {id:"overview",label:"Overview",icon:LayoutDashboard},
  {id:"lost",label:"Lost Reports",icon:Package},
  {id:"found",label:"Found Reports",icon:PackageCheck},
  {id:"users",label:"User Management",icon:Users},
  {id:"analytics",label:"Analytics",icon:BarChart3},
  {id:"settings",label:"Settings",icon:Shield}
 ];
 return <main className={"admin-shell"+(collapsed?" admin-collapsed":"")}>
  <aside className="admin-sidebar"><button className="admin-sidebar-collapse" onClick={()=>setCollapsed(value=>!value)} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"}><ChevronLeft size={16}/></button><div className="admin-side-brand"><span><Search size={21}/></span><b>FindIt</b></div><nav>{nav.map(({id,label,icon:Icon})=>{
    const active=id==="lost"?tab==="reports"&&typeFilter==="lost":id==="found"?tab==="reports"&&typeFilter==="found":tab===id;
    return <button key={id} className={active?"active":""} onClick={()=>{if(id==="lost"||id==="found"){setTab("reports");setTypeFilter(id==="lost"?"lost":"found");setStatusFilter("all");setPage(1);}else{selectTab(id);}}}><Icon size={18}/>{label}</button>;
   })}</nav><div className="admin-side-bottom"><div className="admin-side-help"><span className="admin-side-help-icon">?</span><span><b>Together,<br/>Let&apos;s Find What&apos;s Lost!</b><button onClick={()=>navigate("/#about")}>Learn More <ArrowUpRight size={12}/></button></span></div><div className="admin-side-profile"><span className="admin-avatar">{initials(user?.name)}</span><span><b>{user?.name||"Suman Sagar"}</b><small>Admin</small></span><span className="admin-profile-chevron">⌄</span></div><button className="admin-logout" onClick={handleLogout}><LogOut size={15}/> Logout</button></div></aside>
  <section className="admin-main"><header className="admin-topbar"><div className="admin-search-wrap"><form className="admin-global-search" onSubmit={runGlobalSearch}><Search size={16}/><input value={globalQuery} onChange={e=>{setGlobalQuery(e.target.value);setSearchOpen(true);}} placeholder="Search items, users..."/>{globalQuery&&<button type="button" className="admin-search-clear" onClick={()=>{setGlobalQuery("");setSearchOpen(false);}} aria-label="Clear search"><X size={14}/></button>}</form>{searchOpen&&globalQuery.trim().length>=2&&<div className="admin-search-dropdown">{searching?<div className="admin-search-state"><RefreshCw size={15}/> Searching…</div>:searchResults.users.length||searchResults.items.length?<>{searchResults.users.map(member=><button type="button" key={member._id} onClick={()=>{setSearchOpen(false);setTab("users");setQuery(member.name);setPage(1);}}><span className="admin-avatar">{initials(member.name)}</span><span><b>{member.name}</b><small>{member.email}</small></span><Users size={14}/></button>)}{searchResults.items.map(item=><button type="button" key={item._id} onClick={()=>{setSearchOpen(false);navigate(`/items/${item._id}`);}}><span className="admin-item-placeholder"><Package size={16}/></span><span><b>{item.title}</b><small>{item.category} · {item.location}</small></span><ChevronRight size={14}/></button>)}</>:<div className="admin-search-state">No results found</div>}</div>}</div><h1>{tab==="overview"?"Admin overview":tab==="reports"?"Item reports":tab==="users"?"User management":tab==="analytics"?"Analytics":"Settings"}</h1><div className="admin-top-actions"><span className="admin-live"><i/> System workspace</span><button className="theme-toggle theme-toggle-admin" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{theme === "dark" ? <Moon size={12}/> : <Sun size={12}/>}</span></span></button><button className="admin-icon-btn" onClick={refresh} title="Refresh data"><RefreshCw size={17}/></button><div className="admin-profile-wrap"><button className="admin-top-user" onClick={()=>setProfileOpen(value=>!value)} aria-haspopup="menu" aria-expanded={profileOpen}><span className="admin-avatar">{initials(user?.name)}</span><b>{user?.name}</b><ChevronDown size={13}/></button>{profileOpen&&<div className="admin-profile-menu" role="menu"><button role="menuitem" onClick={()=>{setProfileOpen(false);selectTab("users");}}><UserRound size={15}/> User management</button><button role="menuitem" onClick={()=>{setProfileOpen(false);selectTab("settings");}}><Shield size={15}/> Account settings</button><button role="menuitem" onClick={handleLogout}><LogOut size={15}/> Logout</button></div>}</div></div></header>
   <div className="admin-content">
    {error&&<div className="admin-alert error"><AlertTriangle size={17}/>{error}<button onClick={()=>setError("")}><X size={16}/></button></div>}
    {notice&&<div className="admin-alert success"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice("")}><X size={16}/></button></div>}
    {tab==="overview"&&<><div className="admin-welcome"><div><span className="admin-kicker">PLATFORM CONTROL CENTRE</span><h2>Good to see you, {user?.name?.split(" ")[0]||"Admin"} 👋</h2><p>Here’s what’s happening across your FindIt community.</p></div><button className="admin-refresh-btn" onClick={refresh}><RefreshCw size={15}/> Refresh overview</button></div>
     <div className="admin-stat-grid">
      <Stat loading={loading&&!overview} icon={Users} label="Total users" value={stats.totalUsers} note={stats.activeUsers+" active accounts"} tone="violet" onClick={()=>selectTab("users")}/>
      <Stat loading={loading&&!overview} icon={Package} label="Total reports" value={stats.totalItems} note={stats.openItems+" currently open"} tone="blue" onClick={()=>{selectTab("reports");setTypeFilter("all");}}/>
      <Stat loading={loading&&!overview} icon={Search} label="Lost reports" value={stats.lostItems} note="Items reported as lost" tone="amber" onClick={()=>{setTab("reports");setTypeFilter("lost");setStatusFilter("all");setPage(1);}}/>
      <Stat loading={loading&&!overview} icon={PackageCheck} label="Found reports" value={stats.foundItems} note={stats.resolvedItems+" marked resolved"} tone="green" onClick={()=>{setTab("reports");setTypeFilter("found");setStatusFilter("all");setPage(1);}}/>
     </div>
     <div className="admin-overview-grid"><section className="admin-panel admin-activity-panel"><div className="admin-panel-heading"><div><h3>Report activity</h3><p>New reports created in the last 7 days</p></div><span className="admin-panel-icon"><BarChart3 size={18}/></span></div><div className="admin-chart">{chart.map(d=><div className="admin-chart-col" key={d.key}><b>{d.count}</b><div className="admin-chart-track"><i style={{height:(d.count/maxChart*100)+"%"}}/></div><small>{d.label}</small></div>)}</div></section>
      <section className="admin-panel admin-breakdown">
       <div className="admin-panel-heading"><div><h3>Platform Health</h3><p>System status and performance</p></div><div className="admin-health-status"><i/> All Systems Online</div></div>
       <HealthRow icon={Database} label="Database" status="Connected" tone="green"/>
       <HealthRow icon={Image} label="Image Upload Service" status="Configured" tone="purple"/>
       <HealthRow icon={Bell} label="Report Notifications" status="Application-based" tone="purple"/>
       <HealthRow icon={Server} label="FindIt API" status="Available" tone="green"/>
      </section></div>
     <div className="admin-overview-grid admin-bottom-grid"><section className="admin-panel admin-reports-panel"><div className="admin-panel-heading"><div><h3>Latest Reports</h3><p>Recently reported lost and found items</p></div><button className="admin-text-btn" onClick={()=>selectTab("reports")}>View All <ArrowUpRight size={15}/></button></div><div className="admin-report-cards">{(overview?.recentItems||[]).slice(0,4).map(item=>{
      const apiBase=(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/api\/?$/,"");
      const image=item.imageUrl?(apiBase+item.imageUrl):"";
      return <article className="admin-report-card" key={item._id}>{image?<img src={image} alt={item.title}/>:<div className="admin-report-placeholder"><Package size={28}/></div>}<span className={"admin-report-type "+item.type}>{item.type==="found"?"Found":"Lost"}</span><div><b>{item.title}</b><span><MapPinIcon/> {item.location||"Unknown location"}</span><span><CalendarIcon/> {moneyDate(item.createdAt)}</span><Link className="admin-report-view" to={`/items/${item._id}`}>View Details <ChevronRight size={12}/></Link></div></article>;
     })}{!overview?.recentItems?.length&&<Empty text="No reports have been submitted yet."/>}</div></section>
      <section className="admin-panel admin-members-panel"><div className="admin-panel-heading"><div><h3>Recent Members</h3><p>Active users on platform</p></div><button className="admin-text-btn" onClick={()=>selectTab("users")}>Manage Users <ArrowUpRight size={14}/></button></div><div className="admin-mini-list">{(overview?.recentUsers||[]).slice(0,5).map(member=><div className="admin-mini-row" key={member._id}><span className="admin-avatar">{initials(member.name)}</span><span className="admin-mini-info"><b>{member.name}</b><small>{member.email}</small></span>{member.status==="active"&&<span className="admin-member-active">Active</span>}<button className="admin-member-menu" aria-label="Member actions"><MoreHorizontal size={16}/></button></div>)}{!overview?.recentUsers?.length&&<Empty text="No users found."/>}</div></section></div>
      <div className="admin-detail-grid">
       <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Lost vs Found</h3><p>Current report distribution</p></div></div><div className="admin-type-split"><div><span className="lost"><Search size={17}/></span><b>{stats.lostItems||0}</b><small>Lost reports</small></div><div><span className="found"><PackageCheck size={17}/></span><b>{stats.foundItems||0}</b><small>Found reports</small></div></div></section>
       <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Recent 7-Day Trends</h3><p>Reports created during the latest 7 days</p></div></div><div className="admin-mini-trend">{chart.map(day=><div key={day.key}><span style={{height:Math.max(8,(day.count/maxChart)*70)+"px"}}/><small>{day.label}</small></div>)}</div></section>
       <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Recently Resolved</h3><p>Resolved reports from recent results</p></div></div><div className="admin-mini-list">{(overview?.recentItems||[]).filter(item=>item.status==="resolved").slice(0,3).map(item=><div className="admin-mini-row" key={item._id}><span className="admin-mini-symbol found"><PackageCheck size={16}/></span><span className="admin-mini-info"><b>{item.title}</b><small>{moneyDate(item.updatedAt||item.createdAt)}</small></span></div>)}{!(overview?.recentItems||[]).some(item=>item.status==="resolved")&&<Empty text="No resolved reports in the recent results."/>}</div></section>
       <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Recent User Activity</h3><p>Actual community events</p></div></div><div className="admin-mini-list">{(overview?.activity||[]).slice(0,5).map(activity=><div className="admin-mini-row" key={activity.id}><span className={"admin-mini-symbol "+(activity.kind==="lost"?"lost":"found")}><Activity size={15}/></span><span className="admin-mini-info"><b>{activity.title}</b><small>{activity.timestamp?new Date(activity.timestamp).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):"—"}</small></span></div>)}{!(overview?.activity||[]).length&&<Empty text="No recent account activity."/>}</div></section>
      </div>
    </>}
    {tab==="analytics"&&<div className="admin-detail-grid admin-analytics-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Report Activity</h3><p>Actual day-wise report counts</p></div></div><div className="admin-mini-trend">{chart.map(day=><div key={day.key} title={`${day.count} report(s) on ${day.label}`}><span style={{height:Math.max(8,(day.count/maxChart)*100)+"px"}}/><small>{day.label}</small></div>)}</div></section><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Lost vs Found</h3><p>Complete report distribution</p></div></div><div className="admin-type-split"><div><span className="lost"><Search size={17}/></span><b>{stats.lostItems||0}</b><small>Lost</small></div><div><span className="found"><PackageCheck size={17}/></span><b>{stats.foundItems||0}</b><small>Found</small></div></div></section><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Monthly Trends</h3><p>Reports by month</p></div></div><div className="admin-mini-trend">{(overview?.monthly||[]).map(month=><div key={month._id} title={`${month.count} report(s)`}><span style={{height:Math.max(8,month.count/Math.max(1,...(overview?.monthly||[]).map(m=>m.count))*100)+"px"}}/><small>{month._id.slice(5)}</small></div>)}</div></section><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Most Reported Categories</h3><p>Categories by database count</p></div></div><div className="admin-category-list">{(overview?.categories||[]).map(category=><div key={category._id||"uncategorized"}><span>{category._id||"Uncategorized"}</span><b>{category.count}</b></div>)}</div></section></div>}
    {tab==="settings"&&<div className="admin-settings-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Administrator Account</h3><p>Current authenticated profile</p></div></div><div className="admin-settings-profile"><span className="admin-avatar">{initials(user?.name)}</span><div><b>{user?.name}</b><small>{user?.email}</small><span>Admin</span></div></div></section><section className="admin-panel"><div className="admin-panel-heading"><div><h3>Platform Status</h3><p>Live service availability</p></div></div><HealthRow icon={Database} label="Database" status="Connected" tone="green"/><HealthRow icon={Server} label="FindIt API" status="Available" tone="green"/><HealthRow icon={ShieldCheck} label="Admin authorization" status="Active" tone="purple"/></section></div>}
    {tab!=="overview"&&tab!=="analytics"&&tab!=="settings"&&<><div className="admin-list-toolbar"><div className="admin-search"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}} placeholder={tab==="users"?"Search name or email...":"Search title, category or location..."}/></div><div className="admin-filters">
      <AdminDropdown icon={<Filter size={15}/>} value={statusFilter} onChange={value=>{setStatusFilter(value);setPage(1);}} options={[{value:"all",label:"All statuses"},...(tab==="users"?[{value:"active",label:"Active"},{value:"suspended",label:"Suspended"}]:[{value:"open",label:"Open"},{value:"resolved",label:"Resolved"}])]}/>
      {tab==="reports"&&<AdminDropdown icon={<Package size={15}/>} value={typeFilter} onChange={value=>{setTypeFilter(value);setPage(1);}} options={[{value:"all",label:"All types"},{value:"lost",label:"Lost"},{value:"found",label:"Found"}]}/>}
    </div></div>
     <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h3>{tab==="users"?"Registered accounts":"All item reports"}</h3><p>{pagination?.total??0} records · Admin management</p></div><span className="admin-count-pill">{pagination?.total??0} total</span></div>
      {loading?<div className="admin-loading"><RefreshCw size={20}/> Loading records...</div>:tab==="users"?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>USER</th><th>ROLE</th><th>JOINED</th><th>STATUS</th><th className="right">ACTION</th></tr></thead><tbody>{users.map(member=><tr key={member._id}><td><div className="admin-person"><span className="admin-avatar">{initials(member.name)}</span><span><b>{member.name}</b><small>{member.email}</small></span></div></td><td><span className={"admin-role "+member.role}>{member.role}</span></td><td>{moneyDate(member.createdAt)}</td><td><StatusPill value={member.status}/></td><td className="right"><button disabled={busy===member._id||member._id===user?._id||member.role==="admin"} className={"admin-action-btn "+(member.status==="active"?"danger":"success")} onClick={()=>changeUserStatus(member)}>{busy===member._id?"Updating...":member.status==="active"?"Suspend":"Reactivate"}</button></td></tr>)}</tbody></table>{!users.length&&<Empty text="No users match these filters."/>}</div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ITEM</th><th>TYPE</th><th>REPORTED BY</th><th>DATE</th><th>STATUS</th><th className="right">ACTIONS</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><div className="admin-item-cell">{item.imageUrl?<img src={(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/api\/?$/,"")+item.imageUrl} alt=""/>:<span className="admin-item-placeholder"><Package size={17}/></span>}<span><b>{item.title}</b><small>{item.category} · {item.location}</small></span></div></td><td><span className={"admin-type "+item.type}>{item.type}</span></td><td>{item.owner?.name||"Unknown"}</td><td>{moneyDate(item.createdAt)}</td><td><StatusPill value={item.status}/></td><td className="right"><div className="admin-row-actions"><button disabled={busy===item._id} className="admin-action-btn success" onClick={()=>changeItemStatus(item)}>{item.status==="open"?"Resolve":"Reopen"}</button><button disabled={busy===item._id} className="admin-delete-btn" title="Delete report" onClick={()=>deleteItem(item)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{!items.length&&<Empty text="No reports match these filters."/>}</div>}
      {pagination?.pages>1&&<div className="admin-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={16}/></button><button disabled={page>=pagination.pages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={16}/></button></div></div>}
     </section></>}
    <footer className="admin-footer"><span>FindIt Admin Console</span><span><Shield size={13}/> Protected administrator access</span><span>© 2026 FindIt</span></footer>
   </div>
  </section>
 </main>;
}

function Stat({icon:Icon,label,value,note,tone,onClick,loading}){return <button type="button" className="admin-stat-card" onClick={onClick} aria-label={`Open ${label}`}><span className={"admin-stat-icon "+tone}><Icon size={20}/></span><span className="admin-stat-label">{label}</span><strong className={loading?"admin-stat-loading":""}>{loading?"":(value??"—")}</strong><small>{note}</small></button>}
function AdminDropdown({icon,value,onChange,options}) {
 const [open,setOpen]=useState(false);
 const selected=options.find(option=>option.value===value)||options[0];
 return <div className={"admin-dropdown"+(open?" open":"")}>
  <button type="button" className="admin-dropdown-trigger" onClick={()=>setOpen(current=>!current)} aria-haspopup="listbox" aria-expanded={open}>
   {icon}<span>{selected.label}</span><ChevronDown size={14}/>
  </button>
  {open&&<div className="admin-dropdown-menu" role="listbox">
   {options.map(option=><button type="button" role="option" aria-selected={option.value===value} className={option.value===value?"selected":""} key={option.value} onClick={()=>{onChange(option.value);setOpen(false);}}><span>{option.label}</span>{option.value===value&&<Check size={14}/>}</button>)}
  </div>}
 </div>;
}
function StatusPill({value}){return <span className={"admin-status "+value}><i/>{value}</span>}
function HealthRow({icon:Icon,label,percent,status,tone="purple"}){return <div className="admin-health-row"><span className="admin-health-icon"><Icon size={17}/></span><div className="admin-health-detail"><div><span>{label}</span>{status?<b className={"admin-health-status-value "+tone}>{status}</b>:<b>{percent}%</b>}</div>{percent!=null?<div className="admin-health-track"><i className={tone} style={{width:percent+"%"}}/></div>:<div className={"admin-status-line "+tone}/>}</div></div>}
function Empty({text}){return <div className="admin-empty"><PackageSearchIcon/><b>{text}</b></div>}
function PackageSearchIcon(){return <Package size={24}/>}
function MapPinIcon(){return <MapPin size={10}/>}
function CalendarIcon(){return <CalendarDays size={10}/>}
