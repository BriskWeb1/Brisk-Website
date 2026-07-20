// Design G — "Bento Grid"
// No sidebar. Full-width bento-box layout — every section is a floating tile.
// Thin top nav. Tiles of different sizes compose the dashboard like a magazine spread.
// Accent: deep rose + slate. Very modern, Arc/Raycast/Craft energy.

export function DesignA() {
  return (
    <div style={{ height:"100vh", fontFamily:"'Inter',sans-serif", background:"#F0EFF4", overflow:"auto", display:"flex", flexDirection:"column" }}>

      {/* Top bar */}
      <header style={{ background:"#fff", borderBottom:"1px solid #E8E6F0", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 28px", height:52, flexShrink:0, position:"sticky", top:0, zIndex:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:26, height:26, borderRadius:7, background:"#E11D48", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontWeight:900, fontSize:12 }}>B</span>
            </div>
            <span style={{ fontWeight:700, fontSize:14, color:"#111", letterSpacing:"-0.3px" }}>Brisk</span>
          </div>
          <div style={{ width:1, height:16, background:"#E8E6F0" }} />
          {["Home","Projects","Tasks","Calendar","Finance","Team"].map((item, i) => (
            <span key={item} style={{ fontSize:13, color: i===0?"#111":"#AAA", fontWeight: i===0?600:400, cursor:"pointer" }}>{item}</span>
          ))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, background:"#F7F6FB", border:"1px solid #E8E6F0", borderRadius:7, padding:"5px 12px" }}>
            <span style={{ color:"#CCC", fontSize:12 }}>⌕</span>
            <span style={{ color:"#CCC", fontSize:12 }}>Search</span>
          </div>
          <button style={{ background:"#E11D48", border:"none", borderRadius:7, padding:"6px 16px", fontSize:13, fontWeight:600, color:"#fff", cursor:"pointer" }}>+ New</button>
          <div style={{ width:30, height:30, borderRadius:"50%", background:"#E11D48", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <span style={{ color:"#fff", fontSize:11, fontWeight:700 }}>A</span>
          </div>
        </div>
      </header>

      {/* Bento grid */}
      <div style={{ flex:1, padding:"22px 28px 28px", display:"grid", gridTemplateColumns:"repeat(12, 1fr)", gridTemplateRows:"auto auto auto", gap:14 }}>

        {/* Greeting — wide */}
        <div style={{ gridColumn:"1 / 8", background:"#E11D48", borderRadius:16, padding:"24px 28px", display:"flex", alignItems:"flex-end", justifyContent:"space-between", minHeight:110, position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-40, right:-40, width:180, height:180, borderRadius:"50%", background:"rgba(255,255,255,0.08)" }} />
          <div style={{ position:"absolute", top:20, right:60, width:80, height:80, borderRadius:"50%", background:"rgba(255,255,255,0.05)" }} />
          <div>
            <div style={{ color:"rgba(255,255,255,0.65)", fontSize:12, marginBottom:6 }}>Monday, July 20, 2026</div>
            <div style={{ color:"#fff", fontSize:22, fontWeight:800, letterSpacing:"-0.6px" }}>Good morning, Alex! 👋</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {[["12","projects"],["47","tasks"],["3","meetings"]].map(([n,l]) => (
              <div key={l} style={{ background:"rgba(255,255,255,0.15)", borderRadius:10, padding:"10px 16px", textAlign:"center" }}>
                <div style={{ color:"#fff", fontSize:20, fontWeight:800 }}>{n}</div>
                <div style={{ color:"rgba(255,255,255,0.7)", fontSize:10, marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue tile */}
        <div style={{ gridColumn:"8 / 13", background:"#111", borderRadius:16, padding:"22px 24px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
          <div>
            <div style={{ color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:8 }}>Revenue MTD</div>
            <div style={{ color:"#fff", fontSize:28, fontWeight:800, letterSpacing:"-0.8px" }}>$24,830</div>
            <div style={{ color:"#E11D48", fontSize:12, marginTop:4, fontWeight:500 }}>↑ 18.4% vs last month</div>
          </div>
          <div style={{ display:"flex", gap:3, alignItems:"flex-end", height:40, marginTop:14 }}>
            {[40,55,35,68,50,72,55,84,62,78,70,100].map((h,i) => (
              <div key={i} style={{ flex:1, borderRadius:"3px 3px 0 0", height:`${h}%`,
                background: i===11 ? "#E11D48" : "rgba(255,255,255,0.1)" }} />
            ))}
          </div>
        </div>

        {/* Projects list tile */}
        <div style={{ gridColumn:"1 / 6", background:"#fff", borderRadius:16, overflow:"hidden" }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #F5F3FA", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:13, fontWeight:700, color:"#111" }}>Active projects</span>
            <span style={{ fontSize:11, color:"#E11D48", fontWeight:600, cursor:"pointer" }}>See all →</span>
          </div>
          {[
            { n:"Website Redesign", p:72, t:12, c:"#E11D48" },
            { n:"Mobile App v2",   p:45, t:8,  c:"#6366F1" },
            { n:"API Integration", p:88, t:5,  c:"#10B981" },
            { n:"Q3 Marketing",    p:30, t:15, c:"#F59E0B" },
          ].map(({ n, p, t, c }) => (
            <div key={n} style={{ padding:"12px 20px", borderBottom:"1px solid #FAFAFA", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:c, flexShrink:0 }} />
              <span style={{ flex:1, fontSize:13, color:"#333", fontWeight:500 }}>{n}</span>
              <span style={{ fontSize:11, color:"#CCC" }}>{t} tasks</span>
              <div style={{ width:60, height:4, background:"#F0EFF4", borderRadius:2 }}>
                <div style={{ width:`${p}%`, height:"100%", background:c, borderRadius:2 }} />
              </div>
              <span style={{ fontSize:10, color:"#CCC", minWidth:26 }}>{p}%</span>
            </div>
          ))}
        </div>

        {/* Tasks tile */}
        <div style={{ gridColumn:"6 / 10", background:"#fff", borderRadius:16, overflow:"hidden" }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #F5F3FA", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:13, fontWeight:700, color:"#111" }}>Today's tasks</span>
            <span style={{ background:"#FFF1F3", color:"#E11D48", fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:10 }}>8 open</span>
          </div>
          {[
            { t:"Review design specs",     done:true  },
            { t:"API documentation",       done:false },
            { t:"Team standup call",       done:false },
            { t:"Client presentation",     done:false },
            { t:"Invoice — Acme Corp",     done:false },
          ].map(({ t, done }) => (
            <div key={t} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 20px", borderBottom:"1px solid #FAFAFA" }}>
              <div style={{ width:16, height:16, borderRadius:4, border: done?"none":"1.5px solid #E0DFF0", background: done?"#E11D48":"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                {done && <span style={{ color:"#fff", fontSize:8 }}>✓</span>}
              </div>
              <span style={{ fontSize:12, color: done?"#CCC":"#333", textDecoration: done?"line-through":"none" }}>{t}</span>
            </div>
          ))}
        </div>

        {/* Quick stats tile — tall narrow */}
        <div style={{ gridColumn:"10 / 13", background:"#6366F1", borderRadius:16, padding:"20px", display:"flex", flexDirection:"column", gap:16 }}>
          <div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em" }}>Quick stats</div>
          {[
            { label:"Completed tasks", val:"89%", sub:"This month" },
            { label:"Avg response",   val:"2.4h", sub:"Client SLA" },
            { label:"Team velocity",  val:"94",   sub:"Story pts"  },
          ].map(({ label, val, sub }) => (
            <div key={label}>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, marginBottom:4 }}>{label}</div>
              <div style={{ color:"#fff", fontSize:22, fontWeight:800, letterSpacing:"-0.5px" }}>{val}</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:10, marginTop:2 }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Activity tile */}
        <div style={{ gridColumn:"1 / 7", background:"#fff", borderRadius:16, padding:"18px 20px" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#111", marginBottom:14 }}>Recent activity</div>
          {[
            { who:"Sarah K.", act:"completed task",  proj:"Website Redesign", ago:"2m",  c:"#10B981" },
            { who:"You",      act:"created invoice", proj:"#INV-0024",        ago:"1h",  c:"#6366F1" },
            { who:"Marcus",   act:"commented on",    proj:"Mobile App v2",    ago:"3h",  c:"#F59E0B" },
            { who:"System",   act:"updated summary", proj:"Finance report",   ago:"5h",  c:"#CCC"    },
          ].map(({ who, act, proj, ago, c }) => (
            <div key={ago} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background:c+"20", border:`1.5px solid ${c}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ fontSize:10, fontWeight:700, color:c }}>{who[0]}</span>
              </div>
              <div style={{ flex:1 }}>
                <span style={{ fontSize:12, color:"#333", fontWeight:500 }}>{who} </span>
                <span style={{ fontSize:12, color:"#AAA" }}>{act} </span>
                <span style={{ fontSize:12, color:"#E11D48", fontWeight:500 }}>{proj}</span>
              </div>
              <span style={{ fontSize:10, color:"#CCC" }}>{ago} ago</span>
            </div>
          ))}
        </div>

        {/* Upcoming meetings tile */}
        <div style={{ gridColumn:"7 / 13", background:"#fff", borderRadius:16, padding:"18px 20px" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#111", marginBottom:14 }}>Upcoming meetings</div>
          {[
            { title:"Design review",     time:"2:00 PM", dur:"45m", who:"5 attendees" },
            { title:"Client call",        time:"4:30 PM", dur:"1h",  who:"3 attendees" },
            { title:"Sprint planning",    time:"Tomorrow", dur:"2h", who:"8 attendees" },
          ].map(({ title, time, dur, who }) => (
            <div key={title} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid #F5F3FA" }}>
              <div style={{ width:40, height:40, borderRadius:10, background:"#FFF1F3", border:"1px solid #FDD8E0", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ color:"#E11D48", fontSize:9, fontWeight:700, lineHeight:1.2 }}>{time.includes("Tomorrow")?"TMR":time.split(":")[0]}</span>
                <span style={{ color:"#E11D48", fontSize:7, lineHeight:1.2 }}>{time.includes("Tomorrow")?"":"PM"}</span>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#111", marginBottom:2 }}>{title}</div>
                <div style={{ fontSize:11, color:"#AAA" }}>{dur} · {who}</div>
              </div>
              <button style={{ background:"#111", border:"none", borderRadius:7, padding:"5px 12px", fontSize:11, color:"#fff", cursor:"pointer" }}>Join</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
