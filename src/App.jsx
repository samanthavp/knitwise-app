import { useState, useEffect, useRef, useCallback } from "react";

// --- Data ---
const SAMPLE_PATTERNS = [
  {
    id: 1,
    name: "Cozy Cable Pullover",
    designer: "Wool & Pine Designs",
    image: "🧶",
    rating: 4,
    status: "in-progress",
    currentRow: 47,
    totalRows: 186,
    section: "Body - Cable Panel",
    yarn: { name: "Malabrigo Rios", weight: "Worsted", colorway: "Sunset", yardage: 820, recommended: 900 },
    gauge: { stitches: 18, rows: 24, needle: "US 8 / 5mm" },
    notes: [
      { row: 12, text: "Added 2 extra stitches for wider cable", type: "modification" },
      { row: 30, text: "Switched to larger needle for looser fabric", type: "modification" },
      { row: 45, text: "Beautiful drape starting to show!", type: "note" },
    ],
    photos: [],
    knits: [
      { id: 1, date: "2025-11-15", status: "completed", rating: 4, size: "M" },
      { id: 2, date: "2026-02-20", status: "in-progress", rating: null, size: "L" },
    ],
    sections: [
      {
        name: "Ribbing",
        startRow: 1,
        endRow: 16,
        instructions: "K2, P2 ribbing",
        repeat: { label: "K2 P2 Rib", rowsPerRepeat: 2, totalRepeats: 8 },
      },
      {
        name: "Body - Stockinette",
        startRow: 17,
        endRow: 32,
        instructions: "Knit RS, Purl WS",
        repeat: { label: "Stockinette", rowsPerRepeat: 2, totalRepeats: 8 },
      },
      {
        name: "Body - Cable Panel",
        startRow: 33,
        endRow: 98,
        instructions: "Cable cross every 8 rows",
        repeat: { label: "Cable Cross Pattern", rowsPerRepeat: 8, totalRepeats: 8, highlight: [1, 5], highlightLabel: ["Cable cross row", "Purl accent row"] },
      },
      {
        name: "Armhole Shaping",
        startRow: 99,
        endRow: 124,
        instructions: "Dec 1 st each side every RS row",
        repeat: { label: "Decrease Round", rowsPerRepeat: 2, totalRepeats: 13 },
      },
      {
        name: "Shoulder & Neck",
        startRow: 125,
        endRow: 156,
        instructions: "Short row shaping",
        repeat: { label: "Short Row Set", rowsPerRepeat: 4, totalRepeats: 8 },
      },
      {
        name: "Sleeves",
        startRow: 157,
        endRow: 186,
        instructions: "Inc 1 st every 6th row",
        repeat: { label: "Increase Set", rowsPerRepeat: 6, totalRepeats: 5 },
      },
    ],
  },
  {
    id: 2,
    name: "Featherlight Shawl",
    designer: "Andrea Mowry",
    image: "🪡",
    rating: 5,
    status: "completed",
    currentRow: 220,
    totalRows: 220,
    yarn: { name: "Hedgehog Fibres Skinny Singles", weight: "Fingering", colorway: "Artifact", yardage: 400, recommended: 380 },
    gauge: { stitches: 28, rows: 36, needle: "US 4 / 3.5mm" },
    notes: [{ row: 100, text: "Used German short rows instead of W&T", type: "modification" }],
    photos: [],
    knits: [{ id: 1, date: "2025-08-10", status: "completed", rating: 5, size: "One Size" }],
    sections: [
      { name: "Setup", startRow: 1, endRow: 20, instructions: "Cast on and establish pattern", repeat: { label: "Setup Rows", rowsPerRepeat: 4, totalRepeats: 5 } },
      { name: "Body Increases", startRow: 21, endRow: 180, instructions: "Inc 1 st each end every RS row", repeat: { label: "Increase Pair", rowsPerRepeat: 2, totalRepeats: 80, highlight: [1], highlightLabel: ["Increase row"] } },
      { name: "Border", startRow: 181, endRow: 210, instructions: "Garter stitch border", repeat: { label: "Garter Ridge", rowsPerRepeat: 2, totalRepeats: 15 } },
      { name: "Bind Off", startRow: 211, endRow: 220, instructions: "Stretchy bind off" },
    ],
  },
  {
    id: 3,
    name: "Waffleknit Beanie",
    designer: "TinCan Knits",
    image: "🎀",
    rating: 3,
    status: "queued",
    currentRow: 0,
    totalRows: 68,
    yarn: { name: "Cascade 220", weight: "Worsted", colorway: "TBD", yardage: 0, recommended: 150 },
    gauge: { stitches: 20, rows: 26, needle: "US 7 / 4.5mm" },
    notes: [],
    photos: [],
    knits: [],
    sections: [
      { name: "Brim", startRow: 1, endRow: 16, instructions: "K1 P1 twisted rib", repeat: { label: "Twisted Rib", rowsPerRepeat: 2, totalRepeats: 8 } },
      { name: "Waffle Body", startRow: 17, endRow: 52, instructions: "Waffle stitch pattern", repeat: { label: "Waffle Repeat", rowsPerRepeat: 4, totalRepeats: 9, highlight: [1, 3], highlightLabel: ["Knit row", "Slip stitch row"] } },
      { name: "Crown Decreases", startRow: 53, endRow: 68, instructions: "K2tog every other round, decreasing intervals", repeat: { label: "Decrease Round", rowsPerRepeat: 2, totalRepeats: 8 } },
    ],
  },
];

const COLOR_PALETTES = [
  { name: "Autumn Hearth", colors: ["#8B4513", "#D2691E", "#F4A460", "#FAEBD7", "#556B2F"] },
  { name: "Nordic Frost", colors: ["#2F4F4F", "#708090", "#B0C4DE", "#F0F8FF", "#E8E8E8"] },
  { name: "Meadow Walk", colors: ["#6B8E23", "#9ACD32", "#F5F5DC", "#DEB887", "#8FBC8F"] },
  { name: "Sunset Blush", colors: ["#CD5C5C", "#F08080", "#FFE4E1", "#FFF0F5", "#DDA0DD"] },
  { name: "Ocean Depths", colors: ["#191970", "#4169E1", "#87CEEB", "#E0FFFF", "#20B2AA"] },
  { name: "Berry Picking", colors: ["#8B008B", "#C71585", "#DB7093", "#FFB6C1", "#FFF0F5"] },
  { name: "Earth & Clay", colors: ["#A0522D", "#CD853F", "#DEB887", "#F5DEB3", "#3E2723"] },
  { name: "Mossy Stone", colors: ["#4A5D23", "#6B7B3A", "#8C8C6D", "#B8B894", "#D4CDBA"] },
];

// --- Helper: compute repeat position ---
function getRepeatInfo(pattern, currentSection) {
  if (!currentSection || !currentSection.repeat) return null;
  const rep = currentSection.repeat;
  const rowInSection = pattern.currentRow - currentSection.startRow; // 0-indexed
  const currentRepeatIndex = Math.floor(rowInSection / rep.rowsPerRepeat); // 0-indexed
  const rowWithinRepeat = (rowInSection % rep.rowsPerRepeat) + 1; // 1-indexed
  const isHighlightRow = rep.highlight ? rep.highlight.includes(rowWithinRepeat) : false;
  const highlightLabel = isHighlightRow && rep.highlightLabel ? rep.highlightLabel[rep.highlight.indexOf(rowWithinRepeat)] : null;
  return {
    label: rep.label,
    currentRepeat: currentRepeatIndex + 1,
    totalRepeats: rep.totalRepeats,
    rowWithinRepeat,
    rowsPerRepeat: rep.rowsPerRepeat,
    isHighlightRow,
    highlightLabel,
  };
}

// --- Shared Components ---

