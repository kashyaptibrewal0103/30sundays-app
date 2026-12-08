import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, RotateCcw, ChevronRight } from "lucide-react";
import { C } from "../data";
import { roomsDemoDeals, roomsLinks as L } from "../data/roomsDemo";

// ─── Rooms for any party, on one page ───
//
// Bali, Vietnam and Thailand trips could only be built for two people, so a
// hotel was always one room. Any party can be built now. This page walks
// every screen that has to say how many rooms the trip holds: the trip, the
// hotel page, its rooms, and the change-hotel list. Each step opens the real
// screen in the phone, on a demo trip that is put back fresh every time.

const GROUPS = [
  {
    title: "A new trip",
    steps: [
      { id: "who", title: "Who is travelling", url: "/build?dest=Bali", note: "Any number of adults and children, with an age for each child. Nothing here changes: the trip is now built for whoever is entered, not only for two." },
    ],
  },
  {
    title: "The trip, for 4 adults",
    steps: [
      { id: "trip", title: "Hotels on the trip", url: L.trip("g4", "&at=hotels"), note: "Under the Hotels heading, one line for the whole trip: 2 rooms at every hotel, for 4 adults. Every hotel card then leads its room line with 2 rooms, before the room name and the meal plan. The count is the same on every card." },
      { id: "cost", title: "Cost breakdown", url: L.trip("g4", "&at=cost"), note: "The Hotels row says 2 rooms at every hotel under it, so the amount is read as the cost of both rooms." },
    ],
  },
  {
    title: "A hotel on the trip",
    steps: [
      { id: "hotel", title: "Hotel page: the stay", url: L.hotel("g4"), note: "The card under the hotel name now holds three facts: the nights and dates, 2 rooms with the room name, and 4 travellers. Under them, who goes in which room: Room 1: 2 adults, Room 2: 2 adults." },
      { id: "rooms", title: "Your rooms", url: L.hotel("g4", "&at=rooms"), note: "The section is Your rooms. It opens with 2 rooms for your group and who is in each, then the room on the trip with a 2 rooms tag. Show more room types opens the rest." },
      { id: "sheet", title: "Room details", url: L.hotel("g4", "&at=rooms&sheet=1"), note: "The room sheet starts with On your trip: 2 rooms of this type. Beds and Sleeps are said for each room." },
      { id: "pick", title: "Pick another room type", url: L.hotel("g4", "&at=rooms&pick=2"), note: "All rooms change together: one room type for the whole group. Every price is the difference for both rooms, all nights. The bar says 2 x the room being replaced, the price for 2 rooms, 2 nights, and Replace rooms." },
      { id: "confirm-room", title: "Replace your 2 rooms?", url: L.hotel("g4", "&at=rooms&pick=2&open=confirm"), note: "The confirmation names the count in the title, the sentence, the price line (This stay · 2 rooms, 2 nights) and the button: Replace 2 rooms." },
    ],
  },
  {
    title: "Change hotel",
    steps: [
      { id: "list", title: "Hotels to choose from", url: L.list("g4"), note: "The header says 2 rooms and the number of adults and children. Every hotel card says what its price difference is for: for 2 rooms, 2 nights. The count is the same on every card, because it comes from the party and not from the hotel." },
      { id: "other", title: "Another hotel: select your room type", url: L.other("g4", "&at=rooms"), note: "Select your room type: You get 2 rooms of the type you pick. Each room card carries the 2 rooms tag and a price for both rooms." },
      { id: "confirm-hotel", title: "Replace your hotel?", url: L.other("g4", "&at=rooms&open=confirm"), note: "Swapping the hotel names the new rooms as 2 x the room type, and the price as This stay · 2 rooms, 2 nights. Back on the trip the card shows the new hotel with 2 rooms." },
    ],
  },
  {
    title: "Other parties",
    steps: [
      { id: "g3", title: "3 adults: 2 rooms", url: L.hotel("g3"), note: "Three adults need two rooms: Room 1: 2 adults, Room 2: 1 adult." },
      { id: "g31", title: "3 adults, 1 child: 2 rooms", url: L.hotel("g31"), note: "A room takes up to 3 guests. Room 1: 2 adults. Room 2: 1 adult, 1 child." },
      { id: "g6", title: "6 adults: 3 rooms", url: L.trip("g6", "&at=hotels"), note: "3 rooms at every hotel, for 6 adults. Every card leads with 3 rooms." },
      { id: "g6-hotel", title: "6 adults: the hotel page", url: L.hotel("g6", "&at=rooms"), note: "3 rooms for your group, two adults in each. Prices are for all 3 rooms." },
      { id: "g22", title: "2 adults, 1 child, 1 infant: 1 room", url: L.hotel("g22"), note: "A child under 2 shares a bed and does not count, so two adults, a 6 year old and an infant fit one room." },
      { id: "g2", title: "2 adults: 1 room, as today", url: L.trip("g2", "&at=hotels"), note: "A couple sees what they see today. No rooms line under Hotels; each card says 1 room before the room name." },
    ],
  },
];
const STEPS = GROUPS.flatMap((g) => g.steps);
const DEALS_KEY = "30s_deals_v1";

