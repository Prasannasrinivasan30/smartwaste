import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from "recharts";

// ── Colour tokens ──────────────────────────────────────────────────────────
const C = {
  emerald: "#00ff87",
  teal: "#00d4aa",
  cyan: "#00bcd4",
  deepGreen: "#0a2e1a",
  darkBg: "#050f0a",
  cardDark: "rgba(10,46,26,0.7)",
  cardGlass: "rgba(0,255,135,0.05)",
  glowGreen: "rgba(0,255,135,0.3)",
  glowTeal: "rgba(0,212,170,0.3)",
  warn: "#ff9800",
  danger: "#ff5252",
  blue: "#29b6f6",
};

// ── Fake sensor / chart data ──────────────────────────────────────────────
const BINS = [
  { id: "B1", loc: "Main Gate", wet: 72, dry: 45, status: "normal", sensor: "online" },
  { id: "B2", loc: "Library", wet: 88, dry: 30, status: "warning", sensor: "online" },
  { id: "B3", loc: "Cafeteria", wet: 95, dry: 60, status: "overflow", sensor: "online" },
  { id: "B4", loc: "Hostel A", wet: 40, dry: 75, status: "normal", sensor: "online" },
  { id: "B5", loc: "Lab Block", wet: 20, dry: 55, status: "normal", sensor: "offline" },
  { id: "B6", loc: "Sports", wet: 55, dry: 38, status: "normal", sensor: "online" },
];

const dailyData = [
  { day: "Mon", wet: 42, dry: 38 }, { day: "Tue", wet: 55, dry: 44 },
  { day: "Wed", wet: 48, dry: 50 }, { day: "Thu", wet: 62, dry: 42 },
  { day: "Fri", wet: 70, dry: 55 }, { day: "Sat", wet: 38, dry: 30 },
  { day: "Sun", wet: 30, dry: 25 },
];

const weeklyTrend = [
  { week: "W1", total: 320 }, { week: "W2", total: 410 },
  { week: "W3", total: 375 }, { week: "W4", total: 460 },
];

const pieData = [
  { name: "Wet Waste", value: 58, color: C.teal },
  { name: "Dry Waste", value: 42, color: C.cyan },
];

const SENSORS = [
  { name: "Ultrasonic", icon: "📡", value: "23 cm", status: "Active", detail: "Fill level detection" },
  { name: "Moisture", icon: "💧", value: "67%", status: "Active", detail: "Wet/Dry classification" },
  { name: "Gas (MQ-2)", icon: "🔬", value: "120 ppm", status: "Alert", detail: "Methane & CO₂" },
  { name: "IR Sensor", icon: "🔴", value: "Triggered", status: "Active", detail: "Object presence" },
];

const FEATURES = [
  { icon: "📊", title: "Real-Time Monitoring", desc: "Live bin fill levels updated every 30 seconds from IoT nodes." },
  { icon: "♻️", title: "Auto Wet/Dry Split", desc: "Moisture + IR sensors classify waste and trigger servo motors." },
  { icon: "🚨", title: "Overflow Alerts", desc: "Instant push notifications when bins exceed 90% capacity." },
  { icon: "🗺️", title: "GPS Bin Tracking", desc: "Geo-fence and route collection vehicles dynamically." },
  { icon: "🤖", title: "AI Prediction", desc: "ML model forecasts bin fill times for optimised schedules." },
  { icon: "📈", title: "Smart Analytics", desc: "Weekly/monthly waste trend reports with export support." },
  { icon: "📶", title: "ESP8266 WiFi", desc: "Low-power WiFi modules stream data over MQTT protocol." },
  { icon: "🌿", title: "Eco Impact Score", desc: "Track CO₂ savings and sustainability KPIs in real time." },
];

// ── Utility ────────────────────────────────────────────────────────────────
const fillColor = (v) =>
  v >= 90 ? C.danger : v >= 75 ? C.warn : C.emerald;

const statusBadge = (s) => ({
  normal: { bg: "rgba(0,255,135,.15)", color: C.emerald, label: "Normal" },
  warning: { bg: "rgba(255,152,0,.15)", color: C.warn, label: "Warning" },
  overflow: { bg: "rgba(255,82,82,.15)", color: C.danger, label: "Overflow" },
}[s] || { bg: "transparent", color: "#aaa", label: s });

// ── Shared styles ──────────────────────────────────────────────────────────
const glassCard = {
  background: "rgba(10,30,20,0.6)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(0,255,135,0.12)",
  borderRadius: 16,
};

