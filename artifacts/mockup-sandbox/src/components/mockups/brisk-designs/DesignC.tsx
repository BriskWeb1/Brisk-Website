// Design I — "Ultra Minimal"
// Single centered column, max-width 780px. No sidebar at all.
// Everything lives in a beautiful vertical stack. Like Superhuman, Craft, or Bear.
// Typography-driven. Generous padding. Accent: forest green (#059669).

export function DesignC() {
  return (
    <div style={{ height:"100vh", fontFamily:"'Inter',sans-serif", background:"#FAFAF9", overflow:"auto" }}>

      {/* Slim top bar */}
      <div style={{ background:"#FAFAF9", borderBottom:"1px solid #EBEBEA", padding:"0 28px", height:48, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <div style={{ width:22, height:22, borderRadius:5, background:"#059669", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontWeight:900, fontSize:11 }}>B</span>
            </div>
            <span style={{ fontWeight:700, fontSize:13, color:"#111", letterSpacing:"-0.2px" }}>Brisk</span>
          </div>
          <nav style={{ display:"flex", gap:2 }}>
            {["Home","Work","Finance","People"].map((item, i) => (
              <div key={item} style={{ padding:"5px 11px", borderRadius:6, fontSize:13, cursor:"pointer",
                background: i===0?"#F0FDF4":"transparent",
                color: i===0?"#059669":"#A8A29E",
                fontWeight: i===0?600:400 }}>{item}</div>
            ))}
          </nav>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ display:"flex", alignItems:"center", gap:5, background:"#F5F5F4", borderRadius:6, padding:"5px 10px", cursor:"pointer" }}>
            <span style={{ color:"#A8A29E", fontSize:12 }}>⌕</span>
            <span style={{ color:"#A8A29E", fontSize:12 }}>Search</span>
          </div>
          <div style={{ width:28, height:28, borderRadius:"50%", background:"#059669", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <span style={{ color:"#fff", fontSize:10, fontWeight:700 }}>A</span>
          </div>
        </div>
      </div>

      {/* Content — centered column */}
      <div style={{ maxWidth:820, margin:"0 auto", padding:"36px 28px 60px" }}>

        {/* Heading */}
        <div style={{ marginBottom:32 }}>
          <div style={{ color:"#A8A29E", fontSize:12, marginBottom:6 }}>Monday, July 20, 2026</div>
          <h1 style={{ color:"#111", fontSize:26, fontWeight:800, letterSpacing:"-0.7px", margin:"0 0 8px" }}>Good morning, Alex.</h1>
          <p style={{ color:"#A8A29E", fontSize:14, margin:0 }}>You have 8 tasks due today and 3 meetings. Here's your overview.</p>
        </div>

        {/* Inline stat row */}
        <div style={{ display:"flex", gap:1, marginBottom:32 }}>
          {[
            { n:"12",    l:"projects"         },
            { n:"47",    l:"open tasks"       },
            { n:"$24.8k",l:"revenue MTD"      },
            { n:"89%",   l:"on-time rate"     },
            { n:"3",     l:"meetings today"   },
          ].map(({ n, l }, i) => (
            <div key={l} style={{
              flex:1, background:"#fff", border:"1px solid #EBEBEA",
              borderRadius: i===0?"10px 4px 4px 10px" : i===4?"4px 10px 10px 4px":"4px",
              padding:"16px 18px", marginRight: i<4?2:0
            }}>
              <div style={{ color:"#111", fontSize:22, fontWeight:800, letterSpacing:"-0.5px" }}>{n}</div>
              <div style={{ color:"#A8A29E", fontSize:11, marginTop:3 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Section: Today's focus */}
        <div style={{ marginBottom:32 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <h2 style={{ color:"#111", fontSize:15, fontWeight:700, margin:0, letterSpacing:"-0.3px" }}>Today's focus</h2>
            <span style={{ color:"#059669", fontSize:13, cursor:"pointer", fontWeight:500 }}>+ Add task</span>
          </div>
          <div style={{ background:"#fff", border:"1px solid #EBEBEA", borderRadius:12, overflow:"hidden" }}>
            {[
              { t:"Review design specifications",   done:true,  time:"Done",    tag:"Design"  },
              { t:"Write API documentation",         done:false, time:"10:00am", tag:"Dev"     },
              { t:"Team standup call",               done:false, time:"11:00am", tag:"Team"    },
              { t:"Prepare client presentation",     done:false, time:"2:00pm",  tag:"Client"  },
              { t:"Invoice — Acme Corp",             done:false, time:"EOD",     tag:"Finance" },
            ].map(({ t, done, time, tag }, i) => (
              <div key={t} style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 18px",
                background: done?"#FAFAF9":"#fff",
                borderBottom: i < 4 ? "1px solid #F5F5F4":"none" }}>
                <div style={{ width:18, height:18, borderRadius:5, border: done?"none":"1.5px solid #D7D3CB", background: done?"#059669":"#fff",
                  display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {done && <span style={{ color:"#fff", fontSize:9 }}>✓</span>}
                </div>
                <span style={{ flex:1, fontSize:13, color: done?"#A8A29E":"#111", fontWeight: done?400:500, textDecoration: done?"line-through":"none" }}>{t}</span>
                <span style={{ fontSize:11, color:"#C4BDB5", minWidth:48, textAlign:"right" }}>{time}</span>
                <span style={{ fontSize:10, fontWeight:600, color:"#059669", background:"#F0FDF4", padding:"2px 8px", borderRadius:8, minWidth:44, textAlign:"center" }}>{tag}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Projects */}
        <div style={{ marginBottom:32 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <h2 style={{ color:"#111", fontSize:15, fontWeight:700, margin:0, letterSpacing:"-0.3px" }}>Projects</h2>
            <span style={{ color:"#059669", fontSize:13, cursor:"pointer", fontWeight:500 }}>View all →</span>
          </div>
          <div style={{ background:"#fff", border:"1px solid #EBEBEA", borderRadius:12, overflow:"hidden" }}>
            {[
              { n:"Website Redesign",  p:72, s:"On track",   c:"#059669", due:"Jul 28" },
              { n:"Mobile App v2",     p:45, s:"In progress", c:"#6366F1", due:"Aug 15" },
              { n:"API Integration",   p:88, s:"Review",      c:"#F59E0B", due:"Jul 25" },
              { n:"Q3 Marketing",      p:30, s:"At risk",     c:"#EF4444", due:"Sep 1"  },
            ].map(({ n, p, s, c, due }, i) => (
              <div key={n} style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 18px",
                borderBottom: i < 3 ? "1px solid #F5F5F4" : "none" }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:c, flexShrink:0 }} />
                <span style={{ flex:1, fontSize:13, fontWeight:500, color:"#111" }}>{n}</span>
                <span style={{ fontSize:11, fontWeight:600, color:c }}>{s}</span>
                <div style={{ width:90, height:4, background:"#F0EFEC", borderRadius:2 }}>
                  <div style={{ width:`${p}%`, height:"100%", background:c, borderRadius:2 }} />
                </div>
                <span style={{ fontSize:11, color:"#A8A29E", minWidth:36 }}>{p}%</span>
                <span style={{ fontSize:11, color:"#C4BDB5" }}>Due {due}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Upcoming + Activity — 2 col */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>

          {/* Meetings */}
          <div>
            <h2 style={{ color:"#111", fontSize:15, fontWeight:700, margin:"0 0 14px", letterSpacing:"-0.3px" }}>Upcoming meetings</h2>
            <div style={{ background:"#fff", border:"1px solid #EBEBEA", borderRadius:12, overflow:"hidden" }}>
              {[
                { t:"Design review",   time:"2:00 PM", who:"5 people" },
                { t:"Client call",     time:"4:30 PM", who:"3 people" },
                { t:"Sprint planning", time:"Tomorrow",who:"8 people" },
              ].map(({ t, time, who }, i) => (
                <div key={t} style={{ padding:"12px 16px", borderBottom: i<2?"1px solid #F5F5F4":"none", display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:36, height:36, borderRadius:9, background:"#F0FDF4", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <span style={{ color:"#059669", fontSize:10, fontWeight:800 }}>{time.includes("Tomorrow")?"TMR":time.split(":")[0]}</span>
                    {!time.includes("Tomorrow") && <span style={{ color:"#059669", fontSize:8 }}>PM</span>}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ color:"#111", fontSize:12, fontWeight:600 }}>{t}</div>
                    <div style={{ color:"#A8A29E", fontSize:11, marginTop:1 }}>{who}</div>
                  </div>
                  <button style={{ background:"#059669", border:"none", borderRadius:6, padding:"4px 10px", fontSize:11, color:"#fff", cursor:"pointer", fontWeight:600 }}>Join</button>
                </div>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div>
            <h2 style={{ color:"#111", fontSize:15, fontWeight:700, margin:"0 0 14px", letterSpacing:"-0.3px" }}>Recent activity</h2>
            <div style={{ background:"#fff", border:"1px solid #EBEBEA", borderRadius:12, overflow:"hidden" }}>
              {[
                { who:"Sarah K.", act:"completed task in",  proj:"Website Redesign", ago:"2m" },
                { who:"You",      act:"created",            proj:"Invoice #INV-0024", ago:"1h" },
                { who:"Marcus",   act:"commented on",       proj:"Mobile App v2",    ago:"3h" },
                { who:"System",   act:"updated",            proj:"Finance summary",   ago:"5h" },
              ].map(({ who, act, proj, ago }, i) => (
                <div key={ago} style={{ display:"flex", gap:10, padding:"12px 16px", borderBottom: i<3?"1px solid #F5F5F4":"none", alignItems:"flex-start" }}>
                  <div style={{ width:26, height:26, borderRadius:"50%", background:"#F0FDF4", border:"1.5px solid #D1FAE5", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <span style={{ color:"#059669", fontSize:9, fontWeight:700 }}>{who[0]}</span>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12 }}>
                      <span style={{ color:"#111", fontWeight:600 }}>{who} </span>
                      <span style={{ color:"#A8A29E" }}>{act} </span>
                      <span style={{ color:"#059669", fontWeight:500 }}>{proj}</span>
                    </div>
                    <div style={{ color:"#C4BDB5", fontSize:10, marginTop:3 }}>{ago} ago</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