const StarRating = ({ rating, onRate, size = 18 }) => (
  <div style={{ display: "flex", gap: 2 }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span key={star} onClick={() => onRate?.(star)} style={{ cursor: onRate ? "pointer" : "default", fontSize: size, color: star <= rating ? "#D4A574" : "#D5CBBF", transition: "color 0.2s, transform 0.15s" }}
        onMouseEnter={(e) => onRate && (e.target.style.transform = "scale(1.2)")}
        onMouseLeave={(e) => onRate && (e.target.style.transform = "scale(1)")}>★</span>
    ))}
  </div>
);

const ProgressRing = ({ progress, size = 52, stroke = 4 }) => {
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E8E0D6" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#6B7B3A" strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.6s ease" }} />
    </svg>
  );
};

const Badge = ({ children, color = "#6B7B3A" }) => (
  <span style={{ background: color + "18", color: color, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontFamily: "'Outfit', sans-serif", fontWeight: 600, letterSpacing: "0.03em", textTransform: "uppercase" }}>{children}</span>
);

const BottomNav = ({ active, onNav }) => {
  const items = [
    { id: "projects", icon: "📂", label: "Projects" },
    { id: "counter", icon: "🧮", label: "Counter" },
    { id: "tools", icon: "🧰", label: "Tools" },
    { id: "library", icon: "📚", label: "Library" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];
  return (
    <nav style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 420, background: "rgba(250,247,242,0.92)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: "1px solid #E8E0D6", display: "flex", justifyContent: "space-around", padding: "6px 0 env(safe-area-inset-bottom, 12px)", zIndex: 100 }}>
      {items.map((item) => (
        <button key={item.id} onClick={() => onNav(item.id)} style={{ background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "6px 12px", cursor: "pointer", opacity: active === item.id ? 1 : 0.45, transform: active === item.id ? "scale(1.08)" : "scale(1)", transition: "all 0.2s" }}>
          <span style={{ fontSize: 20 }}>{item.icon}</span>
          <span style={{ fontSize: 10, fontFamily: "'Outfit', sans-serif", fontWeight: 600, color: "#3E2723", letterSpacing: "0.04em" }}>{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

// ============================================================
// REPEAT TRACKER COMPONENT
// ============================================================
const RepeatTracker = ({ repeatInfo }) => {
  if (!repeatInfo) return null;
  const { label, currentRepeat, totalRepeats, rowWithinRepeat, rowsPerRepeat, isHighlightRow, highlightLabel } = repeatInfo;
  const isLargeRepeat = totalRepeats > 16;

  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #EDE8E1", marginBottom: 14, overflow: "hidden", animation: "fadeSlideIn 0.3s ease" }}>
      <div style={{ background: "#F5F0E8", padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 15 }}>🔁</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 700, color: "#3E2723", letterSpacing: "0.02em" }}>{label}</span>
        </div>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", fontWeight: 600 }}>
          {rowsPerRepeat} rows × {totalRepeats} times
        </span>
      </div>
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
          <div style={{ textAlign: "center", minWidth: 80 }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#8B7E74", margin: "0 0 2px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Repeat</p>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 2 }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontSize: 36, color: "#3E2723", fontWeight: 700, lineHeight: 1 }}>{currentRepeat}</span>
              <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#B0A89E" }}>/{totalRepeats}</span>
            </div>
          </div>
          <div style={{ width: 1, height: 48, background: "#EDE8E1" }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#8B7E74", margin: "0 0 6px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Row in repeat</p>
            <div style={{ display: "flex", gap: 4 }}>
              {Array.from({ length: rowsPerRepeat }, (_, i) => {
                const rowNum = i + 1;
                const isCurrent = rowNum === rowWithinRepeat;
                const isDone = rowNum < rowWithinRepeat;
                const isSpecial = isHighlightRow && rowNum === rowWithinRepeat;
                return (
                  <div key={i} style={{ flex: 1, maxWidth: 40 }}>
                    <div style={{
                      height: 28, borderRadius: 6,
                      background: isCurrent ? (isSpecial ? "linear-gradient(135deg, #C17817, #D4A574)" : "linear-gradient(135deg, #6B7B3A, #8FA94E)") : isDone ? "#D8E2C0" : "#F0ECE5",
                      display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s",
                      boxShadow: isCurrent ? "0 2px 8px rgba(107,123,58,0.3)" : "none",
                      transform: isCurrent ? "scale(1.08)" : "scale(1)",
                    }}>
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: isCurrent ? "#fff" : isDone ? "#6B7B3A" : "#C4BAB0" }}>{rowNum}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {isHighlightRow && highlightLabel && (
          <div style={{ background: "linear-gradient(90deg, #FFF3E0, #FFF8E7)", borderRadius: 10, padding: "8px 12px", marginBottom: 12, border: "1px solid #F0E4C4", display: "flex", alignItems: "center", gap: 8, animation: "fadeSlideIn 0.3s ease" }}>
            <span style={{ fontSize: 16 }}>⚡</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#C17817", fontWeight: 600 }}>{highlightLabel}</span>
          </div>
        )}

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#B0A89E", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>Repeat progress</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#6B7B3A", fontWeight: 700 }}>{Math.round((currentRepeat / totalRepeats) * 100)}%</span>
          </div>
          {isLargeRepeat ? (
            <div>
              <div style={{ background: "#F0ECE5", borderRadius: 6, height: 10, overflow: "hidden", position: "relative" }}>
                <div style={{ width: `${(currentRepeat / totalRepeats) * 100}%`, height: "100%", background: "repeating-linear-gradient(90deg, #6B7B3A 0px, #6B7B3A 6px, #8FA94E 6px, #8FA94E 8px)", borderRadius: 6, transition: "width 0.4s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#B0A89E" }}>1</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#B0A89E" }}>{Math.round(totalRepeats / 2)}</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#B0A89E" }}>{totalRepeats}</span>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {Array.from({ length: totalRepeats }, (_, i) => {
                const repNum = i + 1;
                const isDone = repNum < currentRepeat;
                const isCurrent = repNum === currentRepeat;
                return (
                  <div key={i} style={{
                    width: totalRepeats <= 8 ? 28 : 20, height: totalRepeats <= 8 ? 28 : 20,
                    borderRadius: totalRepeats <= 8 ? 8 : 5,
                    background: isCurrent ? "linear-gradient(135deg, #6B7B3A, #8FA94E)" : isDone ? "#D8E2C0" : "#F0ECE5",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.25s ease",
                    boxShadow: isCurrent ? "0 2px 8px rgba(107,123,58,0.35)" : "none",
                    transform: isCurrent ? "scale(1.12)" : "scale(1)",
                  }}>
                    {isDone ? (<span style={{ fontSize: totalRepeats <= 8 ? 12 : 9, color: "#6B7B3A" }}>✓</span>) : (
                      <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: totalRepeats <= 8 ? 11 : 8, fontWeight: 700, color: isCurrent ? "#fff" : "#C4BAB0" }}>{repNum}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// ============================================================
// PROJECTS SCREEN
// ============================================================
const ProjectsScreen = ({ patterns, onSelect }) => {
  const [filter, setFilter] = useState("all");
  const filtered = patterns.filter((p) => filter === "all" || p.status === filter);
  return (
    <div style={{ padding: "0 20px 100px" }}>
      <header style={{ padding: "16px 0 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#3E2723", margin: 0, fontWeight: 700 }}>My Projects</h1>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#8B7E74", margin: "4px 0 0" }}>{patterns.length} patterns · {patterns.filter((p) => p.status === "in-progress").length} in progress</p>
        </div>
        <button style={{ width: 42, height: 42, borderRadius: "50%", background: "#6B7B3A", border: "none", color: "#fff", fontSize: 22, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(107,123,58,0.35)" }}>+</button>
      </header>
      <div style={{ border: "2px dashed #D5CBBF", borderRadius: 16, padding: "18px", textAlign: "center", marginBottom: 18, background: "#FAF7F2", cursor: "pointer" }}>
        <span style={{ fontSize: 26, display: "block", marginBottom: 4 }}>📄</span>
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#8B7E74", fontWeight: 500 }}>Upload a pattern PDF to start a new project</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 18, overflowX: "auto", paddingBottom: 4 }}>
        {["all", "in-progress", "completed", "queued"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "7px 16px", borderRadius: 20, border: "none", background: filter === f ? "#3E2723" : "#EDE8E1", color: filter === f ? "#FAF7F2" : "#6B5E54", fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", letterSpacing: "0.03em", textTransform: "capitalize", transition: "all 0.2s" }}>
            {f === "all" ? "All" : f.replace("-", " ")}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.map((p, i) => {
          const progress = Math.round((p.currentRow / p.totalRows) * 100);
          const curSec = p.sections.find((s) => p.currentRow >= s.startRow && p.currentRow <= s.endRow);
          const repInfo = curSec ? getRepeatInfo(p, curSec) : null;
          return (
            <div key={p.id} onClick={() => onSelect(p)} style={{ background: "#fff", borderRadius: 18, padding: 18, cursor: "pointer", border: "1px solid #EDE8E1", boxShadow: "0 2px 12px rgba(62,39,35,0.04)", transition: "transform 0.15s, box-shadow 0.2s", animation: `fadeSlideIn 0.4s ease ${i * 0.08}s both` }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(62,39,35,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(62,39,35,0.04)"; }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 22 }}>{p.image}</span>
                    <Badge color={p.status === "completed" ? "#6B7B3A" : p.status === "in-progress" ? "#C17817" : "#708090"}>{p.status.replace("-", " ")}</Badge>
                  </div>
                  <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, color: "#3E2723", margin: "0 0 3px", fontWeight: 600 }}>{p.name}</h3>
                  <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#8B7E74", margin: 0 }}>{p.designer}</p>
                  {curSec && (
                    <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#A0522D", margin: "6px 0 0", fontWeight: 500 }}>
                      📍 {curSec.name} · Row {p.currentRow}{repInfo ? ` · Rep ${repInfo.currentRepeat}/${repInfo.totalRepeats}` : ""}
                    </p>
                  )}
                  <div style={{ marginTop: 8 }}><StarRating rating={p.rating} size={14} /></div>
                </div>
                <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ProgressRing progress={progress} />
                  <span style={{ position: "absolute", fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#3E2723" }}>{progress}%</span>
                </div>
              </div>
              {p.status !== "queued" && (
                <div style={{ marginTop: 12, background: "#F8F5F0", borderRadius: 10, height: 5, overflow: "hidden" }}>
                  <div style={{ width: `${progress}%`, height: "100%", background: "linear-gradient(90deg, #6B7B3A, #8FA94E)", borderRadius: 10, transition: "width 0.6s ease" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};


// ============================================================
// COUNTER SCREEN
// ============================================================
const PdfViewer = ({ pattern, onClose }) => {
  const [page, setPage] = useState(1);
  const totalPages = 6;
  const pageContent = {
    1: { title: pattern.name, subtitle: `by ${pattern.designer}`, body: "A gorgeous pullover featuring classic cable panels, tailored shaping, and a relaxed fit. Suitable for intermediate knitters.", type: "cover" },
    2: { title: "Materials & Gauge", body: `Yarn: ${pattern.yarn.name} (${pattern.yarn.weight})\nColorway: ${pattern.yarn.colorway}\nYardage: ${pattern.yarn.recommended} yards\n\nNeedles: ${pattern.gauge.needle}\nGauge: ${pattern.gauge.stitches} sts × ${pattern.gauge.rows} rows = 4" in stockinette\n\nNotions: Cable needle, stitch markers, tapestry needle`, type: "content" },
    3: { title: "Sizes & Measurements", body: "S (M, L, XL)\nChest: 34 (38, 42, 46)\"\nLength: 24 (25, 26, 27)\"\nSleeve: 18 (18.5, 19, 19.5)\"\n\nSchematic and measurements on following page.", type: "content" },
    4: { title: "Ribbing & Body Setup", body: "Cast on 144 (160, 176, 192) sts.\nJoin for working in the round.\n\nRibbing (Rows 1–16):\nRnd 1: *K2, P2; rep from * around.\nRepeat Rnd 1 for 16 rounds.\n\nBody — Stockinette (Rows 17–32):\nKnit all rnds for 16 rounds.", type: "content" },
    5: { title: "Cable Panel & Shaping", body: "Body — Cable Panel (Rows 33–98):\nSet up cable panel over center 24 sts.\nRnds 1-4: Knit to marker, work cable chart.\nRnd 5: Knit to marker, C8F, work chart.\nRepeat 8-row cable pattern 8 times total.\n\nArmhole Shaping (Rows 99–124):\nBO 4 sts at each underarm.\nDec 1 st each side every RS row 13 times.", type: "content" },
    6: { title: "Shoulder, Neck & Sleeves", body: "Shoulder & Neck (Rows 125–156):\nWork short rows for shoulder shaping.\n4-row short row sets, 8 times.\n\nSleeves (Rows 157–186):\nPick up sts around armhole.\nInc 1 st every 6th row, 5 times.\nWork even to desired length.\nRibbing: *K2, P2* for 2\".\nBind off loosely in pattern.", type: "content" },
  };
  const pg = pageContent[page];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", flexDirection: "column", background: "#FAF7F2", maxWidth: 420, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #EDE8E1", background: "#fff", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", padding: 2, color: "#3E2723" }}>←</button>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#3E2723", margin: 0, fontWeight: 600 }}>Pattern PDF</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#8B7E74", margin: 0 }}>Page {page} of {totalPages}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} style={{ padding: "6px 14px", borderRadius: 8, border: "none", background: "#6B7B3A", color: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Back to Counter</button>
        </div>
      </div>

      {/* PDF page area */}
      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        <div style={{
          background: "#fff",
          borderRadius: 4,
          boxShadow: "0 2px 20px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.1)",
          padding: pg.type === "cover" ? "60px 32px" : "36px 32px",
          minHeight: 480,
          position: "relative",
        }}>
          {/* Page margin lines */}
          <div style={{ position: "absolute", top: 24, right: 24, fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#D5CBBF" }}>p. {page}</div>

          {pg.type === "cover" ? (
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 380 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #D4A574, #A0522D)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, marginBottom: 24 }}>🧶</div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 26, color: "#3E2723", margin: "0 0 8px", fontWeight: 700 }}>{pg.title}</h2>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#8B7E74", margin: "0 0 20px" }}>{pg.subtitle}</p>
              <div style={{ width: 40, height: 2, background: "#D4A574", margin: "0 auto 20px" }} />
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#6B5E54", lineHeight: 1.6, maxWidth: 280 }}>{pg.body}</p>
            </div>
          ) : (
            <div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, color: "#3E2723", margin: "0 0 16px", fontWeight: 600, borderBottom: "2px solid #EDE8E1", paddingBottom: 10 }}>{pg.title}</h3>
              <pre style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#3E2723", lineHeight: 1.8, whiteSpace: "pre-wrap", margin: 0, letterSpacing: "0.01em" }}>{pg.body}</pre>
            </div>
          )}
        </div>
      </div>

      {/* Page nav */}
      <div style={{ padding: "10px 16px 20px", display: "flex", justifyContent: "center", alignItems: "center", gap: 12, background: "#fff", borderTop: "1px solid #EDE8E1", flexShrink: 0 }}>
        <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}
          style={{ width: 40, height: 40, borderRadius: 10, border: "1px solid #EDE8E1", background: page === 1 ? "#F8F5F0" : "#fff", color: page === 1 ? "#D5CBBF" : "#3E2723", fontSize: 16, cursor: page === 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
        <div style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              style={{ width: 28, height: 28, borderRadius: 6, border: "none", background: page === i + 1 ? "#3E2723" : "#EDE8E1", color: page === i + 1 ? "#FAF7F2" : "#8B7E74", fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>{i + 1}</button>
          ))}
        </div>
        <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}
          style={{ width: 40, height: 40, borderRadius: 10, border: "1px solid #EDE8E1", background: page === totalPages ? "#F8F5F0" : "#fff", color: page === totalPages ? "#D5CBBF" : "#3E2723", fontSize: 16, cursor: page === totalPages ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
      </div>
    </div>
  );
};

const SectionEditor = ({ section, onSave, onClose }) => {
  const [name, setName] = useState(section.name);
  const [rows, setRows] = useState(String(section.endRow - section.startRow + 1));
  const [rpr, setRpr] = useState(section.repeat ? String(section.repeat.rowsPerRepeat) : "");
  const [tr, setTr] = useState(section.repeat ? String(section.repeat.totalRepeats) : "");
  const [inst, setInst] = useState(section.instructions || "");
  const [repLabel, setRepLabel] = useState(section.repeat ? section.repeat.label : "");

  const labelSt = { display: "block", fontFamily: "'Outfit', sans-serif", fontSize: 10, fontWeight: 700, color: "#8B7E74", marginBottom: 4, letterSpacing: "0.06em", textTransform: "uppercase" };
  const inputSt = { width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #E8E0D6", fontFamily: "'Outfit', sans-serif", fontSize: 13, outline: "none", boxSizing: "border-box", background: "#FAF7F2" };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(62,39,35,0.3)", backdropFilter: "blur(4px)" }} />
      <div style={{ position: "relative", background: "#fff", borderRadius: "20px 20px 0 0", padding: "20px 20px 32px", width: "100%", maxWidth: 420, maxHeight: "80vh", overflow: "auto", animation: "fadeSlideIn 0.25s ease" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: "#E0D8CE", margin: "0 auto 16px" }} />
        <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, color: "#3E2723", margin: "0 0 16px" }}>Edit Section</h3>

        <div style={{ marginBottom: 12 }}>
          <label style={labelSt}>Section Name</label>
          <input value={name} onChange={e => setName(e.target.value)} style={inputSt} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={labelSt}>Instructions</label>
          <input value={inst} onChange={e => setInst(e.target.value)} style={inputSt} placeholder="e.g. K2, P2 ribbing" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <div><label style={labelSt}>Total Rows</label><input type="number" value={rows} onChange={e => setRows(e.target.value)} style={inputSt} /></div>
          <div><label style={labelSt}>Repeat Label</label><input value={repLabel} onChange={e => setRepLabel(e.target.value)} style={inputSt} placeholder="e.g. Cable repeat" /></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
          <div><label style={labelSt}>Rows per Repeat</label><input type="number" value={rpr} onChange={e => setRpr(e.target.value)} style={inputSt} placeholder="e.g. 8" /></div>
          <div><label style={labelSt}>Total Repeats</label><input type="number" value={tr} onChange={e => setTr(e.target.value)} style={inputSt} placeholder="e.g. 8" /></div>
        </div>

        {rpr && tr && (
          <div style={{ background: "#F0F4E8", borderRadius: 10, padding: 10, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14 }}>📐</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#5D6B35" }}>
              {rpr} rows × {tr} repeats = <strong>{parseInt(rpr || 0) * parseInt(tr || 0)} total rows</strong>
            </span>
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid #D5CBBF", background: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 13, cursor: "pointer", color: "#6B5E54", fontWeight: 600 }}>Cancel</button>
          <button onClick={() => onSave({ name, rows: parseInt(rows), rpr: parseInt(rpr), tr: parseInt(tr), inst, repLabel })} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "#6B7B3A", fontFamily: "'Outfit', sans-serif", fontSize: 13, cursor: "pointer", color: "#fff", fontWeight: 600 }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

const CounterScreen = ({ pattern, onUpdateRow, onUpdatePattern, onBack }) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState("note");
  const [showPdf, setShowPdf] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  if (!pattern) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <span style={{ fontSize: 48, display: "block", marginBottom: 16 }}>🧶</span>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, color: "#3E2723" }}>No Active Project</h2>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#8B7E74" }}>Select a project from your list to start counting rows.</p>
      </div>
    );
  }

  const progress = Math.round((pattern.currentRow / pattern.totalRows) * 100);
  const currentSection = pattern.sections.find((s) => pattern.currentRow >= s.startRow && pattern.currentRow <= s.endRow);
  const sectionRowCount = currentSection ? (currentSection.endRow - currentSection.startRow + 1) : 0;
  const rowInSection = currentSection ? (pattern.currentRow - currentSection.startRow + 1) : 0;
  const sectionProgress = currentSection ? Math.round((rowInSection / sectionRowCount) * 100) : 0;
  const repeatInfo = currentSection ? getRepeatInfo(pattern, currentSection) : null;
  const rowNotes = pattern.notes.filter((n) => n.row === pattern.currentRow);
  const upcomingNotes = pattern.notes.filter((n) => n.row > pattern.currentRow && n.row <= pattern.currentRow + 10);

  return (
    <div style={{ padding: "0 20px 120px" }}>
      <header style={{ padding: "16px 0 8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", padding: 4 }}>←</button>
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, color: "#3E2723", margin: 0 }}>{pattern.name}</h2>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#8B7E74", margin: 0 }}>{pattern.designer}</p>
          </div>
        </div>
        <button onClick={() => setShowPdf(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, border: "1px solid #EDE8E1", background: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, color: "#3E2723", cursor: "pointer", transition: "all 0.15s", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <span style={{ fontSize: 14 }}>📄</span> View PDF
        </button>
      </header>

      {/* PDF Viewer Overlay */}
      {showPdf && <PdfViewer pattern={pattern} onClose={() => setShowPdf(false)} />}

      {/* Section Editor Sheet */}
      {editingSection !== null && (
        <SectionEditor
          section={pattern.sections[editingSection]}
          onClose={() => setEditingSection(null)}
          onSave={(data) => {
            if (onUpdatePattern) {
              const newSections = [...pattern.sections];
              const sec = { ...newSections[editingSection] };
              sec.name = data.name;
              sec.instructions = data.inst;
              const oldRows = sec.endRow - sec.startRow + 1;
              const diff = data.rows - oldRows;
              sec.endRow = sec.startRow + data.rows - 1;
              if (data.rpr && data.tr) {
                sec.repeat = { ...sec.repeat, label: data.repLabel || sec.repeat?.label || "", rowsPerRepeat: data.rpr, totalRepeats: data.tr };
              }
              newSections[editingSection] = sec;
              // Shift subsequent sections
              for (let j = editingSection + 1; j < newSections.length; j++) {
                newSections[j] = { ...newSections[j], startRow: newSections[j].startRow + diff, endRow: newSections[j].endRow + diff };
              }
              const totalRows = newSections[newSections.length - 1].endRow;
              onUpdatePattern({ ...pattern, sections: newSections, totalRows });
            }
            setEditingSection(null);
          }}
        />
      )}

      {/* Section navigator */}
      <div style={{ background: "#fff", borderRadius: 16, padding: 16, border: "1px solid #EDE8E1", marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#A0522D", textTransform: "uppercase", letterSpacing: "0.06em" }}>📍 {currentSection?.name || "—"}</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74" }}>Row <strong style={{ color: "#3E2723" }}>{rowInSection}</strong> of {sectionRowCount} in section</span>
        </div>
        {currentSection?.instructions && (
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#6B7B3A", margin: "2px 0 10px", fontStyle: "italic" }}>"{currentSection.instructions}"</p>
        )}
        <div style={{ display: "flex", gap: 3, marginBottom: 6 }}>
          {pattern.sections.map((s, i) => {
            const isCurrent = currentSection?.name === s.name;
            const isDone = pattern.currentRow > s.endRow;
            return (<div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: isDone ? "#6B7B3A" : isCurrent ? `linear-gradient(90deg, #6B7B3A ${sectionProgress}%, #E8E0D6 ${sectionProgress}%)` : "#E8E0D6", transition: "all 0.3s" }} />);
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#B0A89E" }}>
          {pattern.sections.map((s, i) => (
            <span key={i} style={{ flex: 1, textAlign: "center", fontWeight: currentSection?.name === s.name ? 700 : 400, color: currentSection?.name === s.name ? "#3E2723" : "#B0A89E" }}>{s.name.split(" ")[0]}</span>
          ))}
        </div>
      </div>

      {/* REPEAT TRACKER */}
      <RepeatTracker repeatInfo={repeatInfo} />

      {/* Giant Row Counter — dual: section + overall */}
      <div style={{ background: "linear-gradient(135deg, #3E2723, #5D4037)", borderRadius: 24, padding: "28px 20px 24px", textAlign: "center", marginBottom: 14, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, background: "repeating-linear-gradient(45deg, transparent, transparent 10px, #fff 10px, #fff 11px)", pointerEvents: "none" }} />
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 4 }}>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#D4A574", margin: "0 0 2px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Section Row</p>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 56, color: "#FAF7F2", fontWeight: 700, lineHeight: 1 }}>{rowInSection}</span>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "rgba(250,247,242,0.45)", margin: "2px 0 0" }}>of {sectionRowCount}</p>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.12)", margin: "8px 0" }} />
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#D4A574", margin: "0 0 2px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Overall Row</p>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 56, color: "rgba(250,247,242,0.55)", fontWeight: 700, lineHeight: 1 }}>{pattern.currentRow}</span>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "rgba(250,247,242,0.3)", margin: "2px 0 0" }}>of {pattern.totalRows}</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 32, marginTop: 16, position: "relative", zIndex: 2 }}>
          <button onClick={() => pattern.currentRow > 0 && onUpdateRow(pattern.currentRow - 1)} style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "2px solid rgba(255,255,255,0.25)", color: "#FAF7F2", fontSize: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", position: "relative", zIndex: 3 }}
            onMouseDown={e => { e.currentTarget.style.transform = "scale(0.92)"; e.currentTarget.style.background = "rgba(255,255,255,0.2)"; }}
            onMouseUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}>−</button>
          <button onClick={() => pattern.currentRow < pattern.totalRows && onUpdateRow(pattern.currentRow + 1)} style={{ width: 72, height: 72, borderRadius: "50%", background: "#6B7B3A", border: "3px solid rgba(143,169,78,0.4)", color: "#fff", fontSize: 30, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(107,123,58,0.5)", transition: "all 0.15s", position: "relative", zIndex: 3 }}
            onMouseDown={e => { e.currentTarget.style.transform = "scale(0.92)"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(107,123,58,0.3)"; }}
            onMouseUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(107,123,58,0.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(107,123,58,0.5)"; }}>+</button>
        </div>
        <div style={{ marginTop: 14, display: "flex", justifyContent: "center", gap: 20 }}>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#FAF7F2", margin: 0, fontWeight: 700 }}>{progress}%</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "rgba(250,247,242,0.45)", margin: 0 }}>Overall</p>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.12)" }} />
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#FAF7F2", margin: 0, fontWeight: 700 }}>{sectionRowCount - rowInSection}</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "rgba(250,247,242,0.45)", margin: 0 }}>Left in section</p>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.12)" }} />
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#FAF7F2", margin: 0, fontWeight: 700 }}>{pattern.totalRows - pattern.currentRow}</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "rgba(250,247,242,0.45)", margin: 0 }}>Total left</p>
          </div>
        </div>
      </div>

      {/* Jump to section */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #EDE8E1", marginBottom: 14, overflow: "hidden" }}>
        <div style={{ padding: "10px 14px", background: "#F5F0E8", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13 }}>🗂</span>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#3E2723", letterSpacing: "0.04em", textTransform: "uppercase" }}>Jump to Section</span>
        </div>
        {pattern.sections.map((s, i) => {
          const isDone = pattern.currentRow > s.endRow;
          const isCurrent = currentSection?.name === s.name;
          const secRows = s.endRow - s.startRow + 1;
          return (
            <div key={i}
              style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: i < pattern.sections.length - 1 ? "1px solid #F0ECE5" : "none", background: isCurrent ? "#F8F5F0" : "transparent", transition: "background 0.15s" }}>
              <div onClick={() => onUpdateRow(s.startRow)} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: isDone ? "#6B7B3A" : isCurrent ? "#C17817" : "#E0D8CE" }} />
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: isCurrent ? "#3E2723" : "#6B5E54", fontWeight: isCurrent ? 700 : 400 }}>{s.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#B0A89E" }}>{secRows} rows</span>
                {s.repeat && <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "#8B7E74", background: "#F0ECE5", padding: "2px 6px", borderRadius: 4 }}>×{s.repeat.totalRepeats}</span>}
                <button onClick={(e) => { e.stopPropagation(); setEditingSection(i); }}
                  style={{ width: 26, height: 26, borderRadius: 6, border: "1px solid #EDE8E1", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 12, color: "#8B7E74", transition: "all 0.15s", flexShrink: 0 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#6B7B3A"; e.currentTarget.style.color = "#6B7B3A"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#EDE8E1"; e.currentTarget.style.color = "#8B7E74"; }}>✎</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current row notes */}
      {rowNotes.length > 0 && (
        <div style={{ background: "#FFF8E7", borderRadius: 14, padding: 14, marginBottom: 14, border: "1px solid #F0E4C4" }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#C17817", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>⚠️ Notes for this row</p>
          {rowNotes.map((n, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: i < rowNotes.length - 1 ? 6 : 0 }}>
              <Badge color={n.type === "modification" ? "#C17817" : "#6B7B3A"}>{n.type}</Badge>
              <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#3E2723" }}>{n.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Upcoming notes */}
      {upcomingNotes.length > 0 && (
        <div style={{ background: "#F0F4E8", borderRadius: 14, padding: 14, marginBottom: 14, border: "1px solid #D8E2C0" }}>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#6B7B3A", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>👀 Coming up</p>
          {upcomingNotes.map((n, i) => (
            <div key={i} style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "#5D6B35", marginBottom: 4 }}>
              <strong>Row {n.row}:</strong> {n.text}
            </div>
          ))}
        </div>
      )}

      {/* Add Note */}
      {!showNoteInput ? (
        <button onClick={() => setShowNoteInput(true)} style={{ width: "100%", padding: 14, borderRadius: 14, border: "2px dashed #D5CBBF", background: "transparent", fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#8B7E74", cursor: "pointer", fontWeight: 500 }}>
          ✏️ Add note or modification at Row {pattern.currentRow}
        </button>
      ) : (
        <div style={{ background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EDE8E1" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            {["note", "modification"].map((t) => (
              <button key={t} onClick={() => setNoteType(t)} style={{ padding: "6px 14px", borderRadius: 8, border: "none", background: noteType === t ? (t === "modification" ? "#C17817" : "#6B7B3A") : "#EDE8E1", color: noteType === t ? "#fff" : "#6B5E54", fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>
                {t === "modification" ? "✨ " : "📝 "}{t}
              </button>
            ))}
          </div>
          <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder={noteType === "modification" ? "Describe your modification..." : "Add a note for this row..."} style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #E8E0D6", fontFamily: "'Outfit', sans-serif", fontSize: 13, resize: "vertical", minHeight: 60, boxSizing: "border-box", outline: "none" }} />
          <div style={{ display: "flex", gap: 8, marginTop: 10, justifyContent: "flex-end" }}>
            <button onClick={() => { setShowNoteInput(false); setNoteText(""); }} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #D5CBBF", background: "transparent", fontFamily: "'Outfit', sans-serif", fontSize: 12, cursor: "pointer", color: "#6B5E54" }}>Cancel</button>
            <button onClick={() => { setShowNoteInput(false); setNoteText(""); }} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#6B7B3A", color: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Save Note</button>
          </div>
        </div>
      )}

      {/* Photos + Ravelry */}
      <div style={{ marginTop: 14, background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EDE8E1" }}>
        <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: "#3E2723", margin: "0 0 10px" }}>📸 Progress Photos</h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <div style={{ aspectRatio: "1", borderRadius: 12, border: "2px dashed #D5CBBF", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: "#FAF7F2", fontSize: 24 }}>+</div>
          {[1, 2].map((i) => (<div key={i} style={{ aspectRatio: "1", borderRadius: 12, background: `linear-gradient(${135 + i * 30}deg, #D4A574, #8B7E74)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🧶</div>))}
        </div>
      </div>
      <div style={{ marginTop: 14, background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #EDE8E1", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🔗</span>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#3E2723", margin: 0, fontWeight: 600 }}>Ravelry Sync</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: 0 }}>Notes synced 2 min ago</p>
          </div>
        </div>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#6B7B3A", boxShadow: "0 0 8px rgba(107,123,58,0.5)" }} />
      </div>
    </div>
  );
};


// ============================================================
// TOOLS SCREEN
// ============================================================
const ToolsScreen = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [gaugeStitches, setGaugeStitches] = useState("");
  const [gaugeRows, setGaugeRows] = useState("");
  const [patternGaugeSt, setPatternGaugeSt] = useState("20");
  const [patternGaugeRow, setPatternGaugeRow] = useState("26");
  const [selectedPalette, setSelectedPalette] = useState(null);
  const [yarnWeight, setYarnWeight] = useState("Worsted");
  const [projectType, setProjectType] = useState("Pullover");
  const [projectSize, setProjectSize] = useState("M");

  const yarnEstimates = {
    Pullover: { Fingering: { S: 1200, M: 1400, L: 1600, XL: 1900 }, DK: { S: 900, M: 1050, L: 1200, XL: 1400 }, Worsted: { S: 750, M: 900, L: 1050, XL: 1200 }, Aran: { S: 650, M: 800, L: 950, XL: 1100 } },
    Cardigan: { Fingering: { S: 1300, M: 1500, L: 1750, XL: 2050 }, DK: { S: 1000, M: 1150, L: 1350, XL: 1550 }, Worsted: { S: 850, M: 1000, L: 1150, XL: 1350 }, Aran: { S: 750, M: 900, L: 1050, XL: 1250 } },
    Shawl: { Fingering: { S: 400, M: 550, L: 750, XL: 1000 }, DK: { S: 300, M: 420, L: 560, XL: 750 }, Worsted: { S: 250, M: 350, L: 470, XL: 630 }, Aran: { S: 200, M: 280, L: 380, XL: 500 } },
    Beanie: { Fingering: { S: 180, M: 200, L: 230, XL: 260 }, DK: { S: 130, M: 150, L: 175, XL: 200 }, Worsted: { S: 100, M: 120, L: 140, XL: 165 }, Aran: { S: 80, M: 100, L: 120, XL: 140 } },
    Socks: { Fingering: { S: 300, M: 350, L: 400, XL: 450 }, DK: { S: 220, M: 260, L: 300, XL: 340 }, Worsted: { S: 180, M: 210, L: 240, XL: 270 }, Aran: { S: 150, M: 175, L: 200, XL: 230 } },
  };

  const tools = [
    { id: "yarn-calc", icon: "🧮", name: "Yarn Calculator", desc: "Estimate yardage needed" },
    { id: "gauge", icon: "📐", name: "Gauge Helper", desc: "Translate your swatch" },
    { id: "colors", icon: "🎨", name: "Color Palette", desc: "Find your perfect combo" },
    { id: "converter", icon: "🔄", name: "Unit Converter", desc: "Needles, yarn weights" },
  ];

  const gaugeDiffSt = gaugeStitches && patternGaugeSt ? ((parseFloat(gaugeStitches) - parseFloat(patternGaugeSt)) / parseFloat(patternGaugeSt) * 100).toFixed(1) : null;
  const gaugeDiffRow = gaugeRows && patternGaugeRow ? ((parseFloat(gaugeRows) - parseFloat(patternGaugeRow)) / parseFloat(patternGaugeRow) * 100).toFixed(1) : null;
  const labelStyle = { display: "block", fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700, color: "#8B7E74", marginBottom: 6, letterSpacing: "0.04em", textTransform: "uppercase" };
  const inputStyle = { width: "100%", padding: 10, borderRadius: 10, border: "1px solid #E8E0D6", fontFamily: "'Outfit', sans-serif", fontSize: 14, outline: "none", boxSizing: "border-box", background: "#FAF7F2" };
  const chipStyle = { padding: "7px 14px", borderRadius: 20, border: "1px solid #E8E0D6", background: "#FAF7F2", fontFamily: "'Outfit', sans-serif", fontSize: 12, cursor: "pointer", fontWeight: 500, color: "#6B5E54", transition: "all 0.15s" };
  const chipActiveStyle = { background: "#3E2723", color: "#FAF7F2", borderColor: "#3E2723" };

  const renderTool = () => {
    switch (activeTool) {
      case "yarn-calc": {
        const est = yarnEstimates[projectType]?.[yarnWeight]?.[projectSize] || 0;
        return (
          <div style={{ animation: "fadeSlideIn 0.3s ease" }}>
            <div style={{ marginBottom: 16 }}><label style={labelStyle}>Project Type</label><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{Object.keys(yarnEstimates).map((t) => (<button key={t} onClick={() => setProjectType(t)} style={{ ...chipStyle, ...(projectType === t ? chipActiveStyle : {}) }}>{t}</button>))}</div></div>
            <div style={{ marginBottom: 16 }}><label style={labelStyle}>Yarn Weight</label><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{["Fingering", "DK", "Worsted", "Aran"].map((w) => (<button key={w} onClick={() => setYarnWeight(w)} style={{ ...chipStyle, ...(yarnWeight === w ? chipActiveStyle : {}) }}>{w}</button>))}</div></div>
            <div style={{ marginBottom: 16 }}><label style={labelStyle}>Size</label><div style={{ display: "flex", gap: 6 }}>{["S", "M", "L", "XL"].map((s) => (<button key={s} onClick={() => setProjectSize(s)} style={{ ...chipStyle, ...(projectSize === s ? chipActiveStyle : {}) }}>{s}</button>))}</div></div>
            <div style={{ background: "linear-gradient(135deg, #3E2723, #5D4037)", borderRadius: 18, padding: 24, textAlign: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, opacity: 0.04, background: "repeating-linear-gradient(45deg, transparent, transparent 10px, #fff 10px, #fff 11px)", pointerEvents: "none" }} />
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#D4A574", margin: "0 0 4px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Estimated Yardage</p>
              <p style={{ fontFamily: "'Fraunces', serif", fontSize: 48, color: "#FAF7F2", margin: "0 0 4px", fontWeight: 700 }}>{est}</p>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, color: "rgba(250,247,242,0.6)", margin: 0 }}>yards for a {projectSize} {projectType} in {yarnWeight}</p>
              <div style={{ marginTop: 16, display: "flex", gap: 12, justifyContent: "center" }}>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 16px" }}><p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#FAF7F2", margin: 0, fontWeight: 700 }}>{Math.ceil(est / 220)}</p><p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "rgba(250,247,242,0.5)", margin: 0 }}>skeins (220yd)</p></div>
                <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 16px" }}><p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#FAF7F2", margin: 0, fontWeight: 700 }}>{Math.round(est * 0.914)}</p><p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 10, color: "rgba(250,247,242,0.5)", margin: 0 }}>meters</p></div>
              </div>
            </div>
          </div>
        );
      }
      case "gauge":
        return (
          <div style={{ animation: "fadeSlideIn 0.3s ease" }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#6B5E54", marginBottom: 14, lineHeight: 1.6 }}>Enter your swatch measurements over 4" × 4" to compare to the pattern.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div><label style={labelStyle}>Your Stitches /4"</label><input type="number" value={gaugeStitches} onChange={(e) => setGaugeStitches(e.target.value)} placeholder="e.g. 18" style={inputStyle} /></div>
              <div><label style={labelStyle}>Your Rows /4"</label><input type="number" value={gaugeRows} onChange={(e) => setGaugeRows(e.target.value)} placeholder="e.g. 24" style={inputStyle} /></div>
              <div><label style={labelStyle}>Pattern Stitches</label><input type="number" value={patternGaugeSt} onChange={(e) => setPatternGaugeSt(e.target.value)} style={inputStyle} /></div>
              <div><label style={labelStyle}>Pattern Rows</label><input type="number" value={patternGaugeRow} onChange={(e) => setPatternGaugeRow(e.target.value)} style={inputStyle} /></div>
            </div>
            {gaugeStitches && gaugeRows && (
              <div style={{ background: "#F8F5F0", borderRadius: 14, padding: 16 }}>
                <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: "#3E2723", margin: "0 0 12px" }}>📊 Gauge Analysis</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div style={{ background: "#fff", borderRadius: 10, padding: 12, textAlign: "center" }}>
                    <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: "0 0 4px", fontWeight: 600 }}>Stitch Gauge</p>
                    <p style={{ fontFamily: "'Fraunces', serif", fontSize: 24, color: gaugeDiffSt > 0 ? "#C17817" : gaugeDiffSt < 0 ? "#4A6FA5" : "#6B7B3A", margin: 0, fontWeight: 700 }}>{gaugeDiffSt > 0 ? "+" : ""}{gaugeDiffSt}%</p>
                    <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: "4px 0 0" }}>{gaugeDiffSt > 2 ? "Too tight — go up" : gaugeDiffSt < -2 ? "Too loose — go down" : "On gauge! ✨"}</p>
                  </div>
                  <div style={{ background: "#fff", borderRadius: 10, padding: 12, textAlign: "center" }}>
                    <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: "0 0 4px", fontWeight: 600 }}>Row Gauge</p>
                    <p style={{ fontFamily: "'Fraunces', serif", fontSize: 24, color: gaugeDiffRow > 0 ? "#C17817" : gaugeDiffRow < 0 ? "#4A6FA5" : "#6B7B3A", margin: 0, fontWeight: 700 }}>{gaugeDiffRow > 0 ? "+" : ""}{gaugeDiffRow}%</p>
                    <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: "4px 0 0" }}>{gaugeDiffRow > 2 ? "Tighter vertically" : gaugeDiffRow < -2 ? "Looser vertically" : "On gauge! ✨"}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case "colors":
        return (
          <div style={{ animation: "fadeSlideIn 0.3s ease" }}>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#6B5E54", marginBottom: 16, lineHeight: 1.6 }}>Choose a palette, then use hex codes to find matching yarns.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {COLOR_PALETTES.map((palette, i) => (
                <div key={i} onClick={() => setSelectedPalette(selectedPalette === i ? null : i)} style={{ background: "#fff", borderRadius: 14, padding: 14, border: selectedPalette === i ? "2px solid #6B7B3A" : "1px solid #EDE8E1", cursor: "pointer", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontFamily: "'Fraunces', serif", fontSize: 14, color: "#3E2723", fontWeight: 600 }}>{palette.name}</span>
                    {selectedPalette === i && <span style={{ fontSize: 12 }}>✓</span>}
                  </div>
                  <div style={{ display: "flex", gap: 4, borderRadius: 10, overflow: "hidden" }}>
                    {palette.colors.map((color, j) => (
                      <div key={j} style={{ flex: 1, height: selectedPalette === i ? 52 : 32, background: color, transition: "height 0.3s ease", position: "relative" }}>
                        {selectedPalette === i && <span style={{ position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)", fontSize: 8, color: j < 3 ? "#fff" : "#333", fontFamily: "'Outfit', sans-serif", fontWeight: 600 }}>{color}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "converter": {
        const needleData = [
          { us: "0", mm: "2.0" }, { us: "1", mm: "2.25" }, { us: "1.5", mm: "2.5" }, { us: "2", mm: "2.75" },
          { us: "3", mm: "3.25" }, { us: "4", mm: "3.5" }, { us: "5", mm: "3.75" }, { us: "6", mm: "4.0" },
          { us: "7", mm: "4.5" }, { us: "8", mm: "5.0" }, { us: "9", mm: "5.5" }, { us: "10", mm: "6.0" },
          { us: "10.5", mm: "6.5" }, { us: "11", mm: "8.0" }, { us: "13", mm: "9.0" }, { us: "15", mm: "10.0" },
        ];
        return (
          <div style={{ animation: "fadeSlideIn 0.3s ease" }}>
            <h4 style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: "#3E2723", margin: "0 0 12px" }}>🪡 Needle Size Chart</h4>
            <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #EDE8E1" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: "#3E2723", padding: "10px 16px" }}>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#D4A574", fontWeight: 700 }}>US SIZE</span>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#D4A574", fontWeight: 700 }}>METRIC (MM)</span>
              </div>
              {needleData.map((n, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "8px 16px", background: i % 2 === 0 ? "#FAF7F2" : "#fff" }}>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#3E2723" }}>US {n.us}</span>
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#6B5E54" }}>{n.mm}mm</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
      default: return null;
    }
  };

  return (
    <div style={{ padding: "0 20px 100px" }}>
      <header style={{ padding: "16px 0 12px" }}>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#3E2723", margin: 0, fontWeight: 700 }}>Knitting Tools</h1>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#8B7E74", margin: "4px 0 0" }}>Helpers for every step</p>
      </header>
      {!activeTool ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {tools.map((tool, i) => (
            <div key={tool.id} onClick={() => setActiveTool(tool.id)} style={{ background: "#fff", borderRadius: 18, padding: 20, border: "1px solid #EDE8E1", cursor: "pointer", textAlign: "center", transition: "transform 0.15s, box-shadow 0.2s", animation: `fadeSlideIn 0.4s ease ${i * 0.06}s both` }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(62,39,35,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
              <span style={{ fontSize: 36, display: "block", marginBottom: 8 }}>{tool.icon}</span>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 14, color: "#3E2723", margin: "0 0 4px" }}>{tool.name}</h3>
              <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: 0 }}>{tool.desc}</p>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button onClick={() => setActiveTool(null)} style={{ background: "none", border: "none", fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#6B7B3A", cursor: "pointer", padding: "0 0 12px", fontWeight: 600 }}>← Back to Tools</button>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, color: "#3E2723", margin: "0 0 14px" }}>{tools.find((t) => t.id === activeTool)?.icon} {tools.find((t) => t.id === activeTool)?.name}</h2>
          {renderTool()}
        </div>
      )}
    </div>
  );
};


const LibraryScreen = ({ patterns }) => {
  const sorted = [...patterns].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  return (
    <div style={{ padding: "0 20px 100px" }}>
      <header style={{ padding: "16px 0 12px" }}>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#3E2723", margin: 0, fontWeight: 700 }}>Pattern Library</h1>
      </header>
      {sorted.map((p, i) => (
        <div key={p.id} style={{ background: "#fff", borderRadius: 16, padding: 16, marginBottom: 10, border: "1px solid #EDE8E1", display: "flex", alignItems: "center", gap: 14, animation: `fadeSlideIn 0.4s ease ${i * 0.08}s both` }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: i === 0 ? "linear-gradient(135deg, #D4A574, #C17817)" : "#F8F5F0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 700, color: i === 0 ? "#fff" : "#3E2723", flexShrink: 0 }}>#{i + 1}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 15, color: "#3E2723", margin: "0 0 2px", fontWeight: 600 }}>{p.name}</h3>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: "0 0 4px" }}>{p.designer}</p>
            <StarRating rating={p.rating} size={13} />
          </div>
          <Badge color={p.status === "completed" ? "#6B7B3A" : p.status === "in-progress" ? "#C17817" : "#708090"}>{p.status.replace("-", " ")}</Badge>
        </div>
      ))}
    </div>
  );
};

const ProfileScreen = ({ onExport, onImport }) => (
  <div style={{ padding: "0 20px 100px" }}>
    <header style={{ padding: "16px 0 20px", textAlign: "center" }}>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #6B7B3A, #8FA94E)", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, boxShadow: "0 4px 20px rgba(107,123,58,0.3)" }}>🧶</div>
      <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, color: "#3E2723", margin: "0 0 4px" }}>Samantha</h2>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 13, color: "#8B7E74" }}>Intermediate Knitter · Since 2024</p>
    </header>
    {[
      { icon: "🔗", label: "Ravelry Account", detail: "Connected", connected: true },
      { icon: "📱", label: "Sync Settings", detail: "Auto-sync enabled" },
      { icon: "🎨", label: "Color Preferences", detail: "Earth tones, warm" },
      { icon: "📐", label: "Default Gauge", detail: "20 sts × 26 rows" },
      { icon: "🧶", label: "Yarn Stash", detail: "12 yarns logged" },
      { icon: "🔔", label: "Notifications", detail: "Row reminders on" },
    ].map((item, i) => (
      <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "14px 16px", marginBottom: 8, border: "1px solid #EDE8E1", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", animation: `fadeSlideIn 0.3s ease ${i * 0.05}s both` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20 }}>{item.icon}</span>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#3E2723", margin: 0, fontWeight: 600 }}>{item.label}</p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: 0 }}>{item.detail}</p>
          </div>
        </div>
        {item.connected && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6B7B3A", boxShadow: "0 0 6px rgba(107,123,58,0.5)" }} />}
        <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, color: "#D5CBBF" }}>›</span>
      </div>
    ))}

    {/* Backup & Export — the important part */}
    <div style={{ marginTop: 8, background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EDE8E1", animation: "fadeSlideIn 0.3s ease 0.35s both" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: 20 }}>☁️</span>
        <div>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#3E2723", margin: 0, fontWeight: 600 }}>Backup & Export</p>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#8B7E74", margin: 0 }}>Save your data as a file you can restore anytime</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onExport} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "#6B7B3A", color: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 8px rgba(107,123,58,0.3)" }}>
          📥 Export Backup
        </button>
        <button onClick={onImport} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid #D5CBBF", background: "#fff", color: "#3E2723", fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          📤 Restore Backup
        </button>
      </div>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: "#B0A89E", margin: "10px 0 0", lineHeight: 1.5, textAlign: "center" }}>
        💡 Export weekly to your Files app so you never lose your progress
      </p>
    </div>
  </div>
);


// ============================================================
// MAIN APP — with persistent storage
// ============================================================
export default function KnitWiseApp() {
  const [screen, setScreen] = useState("projects");
  const [patterns, setPatterns] = useState([]);
  const [activePattern, setActivePattern] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // --- Load saved data on startup ---
  useEffect(() => {
    async function load() {
      try {
        const { loadPatterns } = await import("./storage");
        const saved = await loadPatterns();
        if (saved && saved.length > 0) {
          setPatterns(saved);
        } else {
          setPatterns(SAMPLE_PATTERNS);
        }
      } catch (e) {
        // storage.js not available (e.g. running as PoC artifact) — use sample data
        setPatterns(SAMPLE_PATTERNS);
      }
      setLoaded(true);
    }
    load();
  }, []);

  // --- Auto-save every time patterns change ---
  useEffect(() => {
    if (!loaded || patterns.length === 0) return;
    async function save() {
      try {
        const { saveAllPatterns } = await import("./storage");
        await saveAllPatterns(patterns);
      } catch (e) {
        // storage not available — silent fail (PoC mode)
      }
    }
    save();
  }, [patterns, loaded]);

  const handleSelectPattern = (p) => { setActivePattern(p); setScreen("counter"); };

  const handleUpdateRow = (newRow) => {
    setPatterns((prev) => prev.map((p) => p.id === activePattern.id ? { ...p, currentRow: newRow, section: p.sections.find((s) => newRow >= s.startRow && newRow <= s.endRow)?.name || p.section } : p));
    setActivePattern((prev) => ({ ...prev, currentRow: newRow, section: prev.sections.find((s) => newRow >= s.startRow && newRow <= s.endRow)?.name || prev.section }));
  };

  const handleUpdatePattern = (updatedPattern) => {
    setPatterns((prev) => prev.map((p) => p.id === updatedPattern.id ? updatedPattern : p));
    setActivePattern(updatedPattern);
  };

  // --- Backup export: downloads a .json file to your phone ---
  const handleExport = async () => {
    const data = {
      version: 1,
      appName: "KnitWise",
      exportedAt: new Date().toISOString(),
      patterns,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `knitwise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- Backup import: loads a .json backup file ---
  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      try {
        const file = e.target.files[0];
        if (!file) return;
        const text = await file.text();
        const data = JSON.parse(text);
        if (data?.patterns && Array.isArray(data.patterns)) {
          setPatterns(data.patterns);
          // Also persist to IndexedDB
          try {
            const { saveAllPatterns } = await import("./storage");
            await saveAllPatterns(data.patterns);
          } catch (err) { /* storage not available */ }
          alert("Restored " + data.patterns.length + " patterns!");
        } else {
          alert("This doesn't look like a KnitWise backup file.");
        }
      } catch (err) {
        alert("Couldn't read that file. Make sure it's a .json backup from KnitWise.");
      }
    };
    input.click();
  };

  // --- Loading screen ---
  if (!loaded) {
    return (
      <div style={{ maxWidth: 420, margin: "0 auto", background: "#FAF7F2", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span style={{ fontSize: 48 }}>🧶</span>
        <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "#8B7E74" }}>Loading your projects...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", background: "#FAF7F2", minHeight: "100vh", position: "relative", fontFamily: "'Outfit', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Outfit:wght@300;400;500;600;700&display=swap');
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        * { -webkit-tap-highlight-color: transparent; }
        input:focus, textarea:focus { border-color: #6B7B3A !important; box-shadow: 0 0 0 3px rgba(107,123,58,0.12) !important; }
        ::-webkit-scrollbar { width: 0; height: 0; }
      `}</style>
      <div style={{ height: 48, background: "#FAF7F2", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 700, color: "#6B7B3A" }}>KnitWise</span>
      </div>
      {screen === "projects" && <ProjectsScreen patterns={patterns} onSelect={handleSelectPattern} />}
      {screen === "counter" && <CounterScreen pattern={activePattern} onUpdateRow={handleUpdateRow} onUpdatePattern={handleUpdatePattern} onBack={() => setScreen("projects")} />}
      {screen === "tools" && <ToolsScreen />}
      {screen === "library" && <LibraryScreen patterns={patterns} />}
      {screen === "profile" && <ProfileScreen onExport={handleExport} onImport={handleImport} />}
      <BottomNav active={screen} onNav={setScreen} />
    </div>
  );
}