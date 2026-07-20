// Design C — "Bold Structure"
// Layout: Wide 280px sidebar with section dividers, top breadcrumb bar,
//         white content with bold typography, teal accent, strong grid.
// Aesthetic: Editorial fintech. ClickUp-meets-Stripe-meets-HEY email. Bold, confident, structured.

export function DesignC() {
  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Inter',sans-serif", background:"#F4F4F2", overflow:"hidden" }}>

      {/* Sidebar — 280px, white */}
      <aside style={{ width:268, background:"#fff", borderRight:"1px solid #EBEBEB", display:"flex", flexDirection:"column", flexShrink:0 }}>

        {/* Brand */}
        <div style={{ padding:"20px 22px 16px", borderBottom:"1px solid #F5F5F5" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
            <div style={{ width:34, height:34, background:"#0D9488", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontWeight:900, fontSize:16 }}>B</span>
            </div>
            <div>
              <div style={{ color:"#111", fontSize:14, fontWeight:700, lineHeight:1.2 }}>Brisk</div>
              <div style={{ color:"#A1A1AA", fontSize:10 }}>Pro workspace</div>
            </div>
          </div>

          {/* Workspace chip */}
          <div style={{ display:"flex", alignItems:"center", gap:8, background:"#F9F9F9", border:"1px solid #EBEBEB", borderRadius:8, padding:"7px 10px", cursor:"pointer" }}>
            <div style={{ width:18, height:18, borderRadius:4, background:"#0D948818", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#0D9488", fontSize:9, fontWeight:800 }}>AC</span>
            </div>
            <span style={{ color:"#555", fontSize:12, flex:1 }}>Alex's Workspace</span>
            <span style={{ color:"#CCC", fontSize:11 }}>⌄</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"12px 12px", overflow:"auto" }}>

          {[
            { section:"Overview", items:[
              { icon:"⊞", label:"Dashboard",  active:true,  count:null },
              { icon:"◷", label:"Calendar",   active:false, count:null },
              { icon:"🔔", label:"Inbox",     active:false, count:"5"  },
            ]},
            { section:"Work", items:[
              { icon:"◫", label:"Projects",   active:false, count:"12" },
              { icon:"✓", label:"Tasks",      active:false, count:"47" },
              { icon:"⬡", label:"Meetings",   active:false, count:"3"  },
              { icon:"✎", label:"Notes",      active:false, count:null },
            ]},
            { section:"Business", items:[
              { icon:"◈", label:"Finance",    active:false, count:null },
              { icon:"▤", label:"Invoices",   active:false, count:null },
              { icon:"⚇", label:"Team",       active:false, count:null },
              { icon:"◎", label:"Clients",    active:false, count:null },
            ]},
          ].map(({ section, items }) => (
            <div key={section} style={{ marginBottom:18 }}>
              <div style={{ fontSize:10, fontWeight:700, color:"#C4C4C4", textTransform:"uppercase", letterSpacing:"0.09em", padding:"0 8px 7px" }}>{section}</div>
              {items.map(({ icon, label, active, count }) => (
                <div key={label} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"8px 10px", borderRadius:9, marginBottom:2, cursor:"pointer",
                  background: active ? "#F0FDF9" : "transparent",
                  color: active ? "#0D9488" : "#555",
                }}>
                  <span style={{ fontSize:14, opacity: active?1:0.6 }}>{icon}</span>
                  <span style={{ flex:1, fontSize:13, fontWeight: active?700:400 }}>{label}</span>
                  {count && (
                    <span style={{ fontSize:10, fontWeight:700,
                      background: active?"#0D948818":"#F5F5F5",
                      color: active?"#0D9488":"#AAAAAA",
                      padding:"2px 7px", borderRadius:10 }}>{count}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </nav>

        {/* Settings + user */}
        <div style={{ borderTop:"1px solid #F0F0F0", padding:"10px 12px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px", borderRadius:8, cursor:"pointer", color:"#888", marginBottom:6 }}>
            <span style={{ fontSize:13 }}>⚙</span>
            <span style={{ fontSize:13 }}>Settings</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px", background:"#F9F9F9", borderRadius:10, cursor:"pointer" }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:"#0D9488", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:12, fontWeight:700 }}>A</span>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#111", fontSize:12, fontWeight:700 }}>Alex Chen</div>
              <div style={{ color:"#AAA", fontSize:10 }}>alex@brisk.app</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflow:"auto" }}>

        {/* Header bar */}
        <div style={{ background:"#fff", borderBottom:"1px solid #EBEBEB", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 32px", position:"sticky", top:0, zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:13 }}>
            <span style={{ color:"#C4C4C4" }}>Home</span>
            <span style={{ color:"#EBEBEB" }}>/</span>
            <span style={{ color:"#111", fontWeight:600 }}>Dashboard</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, background:"#F9F9F9", border:"1px solid #EBEBEB", borderRadius:8, padding:"6px 12px", cursor:"pointer" }}>
              <span style={{ color:"#AAAAAA", fontSize:12 }}>⌕</span>
              <span style={{ color:"#CCCCCC", fontSize:12 }}>Search</span>
            </div>
            <button style={{ background:"#0D9488", color:"#fff", border:"none", borderRadius:8, padding:"8px 18px", fontSize:13, fontWeight:700, cursor:"pointer", letterSpacing:"-0.2px" }}>
              + New
            </button>
            <div style={{ position:"relative" }}>
              <div style={{ width:34, height:34, background:"#F9F9F9", border:"1px solid #EBEBEB", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                <span style={{ fontSize:14 }}>🔔</span>
              </div>
              <div style={{ position:"absolute", top:-2, right:-2, width:9, height:9, background:"#0D9488", borderRadius:"50%", border:"2.5px solid #fff" }} />
            </div>
          </div>
        </div>

        <div style={{ padding:"28px 32px" }}>

          {/* Page title row */}
          <div style={{ marginBottom:24 }}>
            <h1 style={{ color:"#111", fontSize:24, fontWeight:800, margin:"0 0 4px", letterSpacing:"-0.6px" }}>Good morning, Alex 👋</h1>
            <p style={{ color:"#AAAAAA", fontSize:13, margin:0 }}>Monday, July 20 — here's your workspace at a glance.</p>
          </div>

          {/* Bold stat strip */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
            {[
              { val:"12",     label:"Active projects",   note:"2 started this week",  accent:"#0D9488", bg:"#F0FDF9" },
              { val:"47",     label:"Open tasks",        note:"8 due today",          accent:"#6366F1", bg:"#F5F3FF" },
              { val:"$24.8k", label:"Revenue MTD",       note:"↑ 18% vs last month", accent:"#F59E0B", bg:"#FFFBEB" },
              { val:"89%",    label:"On-time delivery",  note:"Rolling 30 days",      accent:"#EF4444", bg:"#FFF1F2" },
            ].map(({ val, label, note, accent, bg }) => (
              <div key={label} style={{ background:"#fff", border:"1px solid #EBEBEB", borderRadius:12, padding:"20px 22px", borderTop:`3px solid ${accent}` }}>
                <div style={{ color:"#111", fontSize:26, fontWeight:800, letterSpacing:"-0.6px", marginBottom:6 }}>{val}</div>
                <div style={{ color:"#333", fontSize:12, fontWeight:600, marginBottom:3 }}>{label}</div>
                <div style={{ color:"#AAAAAA", fontSize:11 }}>{note}</div>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div style={{ display:"grid", gridTemplateColumns:"1.3fr 1fr", gap:18 }}>

            {/* Projects — table style */}
            <div style={{ background:"#fff", border:"1px solid #EBEBEB", borderRadius:14, overflow:"hidden" }}>
              <div style={{ padding:"16px 22px", borderBottom:"1px solid #F5F5F5", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <span style={{ color:"#111", fontSize:14, fontWeight:700 }}>Projects</span>
                  <span style={{ color:"#CCCCCC", fontSize:12, marginLeft:8 }}>12 total</span>
                </div>
                <button style={{ color:"#0D9488", background:"#F0FDF9", border:"1px solid #CCFBF1", borderRadius:7, padding:"5px 12px", fontSize:12, fontWeight:600, cursor:"pointer" }}>+ New</button>
              </div>
              <div style={{ padding:"6px 22px 2px", display:"grid", gridTemplateColumns:"1fr 90px 80px", gap:12, borderBottom:"1px solid #F5F5F5" }}>
                {["Project","Status","Progress"].map(h => (
                  <span key={h} style={{ fontSize:10, color:"#CCCCCC", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", padding:"6px 0" }}>{h}</span>
                ))}
              </div>
              {[
                { name:"Website Redesign", status:"On track",   pct:72, col:"#0D9488", bg:"#F0FDF9" },
                { name:"Mobile App v2",   status:"In progress", pct:45, col:"#6366F1", bg:"#F5F3FF" },
                { name:"API Integration", status:"Review",      pct:88, col:"#F59E0B", bg:"#FFFBEB" },
                { name:"Q3 Marketing",    status:"At risk",     pct:30, col:"#EF4444", bg:"#FFF1F2" },
                { name:"Client Portal",   status:"On track",   pct:61, col:"#0D9488", bg:"#F0FDF9" },
              ].map(({ name, status, pct, col, bg }) => (
                <div key={name} style={{ display:"grid", gridTemplateColumns:"1fr 90px 80px", gap:12, padding:"12px 22px", borderBottom:"1px solid #FAFAFA", alignItems:"center" }}>
                  <span style={{ color:"#333", fontSize:13, fontWeight:500 }}>{name}</span>
                  <span style={{ fontSize:11, fontWeight:700, color:col, background:bg, padding:"3px 9px", borderRadius:20, textAlign:"center" }}>{status}</span>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ flex:1, height:5, background:"#F0F0F0", borderRadius:3 }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:col, borderRadius:3 }} />
                    </div>
                    <span style={{ fontSize:10, color:"#CCCCCC", fontWeight:600, minWidth:26 }}>{pct}%</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right */}
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {/* Tasks */}
              <div style={{ background:"#fff", border:"1px solid #EBEBEB", borderRadius:14, overflow:"hidden" }}>
                <div style={{ padding:"14px 20px", borderBottom:"1px solid #F5F5F5", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ color:"#111", fontSize:14, fontWeight:700 }}>Today's tasks</span>
                  <span style={{ color:"#0D9488", fontSize:12, fontWeight:700, cursor:"pointer" }}>+ Add</span>
                </div>
                {[
                  { title:"Review design specs",      done:true,  pri:null    },
                  { title:"Write API documentation",  done:false, pri:"High"  },
                  { title:"Team standup call",         done:false, pri:"Med"   },
                  { title:"Prepare client slides",     done:false, pri:"High"  },
                  { title:"Invoice — Acme Corp",       done:false, pri:"Low"   },
                ].map(({ title, done, pri }) => (
                  <div key={title} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 20px", borderBottom:"1px solid #FAFAFA" }}>
                    <div style={{ width:17, height:17, borderRadius:5, border: done?"none":"1.5px solid #DDDDDD", background: done?"#0D9488":"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {done && <span style={{ color:"#fff", fontSize:9 }}>✓</span>}
                    </div>
                    <span style={{ flex:1, fontSize:12, color: done?"#CCCCCC":"#333", textDecoration: done?"line-through":"none" }}>{title}</span>
                    {pri && <span style={{ fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:8,
                      background: pri==="High"?"#FFF1F2": pri==="Med"?"#FFFBEB":"#F9F9F9",
                      color:      pri==="High"?"#EF4444": pri==="Med"?"#F59E0B":"#AAAAAA" }}>{pri}</span>}
                  </div>
                ))}
              </div>

              {/* Revenue — bold card */}
              <div style={{ background:"#0D9488", borderRadius:14, padding:"20px 22px", flex:1 }}>
                <div style={{ color:"rgba(255,255,255,0.6)", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:10 }}>Monthly Revenue</div>
                <div style={{ color:"#fff", fontSize:28, fontWeight:800, letterSpacing:"-0.7px", marginBottom:4 }}>$24,830</div>
                <div style={{ color:"rgba(255,255,255,0.7)", fontSize:12, marginBottom:18 }}>↑ 18.4% from last month</div>
                <div style={{ display:"flex", gap:4, alignItems:"flex-end", height:48 }}>
                  {[45,60,38,72,52,78,58,90,66,82,74,100].map((h,i) => (
                    <div key={i} style={{ flex:1, borderRadius:"3px 3px 0 0", height:`${h}%`,
                      background: i===11 ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.25)" }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
