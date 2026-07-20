// Design B — "Dark Premium"
// Layout: Full dark, 260px sidebar with workspace switcher, top bar with avatar & search,
//         glassmorphism stat cards, gradient chart bar, rich info density.
// Aesthetic: Linear / Vercel meets Stripe Dashboard. Sophisticated, high-information dark.

export function DesignB() {
  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Inter',sans-serif", background:"#0C0C0E", overflow:"hidden" }}>

      {/* Sidebar */}
      <aside style={{ width:240, background:"#111115", borderRight:"1px solid #1C1C22", display:"flex", flexDirection:"column", flexShrink:0 }}>

        {/* Workspace switcher */}
        <div style={{ padding:"16px 14px", borderBottom:"1px solid #1C1C22" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 10px", borderRadius:8, background:"#1C1C22", cursor:"pointer" }}>
            <div style={{ width:24, height:24, borderRadius:6, background:"linear-gradient(135deg,#6366F1,#8B5CF6)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ color:"#fff", fontSize:10, fontWeight:800 }}>B</span>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ color:"#E4E4E7", fontSize:12, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>Alex's Workspace</div>
              <div style={{ color:"#52525B", fontSize:10 }}>Pro plan</div>
            </div>
            <span style={{ color:"#52525B", fontSize:12 }}>⌄</span>
          </div>
        </div>

        {/* Search */}
        <div style={{ padding:"10px 14px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:7, background:"#1C1C22", borderRadius:7, padding:"7px 10px" }}>
            <span style={{ color:"#52525B", fontSize:12 }}>⌕</span>
            <span style={{ color:"#3F3F46", fontSize:12 }}>Quick search...</span>
            <span style={{ marginLeft:"auto", color:"#3F3F46", fontSize:9, border:"1px solid #2A2A35", borderRadius:4, padding:"1px 5px" }}>⌘K</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"4px 10px", overflow:"auto" }}>
          {[
            { group:"Main", items:[
              { icon:"⊞", label:"Home",      active:true, badge:null },
              { icon:"◫", label:"Projects",  active:false, badge:"12" },
              { icon:"✓", label:"Tasks",     active:false, badge:"47" },
              { icon:"◷", label:"Calendar",  active:false, badge:null },
              { icon:"⬡", label:"Meetings",  active:false, badge:"3" },
            ]},
            { group:"Finance", items:[
              { icon:"◈", label:"Finance",   active:false, badge:null },
              { icon:"▤", label:"Invoices",  active:false, badge:null },
            ]},
            { group:"People", items:[
              { icon:"⚇", label:"Team",      active:false, badge:null },
              { icon:"◎", label:"Clients",   active:false, badge:null },
              { icon:"✎", label:"Notes",     active:false, badge:null },
            ]},
          ].map(({ group, items }) => (
            <div key={group} style={{ marginBottom:16 }}>
              <div style={{ fontSize:10, fontWeight:600, color:"#3F3F46", textTransform:"uppercase", letterSpacing:"0.07em", padding:"0 8px 6px" }}>{group}</div>
              {items.map(({ icon, label, active, badge }) => (
                <div key={label} style={{
                  display:"flex", alignItems:"center", gap:9, padding:"7px 10px", borderRadius:7, marginBottom:1, cursor:"pointer",
                  background: active ? "linear-gradient(90deg,#6366F115,#6366F108)" : "transparent",
                  borderLeft: active ? "2px solid #6366F1" : "2px solid transparent",
                }}>
                  <span style={{ fontSize:13, color: active?"#A5B4FC":"#52525B" }}>{icon}</span>
                  <span style={{ flex:1, fontSize:13, fontWeight: active?600:400, color: active?"#E4E4E7":"#71717A" }}>{label}</span>
                  {badge && <span style={{ fontSize:10, color:"#52525B", background:"#1C1C22", padding:"1px 7px", borderRadius:10, fontWeight:600 }}>{badge}</span>}
                </div>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom user */}
        <div style={{ padding:"12px", borderTop:"1px solid #1C1C22" }}>
          <div style={{ display:"flex", alignItems:"center", gap:9, padding:"10px", borderRadius:8, background:"#1C1C22", cursor:"pointer" }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#6366F1,#8B5CF6)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ color:"#fff", fontSize:11, fontWeight:700 }}>A</span>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#D4D4D8", fontSize:12, fontWeight:600 }}>Alex Chen</div>
              <div style={{ color:"#52525B", fontSize:10 }}>alex@brisk.app</div>
            </div>
            <span style={{ color:"#3F3F46", fontSize:14 }}>⋯</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflow:"auto", display:"flex", flexDirection:"column" }}>

        {/* Header */}
        <div style={{ height:58, background:"#0C0C0E", borderBottom:"1px solid #1C1C22", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 32px", flexShrink:0, position:"sticky", top:0, zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ color:"#3F3F46", fontSize:13 }}>Home</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <button style={{ background:"linear-gradient(135deg,#6366F1,#8B5CF6)", color:"#fff", border:"none", borderRadius:7, padding:"7px 16px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              + Create
            </button>
            <div style={{ width:32, height:32, borderRadius:8, background:"#1C1C22", border:"1px solid #2A2A35", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative" }}>
              <span style={{ fontSize:14 }}>🔔</span>
              <div style={{ position:"absolute", top:-2, right:-2, width:8, height:8, background:"#6366F1", borderRadius:"50%", border:"2px solid #0C0C0E" }} />
            </div>
          </div>
        </div>

        <div style={{ padding:"28px 32px", flex:1 }}>

          {/* Greeting */}
          <div style={{ marginBottom:24 }}>
            <h1 style={{ color:"#FAFAFA", fontSize:22, fontWeight:700, letterSpacing:"-0.5px", margin:"0 0 4px" }}>Dashboard</h1>
            <p style={{ color:"#52525B", fontSize:13, margin:0 }}>Monday, July 20 · Here's what's happening today.</p>
          </div>

          {/* Stat cards — glassmorphism panels */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
            {[
              { label:"Active Projects",  val:"12",    delta:"↑ 2 this week",     accent:"#6366F1" },
              { label:"Open Tasks",       val:"47",    delta:"8 due today",       accent:"#06B6D4" },
              { label:"Net Revenue",      val:"$24.8k",delta:"↑ 18% vs last mo", accent:"#10B981" },
              { label:"Team",             val:"6",     delta:"2 active now",      accent:"#F59E0B" },
            ].map(({ label, val, delta, accent }) => (
              <div key={label} style={{ background:"#111115", border:"1px solid #1C1C22", borderRadius:12, padding:"20px", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:accent+"08", borderRadius:"0 0 0 80px", pointerEvents:"none" }} />
                <div style={{ color:"#71717A", fontSize:11, fontWeight:500, marginBottom:14, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}</div>
                <div style={{ color:"#FAFAFA", fontSize:28, fontWeight:700, letterSpacing:"-0.8px", marginBottom:6 }}>{val}</div>
                <div style={{ fontSize:11, color:accent, fontWeight:500 }}>{delta}</div>
              </div>
            ))}
          </div>

          {/* Content */}
          <div style={{ display:"grid", gridTemplateColumns:"1.3fr 1fr", gap:18 }}>

            {/* Projects */}
            <div style={{ background:"#111115", border:"1px solid #1C1C22", borderRadius:12, overflow:"hidden" }}>
              <div style={{ padding:"16px 20px", borderBottom:"1px solid #1C1C22", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ color:"#E4E4E7", fontSize:13, fontWeight:600 }}>Projects</span>
                <span style={{ color:"#6366F1", fontSize:12, cursor:"pointer" }}>View all →</span>
              </div>

              {/* Column headers */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 90px 60px", gap:12, padding:"10px 20px 6px", borderBottom:"1px solid #18181B" }}>
                {["Name","Status","Done"].map(h => (
                  <span key={h} style={{ fontSize:10, color:"#52525B", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em" }}>{h}</span>
                ))}
              </div>

              {[
                { name:"Website Redesign", status:"On track",  pct:72, col:"#10B981" },
                { name:"Mobile App v2",   status:"In progress",pct:45, col:"#6366F1" },
                { name:"API Integration", status:"Review",     pct:88, col:"#F59E0B" },
                { name:"Q3 Marketing",    status:"At risk",    pct:30, col:"#EF4444" },
              ].map(({ name, status, pct, col }) => (
                <div key={name} style={{ display:"grid", gridTemplateColumns:"1fr 90px 60px", gap:12, padding:"13px 20px", alignItems:"center", borderBottom:"1px solid #18181B" }}>
                  <span style={{ color:"#A1A1AA", fontSize:13 }}>{name}</span>
                  <span style={{ fontSize:11, fontWeight:600, color:col }}>{status}</span>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ flex:1, height:3, background:"#27272A", borderRadius:2 }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:col, borderRadius:2 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right col */}
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {/* Tasks */}
              <div style={{ background:"#111115", border:"1px solid #1C1C22", borderRadius:12, overflow:"hidden" }}>
                <div style={{ padding:"14px 18px", borderBottom:"1px solid #1C1C22", display:"flex", justifyContent:"space-between" }}>
                  <span style={{ color:"#E4E4E7", fontSize:13, fontWeight:600 }}>Tasks today</span>
                  <span style={{ background:"#6366F115", color:"#818CF8", fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:10, border:"1px solid #6366F130" }}>8 open</span>
                </div>
                {[
                  { title:"Review design specs",  done:true  },
                  { title:"Write API docs",        done:false },
                  { title:"Team standup",          done:false },
                  { title:"Client call prep",      done:false },
                ].map(({ title, done }) => (
                  <div key={title} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 18px", borderBottom:"1px solid #18181B" }}>
                    <div style={{ width:15, height:15, borderRadius:4, border: done?"none":"1.5px solid #3F3F46", background: done?"#6366F1":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {done && <span style={{ color:"#fff", fontSize:8 }}>✓</span>}
                    </div>
                    <span style={{ fontSize:12, color: done?"#52525B":"#A1A1AA", textDecoration: done?"line-through":"none" }}>{title}</span>
                  </div>
                ))}
              </div>

              {/* Revenue chart */}
              <div style={{ background:"#111115", border:"1px solid #1C1C22", borderRadius:12, padding:"18px 20px", flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <span style={{ color:"#71717A", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em" }}>Revenue</span>
                  <span style={{ color:"#10B981", fontSize:11, fontWeight:600 }}>↑ 18%</span>
                </div>
                <div style={{ color:"#FAFAFA", fontSize:22, fontWeight:700, letterSpacing:"-0.5px", marginBottom:14 }}>$24,830</div>
                <div style={{ display:"flex", gap:3, alignItems:"flex-end", height:50 }}>
                  {[40,55,35,68,50,72,55,84,62,78,70,100].map((h,i) => (
                    <div key={i} style={{ flex:1, borderRadius:"3px 3px 0 0", height:`${h}%`,
                      background: i===11 ? "linear-gradient(to top,#6366F1,#8B5CF6)" : "#1C1C22" }} />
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
