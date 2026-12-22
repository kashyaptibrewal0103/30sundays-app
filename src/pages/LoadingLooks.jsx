import { useEffect, useState } from "react";
import { C } from "../data";
import { recommendedRoute } from "../data/buildData";
import { roomsDemoDeals, roomsLinks } from "../data/roomsDemo";
import BetterTrip, { LOOKS } from "../components/BetterTrip";

// Five looks for the same wait, side by side: the trip ideas under "People
// like you also tried" take 20 to 30 seconds to come back. Each column plays
// the real wait, the cards land, and it starts again.

const DEALS_KEY = "30s_deals_v1";
// The demo trip the "Open on a trip" links go to.
function seed() {
  try {
    sessionStorage.setItem("30s_demo_user", "lead");
    const demo = roomsDemoDeals();
    const ids = new Set(demo.map((d) => d.id));
    const now = JSON.parse(localStorage.getItem(DEALS_KEY) || "[]").filter((d) => !ids.has(d.id));
    localStorage.setItem(DEALS_KEY, JSON.stringify([...demo, ...now]));
  } catch { /* private window */ }
}

const ROWS = [
  { key: "relaxed", label: "Make it more relaxed" },
  { key: "place", label: "Add Gili Trawangan" },
  { key: "night", label: "Stay one more night" },
];
const WAITS = [
  { s: 25, label: "Real wait, 25 seconds" },
  { s: 8, label: "Quick, 8 seconds" },
];
// When the open row lands, as a share of the wait (as in the section).
const LAND = { night: 0.62, place: 0.8, relaxed: 1 };

function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "8px 14px", borderRadius: 999, fontFamily: "inherit", fontSize: 13.5, fontWeight: 600, cursor: "pointer",
        border: `1px solid ${on ? C.head : C.div}`, background: on ? C.head : "#fff", color: on ? "#fff" : C.head,
      }}
    >{children}</button>
  );
}

export default function LoadingLooks() {
  const [row, setRow] = useState("relaxed");
  const [wait, setWait] = useState(25);
  const [run, setRun] = useState(0);
  const route = recommendedRoute("Bali", 7);

  useEffect(() => { seed(); }, []);
  // Start again a few seconds after the cards land.
  useEffect(() => {
    const t = setTimeout(() => setRun((n) => n + 1), wait * 1000 * LAND[row] + 6000);
    return () => clearTimeout(t);
  }, [row, wait, run]);

  return (
    <div style={{ minHeight: "100vh", background: "#F4F5F8", fontFamily: "'Figtree', system-ui, sans-serif", color: C.head }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "28px 16px 48px" }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: 1.2, color: C.sub }}>30 SUNDAYS · PROTOTYPE</p>
        <h1 style={{ margin: "6px 0 6px", fontSize: 26, fontWeight: 800 }}>Loading the trip ideas: five looks</h1>
        <p style={{ margin: "0 0 18px", maxWidth: 720, fontSize: 15, lineHeight: 1.5, color: C.sub }}>
          The ideas under "People like you also tried" take 20 to 30 seconds. Each look below plays that wait, then the cards
          land and it starts again. Every look keeps the same status line, the bar and the dots on closed rows; only the picture changes.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.sub, marginRight: 4 }}>Row</span>
          {ROWS.map((r) => <Chip key={r.key} on={row === r.key} onClick={() => { setRow(r.key); setRun((n) => n + 1); }}>{r.label}</Chip>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 24 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.sub, marginRight: 4 }}>Wait</span>
          {WAITS.map((w) => <Chip key={w.s} on={wait === w.s} onClick={() => { setWait(w.s); setRun((n) => n + 1); }}>{w.label}</Chip>)}
          <Chip onClick={() => setRun((n) => n + 1)}>Replay</Chip>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(375px, 100%), 1fr))", gap: 22 }}>
          {LOOKS.map((l, i) => (
            <div key={l.key}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.p600 }}>{String.fromCharCode(65 + i)}</span>
                <span style={{ fontSize: 17, fontWeight: 700 }}>{l.name}</span>
                {l.key === "deal" && <span style={{ fontSize: 12, fontWeight: 700, color: C.p600 }}>Chosen</span>}
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 13.5, lineHeight: 1.45, color: C.sub, minHeight: 40 }}>{l.about}</p>
              <div style={{ width: 375, maxWidth: "100%", background: "#fff", borderRadius: 22, padding: "18px 0 16px", boxShadow: "0 8px 28px rgba(24,30,76,0.10)", overflow: "hidden" }}>
                <BetterTrip
                  key={`${l.key}-${row}-${wait}-${run}`}
                  dest="Bali"
                  route={route}
                  onPick={() => {}}
                  loadMs={wait * 1000}
                  look={l.key}
                  initialOpen={row}
                />
              </div>
              <a
                href={roomsLinks.trip("g2", `&btload=25&btlook=${l.key}`)}
                target="_blank"
                rel="noreferrer"
                style={{ display: "inline-block", marginTop: 10, fontSize: 13.5, fontWeight: 600, color: C.p600, textDecoration: "none" }}
              >Open on a trip</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