// Put the demo trips back, leaving any plan made in the phone where it is.
function seed() {
  try {
    sessionStorage.setItem("30s_demo_user", "lead");
    const demo = roomsDemoDeals();
    const ids = new Set(demo.map((d) => d.id));
    const now = JSON.parse(localStorage.getItem(DEALS_KEY) || "[]").filter((d) => !ids.has(d.id));
    localStorage.setItem(DEALS_KEY, JSON.stringify([...demo, ...now]));
  } catch { /* private window */ }
}

export default function RoomsPrototype() {
  const [params, setParams] = useSearchParams();
  const [load, setLoad] = useState(0);
  const [src, setSrc] = useState(null);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const step = STEPS.find((s) => s.id === params.get("step")) || STEPS[1];
  const index = STEPS.indexOf(step);

  useEffect(() => {
    const fit = () => {
      const h = (window.innerHeight - 32) / 884;
      const beside = (window.innerWidth - 380 - 24 - 32) / 410;
      const stack = window.innerWidth < 380 + 24 + 32 + 410 * 0.6;
      setNarrow(stack);
      setScale(Math.min(1, h, stack ? (window.innerWidth - 24) / 410 : beside));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Each step starts clean. The write waits a beat so the app's own first
  // save on this page has happened and cannot overwrite it.
  useEffect(() => {
    setSrc(null);
    const t = setTimeout(() => { seed(); setSrc(step.url); }, 150);
    return () => clearTimeout(t);
  }, [step, load]);

  const go = (id) => setParams({ step: id });
  useEffect(() => {
    document.querySelector(`[data-testid=step-${step.id}]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);
  const n = useMemo(() => (id) => STEPS.findIndex((s) => s.id === id) + 1, []);

  const panel = (
    <div style={{ width: narrow ? "100%" : 380, flexShrink: 0, background: C.white, borderRadius: narrow ? 0 : 20, boxShadow: narrow ? "none" : "0 8px 30px rgba(16,24,40,0.08)", display: "flex", flexDirection: "column", maxHeight: narrow ? "none" : "calc(100vh - 32px)" }}>
      <div style={{ padding: "20px 20px 12px", borderBottom: `1px solid ${C.div}` }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: ".7px", color: C.p600 }}>30 SUNDAYS · PROTOTYPE</p>
        <h1 style={{ margin: "6px 0 4px", fontSize: 21, lineHeight: "27px", color: C.head }}>Rooms for any number of travellers</h1>
        <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "19px" }}>Bali, Vietnam and Thailand trips for more than two people. Pick a step; the phone opens there and you can keep tapping.</p>
        <a href="/rooms-requirements.html" target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, fontSize: 13, fontWeight: 700, color: C.p600 }}>Read the requirement document</a>
      </div>
      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "8px 12px 12px" }}>
        {GROUPS.map((g) => (
          <div key={g.title} style={{ marginTop: 10 }}>
            <p style={{ margin: "0 8px 6px", fontSize: 11, fontWeight: 800, letterSpacing: ".5px", color: C.inact }}>{g.title.toUpperCase()}</p>
            {g.steps.map((s) => {
              const on = s.id === step.id;
              return (
                <div key={s.id} style={{ borderRadius: 12, background: on ? "#FFF5F7" : "transparent", border: `1px solid ${on ? C.p300 : "transparent"}`, marginBottom: 2 }}>
                  <button data-testid={`step-${s.id}`} onClick={() => go(s.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 8px", border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", background: on ? C.p600 : C.bg, color: on ? "#fff" : C.sub, fontSize: 11, fontWeight: 800, display: "grid", placeItems: "center", flexShrink: 0 }}>{n(s.id)}</span>
                    <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 700 : 600, color: C.head }}>{s.title}</span>
                    {!on && <ChevronRight size={15} color={C.icon} />}
                  </button>
                  {on && <p style={{ margin: 0, padding: "0 12px 12px 40px", fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>{s.note}</p>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderTop: `1px solid ${C.div}` }}>
        <button disabled={index === 0} onClick={() => go(STEPS[index - 1].id)} style={navBtn(index > 0)}>Back</button>
        <button disabled={index === STEPS.length - 1} onClick={() => go(STEPS[index + 1].id)} style={{ ...navBtn(index < STEPS.length - 1), background: index < STEPS.length - 1 ? C.p600 : C.div, color: index < STEPS.length - 1 ? "#fff" : C.inact, border: "none" }}>Next step</button>
        <span style={{ flex: 1 }} />
        <button title="Start this step again" onClick={() => setLoad((k) => k + 1)} style={iconBtn}><RotateCcw size={15} color={C.sub} /></button>
        {src && <a title="Open this screen on its own" href={src} target="_blank" rel="noreferrer" style={{ ...iconBtn, display: "grid", placeItems: "center" }}><ExternalLink size={15} color={C.sub} /></a>}
      </div>
    </div>
  );

  const phone = (
    <div style={{ width: 410 * scale, height: 884 * scale, flexShrink: 0 }}>
      <div style={{ width: 410, height: 884, transform: `scale(${scale})`, transformOrigin: "top left", borderRadius: 56, background: "#101828", padding: 10, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(16,24,40,0.25)" }}>
        <div style={{ width: 390, height: 864, borderRadius: 46, overflow: "hidden", background: C.white, position: "relative" }}>
          {src ? (
            <iframe key={`${step.id}-${load}`} title="Rooms prototype" src={src} style={{ width: 390, height: 864, border: "none", display: "block" }} />
          ) : (
            <div style={{ height: "100%", display: "grid", placeItems: "center", fontSize: 13, color: C.inact }}>Loading…</div>
          )}
        </div>
      </div>
    </div>
  );

  // On a narrow screen the list folds into one picker, and the phone sits under it.
  const compact = (
    <div style={{ width: "100%", background: C.white, padding: "12px 12px 10px", boxSizing: "border-box", borderBottom: `1px solid ${C.div}` }}>
      <p style={{ margin: "0 0 8px", fontSize: 10.5, fontWeight: 800, letterSpacing: ".6px", color: C.p600 }}>ROOMS PROTOTYPE · STEP {index + 1} OF {STEPS.length}</p>
      <div style={{ display: "flex", gap: 6 }}>
        <button aria-label="Previous step" disabled={index === 0} onClick={() => go(STEPS[index - 1].id)} style={{ ...navBtn(index > 0), padding: "9px 11px" }}>‹</button>
        <select data-testid="step-select" value={step.id} onChange={(e) => go(e.target.value)} style={{ flex: 1, minWidth: 0, padding: "9px 10px", borderRadius: 10, border: `1px solid ${C.div}`, fontSize: 13.5, fontWeight: 700, color: C.head, background: C.white, fontFamily: "inherit" }}>
          {GROUPS.map((g) => (
            <optgroup key={g.title} label={g.title}>
              {g.steps.map((x) => <option key={x.id} value={x.id}>{n(x.id)}. {x.title}</option>)}
            </optgroup>
          ))}
        </select>
        <button aria-label="Next step" disabled={index === STEPS.length - 1} onClick={() => go(STEPS[index + 1].id)} style={{ ...navBtn(index < STEPS.length - 1), padding: "9px 11px", background: C.p600, color: "#fff", border: "none" }}>›</button>
      </div>
      <p style={{ margin: "8px 2px 0", fontSize: 12, color: C.sub, lineHeight: "17px" }}>{step.note}</p>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#EEF1F5", fontFamily: "'Figtree', sans-serif", display: "flex", flexDirection: narrow ? "column" : "row", alignItems: narrow ? "center" : "flex-start", justifyContent: "center", gap: narrow ? 12 : 24, padding: narrow ? "0 0 24px" : 16, boxSizing: "border-box" }}>
      {narrow ? compact : panel}
      {phone}
    </div>
  );
}

const navBtn = (on) => ({ padding: "9px 14px", borderRadius: 10, border: `1px solid ${C.div}`, background: C.white, color: on ? C.head : C.inact, fontSize: 13, fontWeight: 700, cursor: on ? "pointer" : "default", fontFamily: "inherit" });
const iconBtn = { width: 34, height: 34, borderRadius: 10, border: `1px solid ${C.div}`, background: C.white, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" };
