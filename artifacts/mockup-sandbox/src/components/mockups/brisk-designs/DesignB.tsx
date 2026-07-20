// Design H — "Split Screen"
// Bold 40/60 split: left panel = dark charcoal with big stats and activity.
//                   right panel = pure white with detailed project table and tasks.
// No traditional sidebar. Very editorial, high-contrast, financial terminal energy.
// Accent: amber gold.

export function DesignB() {
  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Inter',sans-serif", overflow:"hidden" }}>

      {/* LEFT PANEL — dark, 38% */}
      <div style={{ width:"38%", background:"#141414", display:"flex", flexDirection:"column", flexShrink:0, overflow:"auto" }}>

        {/* Brand + user */}
        <div style={{ padding:"20px 24px", borderBottom:"1px solid #222", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:9 }}>
            <div style={{ width:28, height:28, borderRadius:8, background:"#F59E0B", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#111", fontWeight:900, fontSize:13 }}>B</span>
            </div>
            <span style={{ color:"#F5F5F5", fontSize:15, fontWeight:700, letterSpacing:"-0.3px" }}>Brisk</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ position:"relative" }}>
              <div style={{ width:30, height:30, borderRadius:8, background:"#1E1E1E", border:"1px solid #2A2A2A", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                <span style={{ fontSize:13 }}>🔔</span>
              </div>
              <div style={{ position:"absolute", top:-2, right:-2, width:7, height:7, background:"#F59E0B", borderRadius:"50%", border:"1.5px solid #141414" }} />
            </div>
            <div style={{ width:30, height:30, borderRadius:"50%", background:"#F59E0B", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <span style={{ color:"#111", fontSize:11, fontWeight:800 }}>A</span>
            </div>
          </div>
        </div>

        {/* Greeting */}
        <div style={{ padding:"24px 24px 20px" }}>
          <div style={{ color:"#555", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Monday, July 20</div>
          <h1 style={{ color:"#F5F5F5", fontSize:22, fontWeight:800, letterSpacing:"-0.6px", margin:"0 0 4px" }}>Good morning,</h1>
          <h1 style={{ color:"#F59E0B", fontSize:22, fontWeight:800, letterSpacing:"-0.6px", margin:0 }}>Alex. 👋</h1>
        </div>

        {/* Big KPIs */}
        <div style={{ padding:"0 24px 24px", display:"flex", flexDirection:"column", gap:1 }}>
          {[
            { label:"Revenue this month", val:"$24,830", sub:"↑ 18% vs last month",    accent:"#F59E0B" },
            { label:"Active projects",    val:"12",      sub:"2 new this week",         accent:"#10B981" },
            { label:"Open tasks",         val:"47",      sub:"8 due today · 3 overdue", accent:"#6366F1" },
          ].map(({ label, val, sub, accent }, i) => (
            <div key={label} style={{ background:"#1A1A1A", border:"1px solid #242424", borderRadius: i===0?"12px 12px 4px 4px" : i===2?"4px 4px 12px 12px":"4px", padding:"18px 20px", marginBottom:2 }}>
              <div style={{ color:"#555", fontSize:10, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>{label}</div>
              <div style={{ color:accent, fontSize:28, fontWeight:800, letterSpacing:"-0.8px", marginBottom:4 }}>{val}</div>
              <div style={{ color:"#444", fontSize:11 }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Mini chart */}
        <div style={{ padding:"0 24px 24px" }}>
          <div style={{ background:"#1A1A1A", border:"1px solid #242424", borderRadius:12, padding:"16px 18px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
              <span style={{ color:"#555", fontSize:10, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em" }}>Monthly trend</span>
              <span style={{ color:"#F59E0B", fontSize:11, fontWeight:600 }}>↑ 18%</span>
            </div>
            <div style={{ display:"flex", gap:4, alignItems:"flex-end", height:52 }}>
              {[38,52,32,66,48,70,52,82,60,76,68,100].map((h,i) => (
                <div key={i} style={{ flex:1, borderRadius:"3px 3px 0 0", height:`${h}%`,
                  background: i===11 ? "#F59E0B" : i >= 9 ? "#2A2A2A" : "#222",
                  boxShadow: i===11 ? "0 0 10px rgba(245,158,11,0.4)" : "none" }} />
              ))}
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
              <span style={{ color:"#333", fontSize:9 }}>Aug</span>
              <span style={{ color:"#555", fontSize:9 }}>Jul 2026</span>
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div style={{ padding:"0 24px", flex:1 }}>
          <div style={{ color:"#555", fontSize:10, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:12 }}>Activity</div>
          {[
            { who:"Sarah K.", act:"completed",  what:"Homepage wireframe",  ago:"2m",  c:"#10B981" },
            { who:"You",      act:"created",    what:"Invoice #INV-0024",   ago:"1h",  c:"#F59E0B" },
            { who:"Marcus",   act:"commented",  what:"Mobile App v2",       ago:"3h",  c:"#6366F1" },
            { who:"System",   act:"updated",    what:"Finance summary",      ago:"5h",  c:"#555"    },
          ].map(({ who, act, what, ago, c }) => (
            <div key={ago} style={{ display:"flex", gap:10, marginBottom:12 }}>
              <div style={{ width:26, height:26, borderRadius:"50%", background:c+"20", border:`1px solid ${c}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ fontSize:9, fontWeight:700, color:c }}>{who[0]}</span>
              </div>
              <div>
                <div style={{ fontSize:12 }}>
                  <span style={{ color:"#AAA", fontWeight:600 }}>{who} </span>
                  <span style={{ color:"#555" }}>{act} </span>
                  <span style={{ color:"#888" }}>{what}</span>
                </div>
                <div style={{ color:"#333", fontSize:10, marginTop:2 }}>{ago} ago</div>
              </div>
            </div>
          ))}
        </div>

        {/* Nav strip at bottom */}
        <div style={{ padding:"16px 24px", borderTop:"1px solid #222", display:"flex", gap:6 }}>
          {["Home","Projects","Tasks","Finance","Team","Settings"].map((item, i) => (
            <div key={item} style={{ flex:1, textAlign:"center", padding:"7px 4px", borderRadius:7, cursor:"pointer",
              background: i===0?"#1E1E1E":"transparent", fontSize:10, fontWeight: i===0?700:400,
              color: i===0?"#F59E0B":"#444" }}>{item}</div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL — white, 62% */}
      <div style={{ flex:1, background:"#fff", overflow:"auto", display:"flex", flexDirection:"column" }}>

        {/* Right header */}
        <div style={{ padding:"18px 28px", borderBottom:"1px solid #F5F5F5", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, background:"#fff", zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:16, fontWeight:800, color:"#111", letterSpacing:"-0.4px" }}>Projects</span>
            <span style={{ background:"#FEF9EC", color:"#F59E0B", fontSize:11, fontWeight:700, padding:"2px 9px", borderRadius:10, border:"1px solid #FDE68A" }}>12 active</span>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button style={{ background:"#F5F5F5", border:"1px solid #E8E8E8", borderRadius:7, padding:"7px 14px", fontSize:12, color:"#555", cursor:"pointer" }}>Filter ⌄</button>
            <button style={{ background:"#111", border:"none", borderRadius:7, padding:"7px 16px", fontSize:12, fontWeight:700, color:"#fff", cursor:"pointer" }}>+ New project</button>
          </div>
        </div>

        {/* Projects table */}
        <div style={{ padding:"0 28px" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr>
                {["Project","Priority","Status","Progress","Due","Team"].map(h => (
                  <td key={h} style={{ padding:"10px 0 8px", fontSize:10, color:"#CCC", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", borderBottom:"1px solid #F0F0F0" }}>{h}</td>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { n:"Website Redesign",  pri:"High",   s:"On track",   p:72, due:"Jul 28", team:["A","S"] },
                { n:"Mobile App v2",     pri:"High",   s:"In progress",p:45, due:"Aug 15", team:["M"] },
                { n:"API Integration",   pri:"Medium", s:"Review",     p:88, due:"Jul 25", team:["A","M"] },
                { n:"Q3 Marketing",      pri:"Low",    s:"At risk",    p:30, due:"Sep 1",  team:["S","J"] },
                { n:"Client Portal",     pri:"Medium", s:"On track",  p:60, due:"Oct 1",  team:["A"] },
                { n:"Brand Refresh",     pri:"Low",    s:"Todo",       p:10, due:"Nov 1",  team:["S"] },
              ].map(({ n, pri, s, p, due, team }) => {
                const sc = s==="On track"?"#10B981":s==="In progress"?"#6366F1":s==="Review"?"#F59E0B":s==="At risk"?"#EF4444":"#AAA";
                const pc = pri==="High"?"#EF4444":pri==="Medium"?"#F59E0B":"#10B981";
                return (
                  <tr key={n} style={{ borderBottom:"1px solid #FAFAFA", cursor:"pointer" }}>
                    <td style={{ padding:"13px 12px 13px 0", color:"#111", fontWeight:600 }}>{n}</td>
                    <td style={{ padding:"13px 12px" }}>
                      <span style={{ fontSize:11, fontWeight:700, color:pc }}>{pri}</span>
                    </td>
                    <td style={{ padding:"13px 12px" }}>
                      <span style={{ fontSize:11, fontWeight:600, color:sc, background:sc+"15", padding:"3px 9px", borderRadius:20 }}>{s}</span>
                    </td>
                    <td style={{ padding:"13px 12px", width:100 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                        <div style={{ flex:1, height:4, background:"#F0F0F0", borderRadius:2 }}>
                          <div style={{ width:`${p}%`, height:"100%", background:sc, borderRadius:2 }} />
                        </div>
                        <span style={{ fontSize:10, color:"#CCC", minWidth:24 }}>{p}%</span>
                      </div>
                    </td>
                    <td style={{ padding:"13px 12px", color:"#AAA", fontSize:12 }}>{due}</td>
                    <td style={{ padding:"13px 0" }}>
                      <div style={{ display:"flex" }}>
                        {team.map((t, i) => (
                          <div key={i} style={{ width:22, height:22, borderRadius:"50%", background:["#F59E0B","#6366F1","#10B981","#EF4444"][i], display:"flex", alignItems:"center", justifyContent:"center", border:"2px solid #fff", marginLeft: i>0?-7:0 }}>
                            <span style={{ color:"#fff", fontSize:8, fontWeight:700 }}>{t}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Tasks section */}
        <div style={{ padding:"20px 28px 0", flex:1 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <span style={{ fontSize:14, fontWeight:700, color:"#111" }}>Today's tasks</span>
            <button style={{ background:"#F5F5F5", border:"1px solid #E8E8E8", borderRadius:7, padding:"5px 12px", fontSize:12, color:"#555", cursor:"pointer" }}>+ Add task</button>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[
              { t:"Review design specifications",  done:true,  tag:"Design" },
              { t:"Write API documentation",        done:false, tag:"Dev"    },
              { t:"Team standup call",              done:false, tag:"Team"   },
              { t:"Prepare client presentation",    done:false, tag:"Client" },
              { t:"Invoice — Acme Corp",            done:false, tag:"Finance"},
              { t:"Code review — PR #142",          done:false, tag:"Dev"    },
            ].map(({ t, done, tag }) => (
              <div key={t} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", background: done?"#FAFAFA":"#fff", border:"1px solid #F0F0F0", borderRadius:9, cursor:"pointer" }}>
                <div style={{ width:16, height:16, borderRadius:4, border: done?"none":"1.5px solid #DDD", background: done?"#111":"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {done && <span style={{ color:"#fff", fontSize:8 }}>✓</span>}
                </div>
                <span style={{ flex:1, fontSize:12, color: done?"#CCC":"#333", textDecoration: done?"line-through":"none" }}>{t}</span>
                <span style={{ fontSize:10, color:"#AAA", background:"#F5F5F5", padding:"2px 7px", borderRadius:6 }}>{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
