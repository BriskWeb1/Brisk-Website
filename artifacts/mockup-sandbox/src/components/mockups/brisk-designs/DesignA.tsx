// Design A — "Minimal Pro"
// Layout: slim 56px icon-only sidebar + full white content, massive whitespace, editorial typography.
// Aesthetic: Notion/Figma-inspired. No decorations, just pure hierarchy and space.

export function DesignA() {
  const nav = [
    { icon: "⊞", label: "Home",      active: true  },
    { icon: "◫", label: "Projects"              },
    { icon: "✓", label: "Tasks"                 },
    { icon: "◷", label: "Calendar"              },
    { icon: "⬡", label: "Meetings"              },
    { icon: "◈", label: "Finance"               },
    { icon: "▤", label: "Invoices"              },
    { icon: "⚇", label: "Team"                  },
    { icon: "◎", label: "Clients"               },
    { icon: "✎", label: "Notes"                 },
  ];

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Inter',sans-serif", background:"#fff", overflow:"hidden" }}>

      {/* Icon rail — 56px */}
      <div style={{ width:56, background:"#fff", borderRight:"1px solid #F0F0F0", display:"flex", flexDirection:"column", alignItems:"center", padding:"16px 0", flexShrink:0 }}>
        {/* Logo mark */}
        <div style={{ width:32, height:32, background:"#111", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:28 }}>
          <span style={{ color:"#fff", fontWeight:900, fontSize:14 }}>B</span>
        </div>

        {nav.map(({ icon, label, active }) => (
          <div key={label} title={label} style={{
            width:36, height:36, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
            marginBottom:4, cursor:"pointer",
            background: active ? "#111" : "transparent",
            color: active ? "#fff" : "#BDBDBD",
            fontSize:15,
            transition:"all 0.15s",
          }}>{icon}</div>
        ))}

        <div style={{ marginTop:"auto", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
          <div style={{ width:36, height:36, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:"#BDBDBD", fontSize:15, cursor:"pointer" }}>⚙</div>
          <div style={{ width:30, height:30, borderRadius:"50%", background:"#E5E5E5", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <span style={{ fontSize:11, fontWeight:700, color:"#555" }}>AC</span>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, overflow:"auto", background:"#fff" }}>

        {/* Top bar */}
        <div style={{ height:56, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 40px", borderBottom:"1px solid #F0F0F0", position:"sticky", top:0, background:"#fff", zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ color:"#BDBDBD", fontSize:13 }}>Workspace</span>
            <span style={{ color:"#E0E0E0" }}>/</span>
            <span style={{ color:"#111", fontSize:13, fontWeight:600 }}>Home</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, background:"#F7F7F7", borderRadius:7, padding:"6px 12px", cursor:"text" }}>
              <span style={{ color:"#BDBDBD", fontSize:12 }}>⌕</span>
              <span style={{ color:"#BDBDBD", fontSize:12 }}>Search</span>
              <span style={{ color:"#D0D0D0", fontSize:10, marginLeft:20, background:"#ECECEC", borderRadius:4, padding:"1px 5px" }}>⌘K</span>
            </div>
            <div style={{ width:32, height:32, borderRadius:"50%", background:"#111", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <span style={{ color:"#fff", fontSize:11, fontWeight:700 }}>AC</span>
            </div>
          </div>
        </div>

        <div style={{ padding:"40px 40px 32px", maxWidth:1100 }}>

          {/* Page heading */}
          <div style={{ marginBottom:36 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div>
                <p style={{ color:"#BDBDBD", fontSize:12, margin:"0 0 4px", letterSpacing:"0.06em", textTransform:"uppercase", fontWeight:600 }}>July 20, 2026</p>
                <h1 style={{ color:"#111", fontSize:28, fontWeight:700, margin:0, letterSpacing:"-0.6px" }}>Good morning, Alex.</h1>
              </div>
              <button style={{ background:"#111", color:"#fff", border:"none", borderRadius:8, padding:"9px 18px", fontSize:13, fontWeight:600, cursor:"pointer", letterSpacing:"-0.2px" }}>+ New</button>
            </div>
          </div>

          {/* Stat row — editorial numbers */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1, border:"1px solid #F0F0F0", borderRadius:12, overflow:"hidden", marginBottom:40, background:"#F0F0F0" }}>
            {[
              { num:"12",    label:"Active projects",   sub:"2 added this week"   },
              { num:"47",    label:"Open tasks",        sub:"8 due today"         },
              { num:"$24.8k",label:"Revenue this month",sub:"↑ 18% vs last month" },
              { num:"89%",   label:"On-time delivery",  sub:"Last 30 days"        },
            ].map(({ num, label, sub }) => (
              <div key={label} style={{ background:"#fff", padding:"24px 28px" }}>
                <div style={{ color:"#111", fontSize:32, fontWeight:700, letterSpacing:"-1px", marginBottom:6 }}>{num}</div>
                <div style={{ color:"#111", fontSize:13, fontWeight:500, marginBottom:3 }}>{label}</div>
                <div style={{ color:"#BDBDBD", fontSize:11 }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Two columns */}
          <div style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:32 }}>

            {/* Projects list */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:16 }}>
                <span style={{ fontSize:13, fontWeight:600, color:"#111", letterSpacing:"-0.2px" }}>Projects</span>
                <span style={{ fontSize:12, color:"#BDBDBD", cursor:"pointer" }}>View all</span>
              </div>
              {[
                { name:"Website Redesign",  status:"On track",   pct:72, tag:"Design"  },
                { name:"Mobile App v2",     status:"In progress", pct:45, tag:"Dev"     },
                { name:"API Integration",   status:"Review",      pct:88, tag:"Backend" },
                { name:"Q3 Marketing",      status:"At risk",     pct:30, tag:"Mktg"    },
                { name:"Client Portal",     status:"On track",   pct:60, tag:"Design"  },
              ].map(({ name, status, pct, tag }, i) => (
                <div key={name} style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 0", borderBottom:"1px solid #F7F7F7" }}>
                  <div style={{ width:36, height:36, borderRadius:8, background:["#F5F5F5","#EEF2FF","#F0FDF4","#FFF7ED","#F0F9FF"][i], display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <span style={{ fontSize:10, fontWeight:700, color:["#888","#6366F1","#22C55E","#F97316","#38BDF8"][i] }}>{tag}</span>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ color:"#111", fontSize:13, fontWeight:500, marginBottom:6 }}>{name}</div>
                    <div style={{ height:3, background:"#F0F0F0", borderRadius:2 }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:"#111", borderRadius:2 }} />
                    </div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontSize:11, color:"#BDBDBD", marginBottom:2 }}>{pct}%</div>
                    <div style={{ fontSize:10, color: status==="At risk"?"#EF4444": status==="On track"?"#22C55E":"#F59E0B", fontWeight:600 }}>{status}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Tasks + Activity */}
            <div style={{ display:"flex", flexDirection:"column", gap:28 }}>
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:16 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:"#111" }}>Today</span>
                  <span style={{ fontSize:12, color:"#BDBDBD", cursor:"pointer" }}>Add task</span>
                </div>
                {[
                  { t:"Review design specifications",    done:true  },
                  { t:"Write API documentation",         done:false },
                  { t:"Team standup call",               done:false },
                  { t:"Prepare client presentation",     done:false },
                  { t:"Invoice — Acme Corp",             done:false },
                ].map(({ t, done }) => (
                  <div key={t} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:"1px solid #F7F7F7" }}>
                    <div style={{ width:16, height:16, borderRadius:4, border: done?"none":"1.5px solid #E0E0E0", background: done?"#111":"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {done && <span style={{ color:"#fff", fontSize:9 }}>✓</span>}
                    </div>
                    <span style={{ fontSize:13, color: done?"#BDBDBD":"#111", textDecoration: done?"line-through":"none" }}>{t}</span>
                  </div>
                ))}
              </div>

              {/* Mini activity */}
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:"#111", marginBottom:14 }}>Recent activity</div>
                {[
                  { who:"Sarah K.", what:"completed task in Website Redesign",  ago:"2m" },
                  { who:"You",      what:"created invoice #INV-0024",           ago:"1h" },
                  { who:"Marcus T.","what":"left a comment on Mobile App v2",   ago:"3h" },
                  { who:"System",   what:"Finance summary updated",             ago:"5h" },
                ].map(({ who, what, ago }) => (
                  <div key={what} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"8px 0", borderBottom:"1px solid #F7F7F7" }}>
                    <div style={{ width:26, height:26, borderRadius:"50%", background:"#F0F0F0", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:1 }}>
                      <span style={{ fontSize:9, fontWeight:700, color:"#888" }}>{who[0]}</span>
                    </div>
                    <div>
                      <span style={{ fontSize:12, color:"#111", fontWeight:500 }}>{who} </span>
                      <span style={{ fontSize:12, color:"#888" }}>{what}</span>
                      <div style={{ fontSize:10, color:"#BDBDBD", marginTop:2 }}>{ago} ago</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