// ══════════════════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("home");
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const nav = (p) => { setPage(p); setMenuOpen(false); window.scrollTo(0, 0); };

  return (
    <div style={{
      minHeight: "100vh",
      background: dark ? "#050f0a" : "#f0faf4",
      color: dark ? "#e0ffe8" : "#0a2e1a",
      fontFamily: "'Exo 2', 'Rajdhani', sans-serif",
      transition: "background .4s, color .4s",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Exo+2:wght@300;400;600;700;900&family=Orbitron:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:6px}
        ::-webkit-scrollbar-track{background:#050f0a}
        ::-webkit-scrollbar-thumb{background:#00ff8760;border-radius:3px}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes glow{0%,100%{box-shadow:0 0 20px #00ff8730}50%{box-shadow:0 0 40px #00ff8770}}
        @keyframes slideIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fillBar{from{width:0}to{width:var(--w)}}
        @keyframes orbit{from{transform:rotate(0) translateX(60px) rotate(0)}to{transform:rotate(360deg) translateX(60px) rotate(-360deg)}}
        @keyframes ping{0%{transform:scale(1);opacity:.8}75%,100%{transform:scale(2);opacity:0}}
        .nav-link{cursor:pointer;padding:8px 14px;border-radius:8px;transition:.2s;font-weight:600;letter-spacing:.5px;font-size:14px}
        .nav-link:hover{background:rgba(0,255,135,.12);color:#00ff87}
        .nav-active{background:rgba(0,255,135,.18);color:#00ff87}
        .btn-primary{cursor:pointer;padding:12px 28px;border:none;border-radius:10px;font-family:inherit;font-weight:700;font-size:15px;letter-spacing:.8px;background:linear-gradient(135deg,#00ff87,#00d4aa);color:#050f0a;transition:.2s;position:relative;overflow:hidden}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 8px 30px #00ff8740}
        .btn-outline{cursor:pointer;padding:12px 28px;border:1.5px solid #00ff87;border-radius:10px;font-family:inherit;font-weight:700;font-size:15px;letter-spacing:.8px;background:transparent;color:#00ff87;transition:.2s}
        .btn-outline:hover{background:rgba(0,255,135,.1);transform:translateY(-2px)}
        .card-hover{transition:.3s;cursor:default}
        .card-hover:hover{transform:translateY(-4px);border-color:rgba(0,255,135,.3)!important;box-shadow:0 12px 40px rgba(0,255,135,.1)}
        .stat-card{animation:slideIn .6s ease both}
        .stat-card:nth-child(1){animation-delay:.1s}
        .stat-card:nth-child(2){animation-delay:.2s}
        .stat-card:nth-child(3){animation-delay:.3s}
        .stat-card:nth-child(4){animation-delay:.4s}
        table{width:100%;border-collapse:collapse}
        th,td{padding:12px 16px;text-align:left;border-bottom:1px solid rgba(0,255,135,.08);font-size:14px}
        th{color:#00d4aa;font-weight:700;letter-spacing:.5px;font-size:12px;text-transform:uppercase}
        tr:hover td{background:rgba(0,255,135,.04)}
        input,textarea,select{background:rgba(0,255,135,.05);border:1px solid rgba(0,255,135,.2);border-radius:10px;color:inherit;font-family:inherit;font-size:14px;padding:12px 16px;width:100%;outline:none;transition:.2s}
        input:focus,textarea:focus,select:focus{border-color:#00ff87;box-shadow:0 0 0 3px rgba(0,255,135,.1)}
        label{display:block;margin-bottom:6px;font-size:13px;color:#00d4aa;font-weight:600;letter-spacing:.5px}
      `}</style>

      {/* NAV */}
      <Navbar dark={dark} setDark={setDark} page={page} nav={nav} menuOpen={menuOpen} setMenuOpen={setMenuOpen} time={time} />

      {/* PAGES */}
      {page === "home" && <HomePage nav={nav} dark={dark} />}
      {page === "about" && <AboutPage dark={dark} />}
      {page === "features" && <FeaturesPage dark={dark} />}
      {page === "dashboard" && <DashboardPage dark={dark} time={time} />}
      {page === "reports" && <ReportsPage dark={dark} />}
      {page === "contact" && <ContactPage dark={dark} />}

      <Footer nav={nav} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  NAVBAR
// ══════════════════════════════════════════════════════════════════════════
function Navbar({ dark, setDark, page, nav, menuOpen, setMenuOpen, time }) {
  const links = [
    { id: "home", label: "Home" }, { id: "about", label: "About" },
    { id: "features", label: "Features" }, { id: "dashboard", label: "Dashboard" },
    { id: "reports", label: "Reports" }, { id: "contact", label: "Contact" },
  ];
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 1000,
      background: "rgba(5,15,10,0.85)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(0,255,135,.1)",
      padding: "0 24px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", height: 64, gap: 16 }}>
        {/* Logo */}
        <div onClick={() => nav("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10, flex: "none" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg,#00ff87,#00d4aa)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18
          }}>♻️</div>
          <span style={{ fontFamily: "'Orbitron',sans-serif", fontWeight: 900, fontSize: 16, color: C.emerald, letterSpacing: 1 }}>
            SmartWaste
          </span>
        </div>

        {/* Desktop links */}
        <div style={{ display: "flex", gap: 4, flex: 1, justifyContent: "center", flexWrap: "wrap" }}
          className="desktop-nav">
          {links.map(l => (
            <span key={l.id} onClick={() => nav(l.id)}
              className={`nav-link${page === l.id ? " nav-active" : ""}`}
              style={{ color: page === l.id ? C.emerald : "#a0d4b0" }}>{l.label}</span>
          ))}
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none" }}>
          <span style={{ fontSize: 12, color: "#4a8a5a", letterSpacing: 1, fontFamily: "'Orbitron',sans-serif" }}>
            {time.toLocaleTimeString()}
          </span>
          <button onClick={() => setDark(!dark)} style={{
            background: "rgba(0,255,135,.1)", border: "1px solid rgba(0,255,135,.2)",
            borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 16, color: C.emerald,
          }}>{dark ? "☀️" : "🌙"}</button>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{
            background: "none", border: "none", cursor: "pointer", fontSize: 22, color: C.emerald,
            display: "none"
          }} id="hamburger">☰</button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ padding: "12px 24px 16px", borderTop: "1px solid rgba(0,255,135,.08)", display: "flex", flexDirection: "column", gap: 4 }}>
          {links.map(l => (
            <span key={l.id} onClick={() => nav(l.id)}
              className={`nav-link${page === l.id ? " nav-active" : ""}`}
              style={{ color: page === l.id ? C.emerald : "#a0d4b0" }}>{l.label}</span>
          ))}
        </div>
      )}

      <style>{`
        @media(max-width:768px){
          .desktop-nav{display:none!important}
          #hamburger{display:block!important}
        }
      `}</style>
    </nav>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  HOME PAGE
// ══════════════════════════════════════════════════════════════════════════
function HomePage({ nav }) {
  const [count, setCount] = useState({ bins: 0, total: 0, wet: 0, dry: 0 });
  useEffect(() => {
    const targets = { bins: 48, total: 1240, wet: 720, dry: 520 };
    const step = 40;
    const t = setInterval(() => {
      setCount(c => {
        const next = {
          bins: Math.min(c.bins + 1, targets.bins),
          total: Math.min(c.total + 30, targets.total),
          wet: Math.min(c.wet + 18, targets.wet),
          dry: Math.min(c.dry + 13, targets.dry),
        };
        if (next.bins === targets.bins) clearInterval(t);
        return next;
      });
    }, step);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={{ position: "relative", minHeight: "92vh", display: "flex", alignItems: "center", overflow: "hidden", padding: "80px 24px" }}>
        {/* Animated bg */}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
          {[...Array(20)].map((_, i) => (
            <div key={i} style={{
              position: "absolute",
              width: Math.random() * 4 + 2,
              height: Math.random() * 4 + 2,
              borderRadius: "50%",
              background: i % 2 === 0 ? C.emerald : C.teal,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.6 + 0.1,
              animation: `pulse ${2 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }} />
          ))}
          <div style={{
            position: "absolute", right: "5%", top: "10%",
            width: 400, height: 400, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,255,135,.08) 0%, transparent 70%)",
          }} />
          <div style={{
            position: "absolute", left: "-5%", bottom: "10%",
            width: 300, height: 300, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,212,170,.06) 0%, transparent 70%)",
          }} />
          {/* Circuit lines */}
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: .06 }}>
            {[...Array(8)].map((_, i) => (
              <line key={i} x1={`${i * 15}%`} y1="0" x2={`${i * 15 + 5}%`} y2="100%"
                stroke="#00ff87" strokeWidth="1" />
            ))}
            {[...Array(6)].map((_, i) => (
              <line key={i} x1="0" y1={`${i * 20}%`} x2="100%" y2={`${i * 20 + 3}%`}
                stroke="#00d4aa" strokeWidth="1" />
            ))}
          </svg>
        </div>

        <div style={{ maxWidth: 1280, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center", position: "relative", zIndex: 1 }}>
          {/* Text */}
          <div style={{ animation: "slideIn .8s ease both" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(0,255,135,.1)", border: "1px solid rgba(0,255,135,.2)",
              borderRadius: 100, padding: "6px 16px", marginBottom: 24,
              fontSize: 13, fontWeight: 600, color: C.emerald, letterSpacing: 1,
            }}>
              <span style={{ animation: "pulse 1.5s infinite", display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: C.emerald }} />
              IoT-POWERED SMART WASTE MANAGEMENT
            </div>

            <h1 style={{
              fontFamily: "'Orbitron',sans-serif", fontWeight: 900,
              fontSize: "clamp(2rem,4vw,3.4rem)", lineHeight: 1.15,
              marginBottom: 20,
              background: "linear-gradient(135deg,#00ff87,#00d4aa,#29b6f6)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Smart Waste Management<br />for Smart Campuses
            </h1>

            <p style={{ fontSize: 17, color: "#7ab890", lineHeight: 1.8, marginBottom: 32, maxWidth: 480 }}>
              An IoT-enabled platform that automatically segregates wet & dry waste,
              monitors bin levels in real-time, and delivers actionable analytics — 
              making campuses cleaner, greener, and smarter.
            </p>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <button className="btn-primary" onClick={() => nav("dashboard")}>📊 View Dashboard</button>
              <button className="btn-outline" onClick={() => nav("about")}>🔍 Learn More</button>
            </div>

            <div style={{ display: "flex", gap: 32, marginTop: 48, flexWrap: "wrap" }}>
              {[
                { label: "Uptime", val: "99.7%" },
                { label: "Response", val: "<2s" },
                { label: "Accuracy", val: "94%" },
              ].map(m => (
                <div key={m.label}>
                  <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 22, fontWeight: 900, color: C.emerald }}>{m.val}</div>
                  <div style={{ fontSize: 12, color: "#4a7a5a", letterSpacing: 1, textTransform: "uppercase" }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Illustration */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <SmartBinIllustration />
          </div>
        </div>

        <style>{`@media(max-width:768px){section>div>div:first-child+div{display:none}section>div{grid-template-columns:1fr!important}}`}</style>
      </section>

      {/* Stats */}
      <section style={{ padding: "60px 24px", background: "rgba(0,255,135,.02)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20 }}>
            {[
              { icon: "🗑️", label: "Total Smart Bins", val: count.bins, unit: "", color: C.emerald },
              { icon: "⚖️", label: "Waste Collected (kg)", val: count.total, unit: "", color: C.teal },
              { icon: "💧", label: "Wet Waste (kg)", val: count.wet, unit: "", color: C.cyan },
              { icon: "📦", label: "Dry Waste (kg)", val: count.dry, unit: "", color: "#a8e6cf" },
            ].map((s, i) => (
              <div key={i} className="stat-card card-hover" style={{
                ...glassCard, padding: "28px 24px",
                borderLeft: `3px solid ${s.color}`,
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{s.icon}</div>
                <div style={{
                  fontFamily: "'Orbitron',sans-serif", fontSize: 36, fontWeight: 900,
                  color: s.color, lineHeight: 1,
                }}>{s.val}{s.unit}</div>
                <div style={{ fontSize: 13, color: "#5a8a6a", marginTop: 6, letterSpacing: .5 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mini Features Preview */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <SectionHeader title="Why SmartWaste?" sub="Combining IoT, AI, and green engineering" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20, marginTop: 48 }}>
            {FEATURES.slice(0, 4).map((f, i) => (
              <FeatureCard key={i} f={f} delay={i * 0.1} />
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 40 }}>
            <button className="btn-outline" onClick={() => nav("features")}>View All Features →</button>
          </div>
        </div>
      </section>

      {/* Workflow preview */}
      <section style={{ padding: "80px 24px", background: "rgba(0,255,135,.02)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <SectionHeader title="Smart Segregation Workflow" sub="From waste input to clean separation" />
          <WorkflowDiagram />
        </div>
      </section>
    </div>
  );
}

// ── Smart Bin SVG Illustration ─────────────────────────────────────────────
function SmartBinIllustration() {
  return (
    <div style={{ position: "relative", width: 320, height: 380 }}>
      {/* Orbit ring */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 240, height: 240,
        border: "1px dashed rgba(0,255,135,.2)",
        borderRadius: "50%",
        transform: "translate(-50%,-50%)",
      }}>
        {[0, 72, 144, 216, 288].map((deg, i) => (
          <div key={i} style={{
            position: "absolute", top: "50%", left: "50%",
            width: 28, height: 28, borderRadius: "50%",
            background: "rgba(0,255,135,.1)",
            border: "1px solid rgba(0,255,135,.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12,
            transform: `rotate(${deg}deg) translateX(110px) rotate(-${deg}deg) translate(-50%,-50%)`,
            animation: "pulse 2s ease-in-out infinite",
            animationDelay: `${i * .4}s`,
          }}>
            {["📡", "💧", "🔴", "⚡", "📶"][i]}
          </div>
        ))}
      </div>

      {/* Bin body */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        animation: "float 3s ease-in-out infinite",
        zIndex: 2,
      }}>
        {/* Body */}
        <div style={{
          width: 110, height: 130, margin: "0 auto",
          background: "linear-gradient(135deg,rgba(0,255,135,.2),rgba(0,212,170,.1))",
          border: "2px solid rgba(0,255,135,.4)",
          borderRadius: "8px 8px 16px 16px",
          position: "relative",
          boxShadow: "0 0 30px rgba(0,255,135,.2)",
          backdropFilter: "blur(10px)",
        }}>
          {/* Fill level */}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            height: "60%",
            background: "linear-gradient(0deg,rgba(0,212,170,.3),rgba(0,255,135,.1))",
            borderRadius: "0 0 14px 14px",
            transition: "height 1s",
          }} />
          {/* Screen */}
          <div style={{
            position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)",
            width: 60, height: 40, background: "rgba(0,0,0,.5)",
            border: "1px solid rgba(0,255,135,.3)", borderRadius: 6,
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", gap: 2,
          }}>
            <div style={{ fontSize: 8, color: C.emerald, fontFamily: "'Orbitron',sans-serif" }}>60%</div>
            <div style={{ width: 40, height: 3, background: "rgba(0,255,135,.2)", borderRadius: 2 }}>
              <div style={{ width: "60%", height: "100%", background: C.emerald, borderRadius: 2, animation: "pulse 2s infinite" }} />
            </div>
            <div style={{ fontSize: 7, color: C.teal }}>FILL LEVEL</div>
          </div>
          {/* WiFi icon */}
          <div style={{ position: "absolute", top: 8, right: 8, fontSize: 10, color: C.emerald, animation: "pulse 1.5s infinite" }}>📶</div>
          {/* Separator line */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, background: "rgba(0,255,135,.2)" }} />
          <div style={{ position: "absolute", bottom: 8, left: 10, fontSize: 8, color: C.teal }}>💧WET</div>
          <div style={{ position: "absolute", bottom: 8, right: 8, fontSize: 8, color: C.cyan }}>📦DRY</div>
        </div>
        {/* Lid */}
        <div style={{
          width: 120, height: 18, margin: "0 auto",
          background: "linear-gradient(90deg,rgba(0,255,135,.3),rgba(0,212,170,.2))",
          border: "2px solid rgba(0,255,135,.4)",
          borderRadius: "8px 8px 0 0",
          position: "relative",
        }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 30, height: 8, background: "rgba(0,255,135,.3)", borderRadius: 4 }} />
        </div>
        {/* Base */}
        <div style={{
          width: 100, height: 12, margin: "0 auto",
          background: "rgba(0,212,170,.15)",
          border: "1px solid rgba(0,255,135,.2)",
          borderRadius: "0 0 8px 8px",
        }} />
      </div>

      {/* Glow */}
      <div style={{
        position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
        width: 120, height: 20, background: "radial-gradient(ellipse,rgba(0,255,135,.3),transparent)",
        filter: "blur(8px)",
      }} />
    </div>
  );
}

// ── Section Header ──────────────────────────────────────────────────────────
function SectionHeader({ title, sub }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 8 }}>
      <h2 style={{
        fontFamily: "'Orbitron',sans-serif", fontWeight: 900,
        fontSize: "clamp(1.6rem,3vw,2.4rem)",
        background: "linear-gradient(135deg,#00ff87,#00d4aa)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        marginBottom: 12,
      }}>{title}</h2>
      {sub && <p style={{ color: "#5a8a6a", fontSize: 15 }}>{sub}</p>}
    </div>
  );
}

// ── Feature Card ───────────────────────────────────────────────────────────
function FeatureCard({ f, delay = 0 }) {
  return (
    <div className="card-hover" style={{
      ...glassCard, padding: "28px 24px",
      animation: `slideIn .6s ease both`,
      animationDelay: `${delay}s`,
    }}>
      <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
      <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 10, fontSize: 16, letterSpacing: .3 }}>{f.title}</h3>
      <p style={{ color: "#5a8a6a", fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
    </div>
  );
}

// ── Workflow Diagram ────────────────────────────────────────────────────────
function WorkflowDiagram() {
  const steps = [
    { icon: "🗑️", label: "Waste Input", color: "#7ab890" },
    { icon: "📡", label: "Sensor Detection", color: C.cyan },
    { icon: "🤖", label: "AI Classification", color: C.teal },
    { icon: "⚙️", label: "Servo Motor Action", color: C.emerald },
    { icon: "♻️", label: "Sorted Storage", color: "#a8e6cf" },
  ];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "wrap", marginTop: 48 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
            animation: `slideIn .5s ease both`,
            animationDelay: `${i * .12}s`,
          }}>
            <div style={{
              width: 70, height: 70, borderRadius: 18,
              background: `rgba(0,0,0,.4)`,
              border: `2px solid ${s.color}40`,
              boxShadow: `0 0 20px ${s.color}20`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, animation: "glow 3s ease-in-out infinite",
              animationDelay: `${i * .5}s`,
            }}>{s.icon}</div>
            <span style={{ fontSize: 12, color: s.color, fontWeight: 700, textAlign: "center", letterSpacing: .5 }}>{s.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ width: 40, height: 2, background: `linear-gradient(90deg,${steps[i].color},${steps[i + 1].color})`, margin: "0 8px", marginBottom: 24, opacity: .5, flexShrink: 0 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: steps[i + 1].color, marginLeft: "auto", marginTop: -3 }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  ABOUT PAGE
// ══════════════════════════════════════════════════════════════════════════
function AboutPage() {
  return (
    <div style={{ padding: "80px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <SectionHeader title="About the Project" sub="Smart Campus Waste Management Using IoT" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24, marginTop: 56 }}>
        {[
          {
            icon: "⚠️", title: "Problem Statement", color: C.warn,
            text: "Traditional campus waste management relies on manual bin checks leading to overflows, unhygienic conditions, and inefficient collection routes. Mixed waste ends up in landfills due to poor segregation, increasing environmental impact and recycling costs.",
          },
          {
            icon: "🎯", title: "Project Objectives", color: C.emerald,
            text: "Automate waste segregation using IoT sensors. Provide real-time monitoring and overflow alerts. Optimise collection schedules using AI. Reduce campus carbon footprint by 40%. Generate actionable analytics for campus administrators.",
          },
          {
            icon: "🌍", title: "Why Smart Waste?", color: C.teal,
            text: "Campuses generate 2–5 kg of waste per student daily. Smart systems reduce collection costs by 30%, improve recycling rates to 75%+, and create a healthier, cleaner environment while educating students on sustainability.",
          },
          {
            icon: "📡", title: "IoT Advantage", color: C.cyan,
            text: "Ultrasonic and moisture sensors feed data to ESP8266 modules that publish over MQTT to a cloud dashboard. No manual inspection needed — every bin reports its status every 60 seconds, enabling predictive analytics.",
          },
        ].map((card, i) => (
          <div key={i} className="card-hover" style={{
            ...glassCard, padding: 28,
            animation: `slideIn .6s ease both`, animationDelay: `${i * .1}s`,
            borderTop: `3px solid ${card.color}60`,
          }}>
            <div style={{ fontSize: 32, marginBottom: 14 }}>{card.icon}</div>
            <h3 style={{ color: card.color, fontWeight: 700, marginBottom: 12, fontSize: 17 }}>{card.title}</h3>
            <p style={{ color: "#5a8a6a", lineHeight: 1.8, fontSize: 14 }}>{card.text}</p>
          </div>
        ))}
      </div>

      {/* Architecture Diagram */}
      <div style={{ marginTop: 80 }}>
        <SectionHeader title="IoT Architecture" sub="End-to-end data flow from sensors to dashboard" />
        <IoTArchDiagram />
      </div>

      {/* Sensor explanation */}
      <div style={{ marginTop: 80 }}>
        <SectionHeader title="Sensor Working" sub="How each sensor contributes to smart segregation" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20, marginTop: 40 }}>
          {SENSORS.map((s, i) => (
            <div key={i} className="card-hover" style={{ ...glassCard, padding: 24 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>{s.icon}</div>
              <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 6, fontSize: 15 }}>{s.name} Sensor</h3>
              <p style={{ fontSize: 13, color: "#5a8a6a", marginBottom: 12, lineHeight: 1.7 }}>{s.detail}</p>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: s.status === "Alert" ? "rgba(255,82,82,.1)" : "rgba(0,255,135,.1)",
                border: `1px solid ${s.status === "Alert" ? C.danger : C.emerald}40`,
                borderRadius: 100, padding: "4px 12px", fontSize: 12, fontWeight: 600,
                color: s.status === "Alert" ? C.danger : C.emerald,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", animation: "pulse 1.5s infinite" }} />
                {s.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IoTArchDiagram() {
  const layers = [
    { label: "Hardware Layer", items: ["Arduino Uno", "ESP8266 WiFi", "Servo Motor", "Sensors"], color: C.teal },
    { label: "Communication Layer", items: ["MQTT Protocol", "WiFi / LoRa", "JSON Payloads", "Cloud MQTT Broker"], color: C.cyan },
    { label: "Backend Layer", items: ["Node.js API", "MySQL / Firebase", "Data Processing", "Alert Engine"], color: C.emerald },
    { label: "Frontend Layer", items: ["React Dashboard", "Real-time Charts", "Push Alerts", "Analytics"], color: "#a8e6cf" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginTop: 40 }}>
      {layers.map((l, i) => (
        <div key={i} style={{
          ...glassCard, padding: 24, textAlign: "center",
          borderBottom: `3px solid ${l.color}60`,
          animation: `slideIn .5s ease both`, animationDelay: `${i * .12}s`,
        }}>
          <div style={{ color: l.color, fontWeight: 700, fontSize: 13, letterSpacing: 1, marginBottom: 16, textTransform: "uppercase" }}>{l.label}</div>
          {l.items.map((it, j) => (
            <div key={j} style={{
              background: `${l.color}10`, border: `1px solid ${l.color}20`,
              borderRadius: 8, padding: "8px 12px", marginBottom: 8,
              fontSize: 13, color: "#a0d4b0",
            }}>{it}</div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  FEATURES PAGE
// ══════════════════════════════════════════════════════════════════════════
function FeaturesPage() {
  return (
    <div style={{ padding: "80px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <SectionHeader title="Platform Features" sub="Everything you need for smart campus waste management" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 24, marginTop: 56 }}>
        {FEATURES.map((f, i) => <FeatureCard key={i} f={f} delay={i * 0.07} />)}
      </div>

      <div style={{ marginTop: 80 }}>
        <SectionHeader title="IoT Sensor Dashboard" sub="Live readings from all deployed sensors" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, marginTop: 40 }}>
          {SENSORS.map((s, i) => <SensorCard key={i} s={s} />)}
        </div>
      </div>

      <div style={{ marginTop: 80 }}>
        <SectionHeader title="Smart Segregation Workflow" sub="Automated waste sorting in 5 simple steps" />
        <WorkflowDiagram />
      </div>
    </div>
  );
}

function SensorCard({ s }) {
  const [val, setVal] = useState(s.value);
  useEffect(() => {
    const t = setInterval(() => {
      const n = parseInt(s.value) + Math.floor(Math.random() * 10 - 5);
      setVal(`${n} ${s.value.replace(/[0-9]/g, "").trim()}`);
    }, 3000);
    return () => clearInterval(t);
  }, [s.value]);

  return (
    <div className="card-hover" style={{ ...glassCard, padding: 24, position: "relative", overflow: "hidden" }}>
      <div style={{
        position: "absolute", top: -20, right: -20,
        width: 80, height: 80, borderRadius: "50%",
        background: `radial-gradient(circle,${s.status === "Alert" ? "rgba(255,82,82,.15)" : "rgba(0,255,135,.1)"},transparent)`,
      }} />
      <div style={{ fontSize: 32, marginBottom: 12 }}>{s.icon}</div>
      <h3 style={{ color: s.status === "Alert" ? C.warn : C.emerald, fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{s.name}</h3>
      <div style={{ fontSize: 12, color: "#4a7a5a", marginBottom: 16 }}>{s.detail}</div>
      <div style={{
        fontFamily: "'Orbitron',sans-serif", fontSize: 26, fontWeight: 900,
        color: s.status === "Alert" ? C.warn : C.emerald,
        marginBottom: 12,
      }}>{val}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700,
          color: s.status === "Alert" ? C.warn : C.emerald,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", animation: "pulse 1.5s infinite" }} />
          {s.status}
        </div>
        <span style={{ fontSize: 10, color: "#3a6a4a" }}>Updated just now</span>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  DASHBOARD PAGE
// ══════════════════════════════════════════════════════════════════════════
function DashboardPage({ time }) {
  const [alert, setAlert] = useState(true);
  const overflowBins = BINS.filter(b => b.status === "overflow");

  return (
    <div style={{ padding: "32px 24px", maxWidth: 1400, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Orbitron',sans-serif", fontWeight: 900, fontSize: 24, color: C.emerald, letterSpacing: 1 }}>Admin Dashboard</h1>
          <p style={{ color: "#4a7a5a", fontSize: 13, marginTop: 4 }}>{time.toLocaleString()} • Campus IoT Network</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {[
            { label: "Bins Online", val: "5/6", color: C.emerald },
            { label: "Alerts", val: overflowBins.length, color: overflowBins.length ? C.danger : C.emerald },
            { label: "Network", val: "Strong", color: C.teal },
          ].map(m => (
            <div key={m.label} style={{
              ...glassCard, padding: "10px 18px", textAlign: "center",
            }}>
              <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 18, fontWeight: 900, color: m.color }}>{m.val}</div>
              <div style={{ fontSize: 11, color: "#4a7a5a", marginTop: 2 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Alert banner */}
      {alert && overflowBins.length > 0 && (
        <div style={{
          background: "rgba(255,82,82,.1)", border: "1px solid rgba(255,82,82,.3)",
          borderRadius: 12, padding: "14px 20px", marginBottom: 24,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ animation: "pulse 1s infinite", fontSize: 20 }}>🚨</span>
            <span style={{ color: C.danger, fontWeight: 700, fontSize: 14 }}>
              OVERFLOW DETECTED — {overflowBins.map(b => b.loc).join(", ")} bin is at capacity. Immediate collection required.
            </span>
          </div>
          <button onClick={() => setAlert(false)} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 18, flexShrink: 0 }}>✕</button>
        </div>
      )}

      {/* Bin cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 32 }}>
        {BINS.map((b, i) => <BinCard key={i} b={b} />)}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, marginBottom: 32 }}>
        <ChartCard title="Daily Waste Collection (kg)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,135,.08)" />
              <XAxis dataKey="day" stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#0a1f14", border: "1px solid rgba(0,255,135,.2)", borderRadius: 8, color: "#e0ffe8" }} />
              <Legend />
              <Bar dataKey="wet" fill={C.teal} radius={[4, 4, 0, 0]} name="Wet Waste" />
              <Bar dataKey="dry" fill={C.cyan} radius={[4, 4, 0, 0]} name="Dry Waste" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Wet vs Dry Distribution">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0a1f14", border: "1px solid rgba(0,255,135,.2)", borderRadius: 8, color: "#e0ffe8" }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Waste Trend (kg)">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyTrend}>
              <defs>
                <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.emerald} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.emerald} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,135,.08)" />
              <XAxis dataKey="week" stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#0a1f14", border: "1px solid rgba(0,255,135,.2)", borderRadius: 8, color: "#e0ffe8" }} />
              <Area type="monotone" dataKey="total" stroke={C.emerald} fill="url(#totalGrad)" strokeWidth={2} name="Total Waste" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Bin status table */}
      <div style={{ ...glassCard, padding: 24, marginBottom: 32 }}>
        <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 20, fontSize: 16, letterSpacing: .5 }}>📋 Bin Status Overview</h3>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Bin ID</th><th>Location</th><th>Wet Level</th><th>Dry Level</th>
                <th>Status</th><th>Sensor</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {BINS.map((b, i) => {
                const st = statusBadge(b.status);
                return (
                  <tr key={i}>
                    <td style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 13, color: C.emerald }}>{b.id}</td>
                    <td style={{ color: "#a0d4b0" }}>{b.loc}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: "rgba(0,0,0,.3)", borderRadius: 3, maxWidth: 80 }}>
                          <div style={{ width: `${b.wet}%`, height: "100%", background: fillColor(b.wet), borderRadius: 3, transition: "width 1s" }} />
                        </div>
                        <span style={{ fontSize: 12, color: fillColor(b.wet), fontWeight: 700 }}>{b.wet}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: "rgba(0,0,0,.3)", borderRadius: 3, maxWidth: 80 }}>
                          <div style={{ width: `${b.dry}%`, height: "100%", background: fillColor(b.dry), borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, color: fillColor(b.dry), fontWeight: 700 }}>{b.dry}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ background: st.bg, color: st.color, borderRadius: 100, padding: "4px 10px", fontSize: 11, fontWeight: 700 }}>
                        {st.label}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        color: b.sensor === "online" ? C.emerald : C.danger,
                        fontSize: 11, fontWeight: 700,
                        display: "flex", alignItems: "center", gap: 4
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", animation: b.sensor === "online" ? "pulse 2s infinite" : "none", display: "inline-block" }} />
                        {b.sensor}
                      </span>
                    </td>
                    <td>
                      <button style={{
                        background: "rgba(0,255,135,.1)", border: "1px solid rgba(0,255,135,.2)",
                        color: C.emerald, borderRadius: 6, padding: "4px 12px", cursor: "pointer",
                        fontSize: 12, fontFamily: "inherit", fontWeight: 600,
                      }}>View</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collection Schedule */}
      <div style={{ ...glassCard, padding: 24 }}>
        <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 20, fontSize: 16, letterSpacing: .5 }}>🗓️ Collection Schedule</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
          {[
            { time: "06:00 AM", route: "Zone A", status: "Done", color: C.teal },
            { time: "09:30 AM", route: "Zone B", status: "In Progress", color: C.warn },
            { time: "12:00 PM", route: "Zone C", status: "Pending", color: "#5a8a6a" },
            { time: "03:30 PM", route: "Zone D", status: "Pending", color: "#5a8a6a" },
            { time: "06:00 PM", route: "Zone E", status: "Pending", color: "#5a8a6a" },
          ].map((s, i) => (
            <div key={i} style={{ ...glassCard, padding: "14px 16px", borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 13, color: C.emerald, marginBottom: 4 }}>{s.time}</div>
              <div style={{ fontSize: 13, color: "#a0d4b0", marginBottom: 6 }}>{s.route}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: s.color }}>{s.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BinCard({ b }) {
  const st = statusBadge(b.status);
  const maxLevel = Math.max(b.wet, b.dry);
  return (
    <div className="card-hover" style={{
      ...glassCard, padding: 20,
      borderTop: `3px solid ${fillColor(maxLevel)}60`,
      animation: "slideIn .5s ease both",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 16, fontWeight: 900, color: C.emerald }}>{b.id}</div>
          <div style={{ fontSize: 12, color: "#5a8a6a", marginTop: 2 }}>{b.loc}</div>
        </div>
        <span style={{ background: st.bg, color: st.color, borderRadius: 100, padding: "3px 8px", fontSize: 10, fontWeight: 700 }}>
          {st.label}
        </span>
      </div>

      {[{ label: "Wet", val: b.wet, color: C.teal }, { label: "Dry", val: b.dry, color: C.cyan }].map(row => (
        <div key={row.label} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: "#4a7a5a" }}>💧 {row.label}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: fillColor(row.val) }}>{row.val}%</span>
          </div>
          <div style={{ height: 5, background: "rgba(0,0,0,.3)", borderRadius: 3 }}>
            <div style={{
              height: "100%", width: `${row.val}%`, background: `linear-gradient(90deg,${row.color},${fillColor(row.val)})`,
              borderRadius: 3, transition: "width 1s",
            }} />
          </div>
        </div>
      ))}

      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: b.sensor === "online" ? C.emerald : C.danger, animation: "pulse 2s infinite", display: "inline-block" }} />
        <span style={{ fontSize: 10, color: b.sensor === "online" ? C.emerald : C.danger, fontWeight: 600 }}>Sensor {b.sensor}</span>
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div style={{ ...glassCard, padding: 24 }}>
      <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 16, fontSize: 14, letterSpacing: .5 }}>{title}</h3>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  REPORTS PAGE
// ══════════════════════════════════════════════════════════════════════════
function ReportsPage() {
  const monthly = [
    { month: "Jan", wet: 380, dry: 290 }, { month: "Feb", wet: 420, dry: 310 },
    { month: "Mar", wet: 460, dry: 340 }, { month: "Apr", wet: 390, dry: 300 },
    { month: "May", wet: 510, dry: 370 }, { month: "Jun", wet: 480, dry: 350 },
  ];

  return (
    <div style={{ padding: "80px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <SectionHeader title="Reports & Analytics" sub="Data-driven insights for smarter campus waste management" />

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginTop: 48, marginBottom: 40 }}>
        {[
          { label: "This Week", val: "462 kg", sub: "Total waste", color: C.emerald, icon: "📦" },
          { label: "Recycled", val: "68%", sub: "Diversion rate", color: C.teal, icon: "♻️" },
          { label: "CO₂ Saved", val: "124 kg", sub: "This month", color: C.cyan, icon: "🌿" },
          { label: "Collections", val: "28", sub: "This month", color: "#a8e6cf", icon: "🚛" },
          { label: "Active Bins", val: "5/6", sub: "Online now", color: C.emerald, icon: "📡" },
        ].map((k, i) => (
          <div key={i} className="card-hover" style={{ ...glassCard, padding: 20, borderLeft: `3px solid ${k.color}50`, animation: `slideIn .5s ease both`, animationDelay: `${i * .08}s` }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{k.icon}</div>
            <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 22, fontWeight: 900, color: k.color }}>{k.val}</div>
            <div style={{ fontSize: 13, color: "#a0d4b0", marginTop: 2 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: "#4a7a5a" }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 24, marginBottom: 40 }}>
        <ChartCard title="Monthly Waste Comparison (kg)">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,135,.08)" />
              <XAxis dataKey="month" stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#0a1f14", border: "1px solid rgba(0,255,135,.2)", borderRadius: 8, color: "#e0ffe8" }} />
              <Legend />
              <Bar dataKey="wet" fill={C.teal} name="Wet" radius={[4, 4, 0, 0]} />
              <Bar dataKey="dry" fill={C.cyan} name="Dry" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Waste Generation Trend">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="wetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.teal} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={C.teal} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="dryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.cyan} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={C.cyan} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,135,.08)" />
              <XAxis dataKey="day" stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#4a7a5a" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#0a1f14", border: "1px solid rgba(0,255,135,.2)", borderRadius: 8, color: "#e0ffe8" }} />
              <Legend />
              <Area type="monotone" dataKey="wet" stroke={C.teal} fill="url(#wetGrad)" strokeWidth={2} name="Wet Waste" />
              <Area type="monotone" dataKey="dry" stroke={C.cyan} fill="url(#dryGrad)" strokeWidth={2} name="Dry Waste" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Most active bins */}
      <div style={{ ...glassCard, padding: 24 }}>
        <h3 style={{ color: C.emerald, fontWeight: 700, marginBottom: 20, fontSize: 16 }}>🏆 Most Active Bins This Week</h3>
        {BINS.sort((a, b) => (b.wet + b.dry) - (a.wet + a.dry)).map((b, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: i === 0 ? "rgba(255,215,0,.1)" : "rgba(0,255,135,.08)",
              border: `1px solid ${i === 0 ? "#ffd700" : "rgba(0,255,135,.15)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Orbitron',sans-serif", fontSize: 12, fontWeight: 900,
              color: i === 0 ? "#ffd700" : C.emerald,
            }}>#{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 14, color: "#a0d4b0", fontWeight: 600 }}>{b.loc} ({b.id})</span>
                <span style={{ fontSize: 13, color: C.emerald, fontWeight: 700 }}>{b.wet + b.dry}% fill</span>
              </div>
              <div style={{ height: 6, background: "rgba(0,0,0,.3)", borderRadius: 3 }}>
                <div style={{
                  height: "100%", width: `${Math.min((b.wet + b.dry) / 2, 100)}%`,
                  background: `linear-gradient(90deg,${C.teal},${C.emerald})`,
                  borderRadius: 3,
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  CONTACT PAGE
// ══════════════════════════════════════════════════════════════════════════
function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const team = [
    { name: "Arjun Kumar", role: "IoT Engineer", icon: "👨‍💻" },
    { name: "Priya Sharma", role: "Backend Developer", icon: "👩‍💻" },
    { name: "Ravi Mehta", role: "Frontend Developer", icon: "🧑‍🎨" },
    { name: "Dr. S. Nair", role: "Project Guide", icon: "👨‍🏫" },
  ];

  const faqs = [
    { q: "How often does sensor data update?", a: "Every 60 seconds via MQTT over ESP8266 WiFi module." },
    { q: "What happens when a bin overflows?", a: "An instant push notification and dashboard alert are triggered for the campus maintenance team." },
    { q: "Can the system work offline?", a: "Sensor data is buffered locally on the Arduino for up to 24 hours and syncs when WiFi is restored." },
    { q: "How accurate is waste classification?", a: "The moisture + IR sensor combination achieves 94% accuracy in wet/dry classification." },
  ];

  return (
    <div style={{ padding: "80px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <SectionHeader title="Contact & Team" sub="Get in touch with the SmartWaste team" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 32, marginTop: 56 }}>
        {/* Contact Form */}
        <div style={{ ...glassCard, padding: 32 }}>
          <h3 style={{ color: C.emerald, fontWeight: 700, fontSize: 18, marginBottom: 24 }}>📩 Send a Message</h3>
          {sent ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
              <div style={{ color: C.emerald, fontWeight: 700, fontSize: 18 }}>Message Sent!</div>
              <div style={{ color: "#5a8a6a", marginTop: 8 }}>We'll get back to you within 24 hours.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { field: "name", label: "Your Name", type: "text", placeholder: "John Doe" },
                { field: "email", label: "Email Address", type: "email", placeholder: "john@campus.edu" },
                { field: "subject", label: "Subject", type: "text", placeholder: "IoT Integration Query" },
              ].map(f => (
                <div key={f.field}>
                  <label>{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} value={form[f.field]}
                    onChange={e => setForm({ ...form, [f.field]: e.target.value })} />
                </div>
              ))}
              <div>
                <label>Message</label>
                <textarea rows={4} placeholder="Your message..." value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  style={{ resize: "vertical" }} />
              </div>
              <button className="btn-primary" onClick={() => setSent(true)}
                style={{ width: "100%", justifyContent: "center" }}>
                Send Message 🚀
              </button>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Team */}
          <div style={{ ...glassCard, padding: 28 }}>
            <h3 style={{ color: C.emerald, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>👥 Our Team</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {team.map((m, i) => (
                <div key={i} style={{
                  background: "rgba(0,255,135,.04)", border: "1px solid rgba(0,255,135,.1)",
                  borderRadius: 12, padding: "16px 14px", textAlign: "center",
                }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{m.icon}</div>
                  <div style={{ fontWeight: 700, color: "#a0d4b0", fontSize: 13 }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: "#4a7a5a", marginTop: 2 }}>{m.role}</div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div style={{ ...glassCard, padding: 28 }}>
            <h3 style={{ color: C.emerald, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>❓ FAQ</h3>
            {faqs.map((faq, i) => (
              <div key={i} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: i < faqs.length - 1 ? "1px solid rgba(0,255,135,.08)" : "none" }}>
                <div style={{ fontWeight: 700, color: "#a0d4b0", fontSize: 13, marginBottom: 6 }}>{faq.q}</div>
                <div style={{ color: "#5a8a6a", fontSize: 13, lineHeight: 1.6 }}>{faq.a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  FOOTER
// ══════════════════════════════════════════════════════════════════════════
function Footer({ nav }) {
  return (
    <footer style={{
      marginTop: 80,
      background: "rgba(0,10,5,.8)",
      borderTop: "1px solid rgba(0,255,135,.08)",
      padding: "48px 24px 24px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 32, marginBottom: 40 }}>
          <div>
            <div style={{ fontFamily: "'Orbitron',sans-serif", fontWeight: 900, fontSize: 18, color: C.emerald, marginBottom: 12 }}>♻️ SmartWaste</div>
            <p style={{ fontSize: 13, color: "#4a7a5a", lineHeight: 1.7 }}>
              IoT-powered campus waste management. Building a cleaner, greener tomorrow.
            </p>
          </div>
          {[
            { title: "Navigation", links: ["home", "about", "features", "dashboard", "reports", "contact"] },
            { title: "Technology", links: ["Arduino", "ESP8266", "Node.js", "React.js", "MySQL", "MQTT"] },
            { title: "Contact", links: ["campus@smartwaste.io", "+91 98765 43210", "Smart Campus, India"] },
          ].map((col, i) => (
            <div key={i}>
              <div style={{ fontWeight: 700, color: C.teal, marginBottom: 14, fontSize: 13, letterSpacing: 1, textTransform: "uppercase" }}>{col.title}</div>
              {col.links.map((l, j) => (
                <div key={j} onClick={() => i === 0 && nav(l)}
                  style={{ fontSize: 13, color: "#4a7a5a", marginBottom: 8, cursor: i === 0 ? "pointer" : "default" }}
                  onMouseOver={e => i === 0 && (e.target.style.color = C.emerald)}
                  onMouseOut={e => i === 0 && (e.target.style.color = "#4a7a5a")}
                >{l}</div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid rgba(0,255,135,.06)", paddingTop: 20, textAlign: "center", fontSize: 12, color: "#2a5a3a" }}>
          © 2025 SmartWaste IoT Platform · Smart Campus Initiative · Built with React & ♥
        </div>
      </div>
    </footer>
  );
}
