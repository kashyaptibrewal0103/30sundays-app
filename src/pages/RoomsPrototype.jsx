import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, RotateCcw, ChevronRight } from "lucide-react";
import { C } from "../data";
import { roomsDemoDeals, mvRoomsDemoDeals, roomsLinks as L, mvRoomsLinks as M } from "../data/roomsDemo";

// ─── Rooms for any party, on one page ───
//
// Groups of two adults or more can plan a trip, and choose how many rooms they
// want. This page walks every screen that follows from it. Each step opens the
// real screen in the phone, on a demo trip that is put back fresh every time.

const GROUPS = [
  {
    title: "A new trip",
    steps: [
      { id: "who", title: "Who is travelling, and rooms", url: "/build?dest=Bali", note: "Rooms sits under Adults and Children, as on MakeMyTrip. It starts at 1 and only the customer changes it, up to one room for each adult. Take Adults down to 1 to see the solo message: Continue turns grey." },
    ],
  },
  {
    title: "4 adults who asked for 1 room",
    steps: [
      { id: "one-trip", title: "The trip: fits in some cities", url: L.trip("g41", "&at=hotels"), note: "Ubud, Sanur and Canggu have a hotel with one room for 4 adults, so that is what they get. Seminyak has none. Its card says so in a strip that can be closed, and shows the fewest rooms that fit. Swipe the cards." },
      { id: "one-list", title: "Change hotel: a city that can", url: L.list("g41"), note: "Hotels that fit 4 adults in 1 room come first. The rest follow under their own heading, each with the rooms it would need and the price for all of them." },
      { id: "one-list-no", title: "Change hotel: a city that can't", url: L.list("g41", "", 1), note: "No hotel in Seminyak does it. Every hotel shows its best combination of rooms and the price for all of them." },
      { id: "one-hotel-no", title: "Hotel page: a city that can't", url: L.hotel("g41", "&at=rooms", 1), note: "The same strip, above the rooms. Close it here or on the trip and it is gone from both." },
    ],
  },
  {
    title: "4 adults in 2 rooms",
    steps: [
      { id: "trip", title: "Hotels on the trip", url: L.trip("g4", "&at=hotels"), note: "Same room type reads as one line: 2 Classic Rooms. In Sanur only one of the cheapest room is left, so the stay is two room types and the card names both." },
      { id: "rooms", title: "Your rooms: one type", url: L.hotel("g4", "&at=rooms"), note: "One card, tagged 2 rooms, with who is in each. Other options are picked as a set, with one price for all the rooms." },
      { id: "mixed", title: "Your rooms: two types", url: L.hotel("g4", "&at=rooms", 2), note: "Two room types are two cards, each with who is in it. Show more options opens the other sets." },
      { id: "breakup", title: "Room breakup", url: L.hotel("g4", "&open=breakup", 2), note: "Each room, who is in it, what it costs for the stay, and the total. It opens from Room breakup on the hotel page." },
      { id: "confirm", title: "Replace your rooms?", url: L.hotel("g4", "&at=rooms&pick=2&open=confirm", 2), note: "The confirmation names the rooms they have and the rooms they are getting." },
      { id: "other", title: "Another hotel", url: L.other("g4", "&at=rooms"), note: "Every set of rooms this hotel can offer the group. The price in the bar is for all the rooms, all nights." },
    ],
  },
  {
    title: "I'll book it myself",
    steps: [
      { id: "self", title: "On the trip's own hotel", url: L.hotel("g4"), note: "Tap a hotel card on the trip and it sits under Change hotel. It asks once, then the stay comes off the trip and its cost with it." },
      { id: "self-other", title: "Not on any other hotel", url: L.other("g4"), note: "A hotel opened from the change hotel list only offers Replace hotel." },
      { id: "self-card", title: "The card after that", url: L.trip("g4", "&at=hotels&selfbook=0"), note: "The Ubud card says they are booking it. Tap Choose a hotel to see the list again, pick any hotel, and it goes back on the trip with its price." },
    ],
  },
  {
    title: "Other groups",
    steps: [
      { id: "g31", title: "3 adults, 1 child", url: L.trip("g31", "&at=hotels"), note: "One room, as they asked." },
      { id: "g42", title: "4 adults, 2 children", url: L.hotel("g42", "&at=rooms"), note: "Two rooms, with one child in each." },
      { id: "g6", title: "6 adults", url: L.trip("g6", "&at=hotels"), note: "Three rooms, two adults in each." },
      { id: "g2", title: "2 adults: as today", url: L.trip("g2", "&at=hotels"), note: "A couple sees what they see today." },
    ],
  },
  {
    title: "Maldives: 4 adults in 2 rooms",
    steps: [
      { id: "mv-who", title: "Who is travelling, and rooms", url: "/build?dest=Maldives", note: "The same step as Bali, Vietnam and Thailand, now with Rooms. It starts at 1 and only the customer changes it. 1 adult is stopped, with or without children." },
      { id: "mv-trip", title: "The trip", url: M.trip("g4", "?at=resorts"), note: "Your rooms says how many of each: 2 Beach Villas for 2 nights, then 2 Water Villas for 2. The price is for all 4 adults." },
      { id: "mv-rooms", title: "Your room split", url: M.resort("g4", "oblu-ailafushi", "&at=rooms"), note: "Every way to stay names the number of rooms and who is in each. The price is for all of them." },
      { id: "mv-breakup", title: "Room breakup", url: M.resort("g4", "oblu-ailafushi", "&open=breakup"), note: "One part for each room type in the stay: which nights, who is in each room and what it costs." },
      { id: "mv-cost", title: "Cost breakdown", url: M.trip("g4", "?at=cost"), note: "The Rooms row names the rooms it is for." },
    ],
  },
  {
    title: "Maldives: asked for 1 room",
    steps: [
      { id: "mv-part", title: "3 adults: only part of the stay fits", url: M.trip("g3", "?at=resorts"), note: "At Cocogiri the Beach Villa holds 3 adults and the Water Villa holds 2. So they get 1 room, then 2, and a strip on the card says so. The strip can be closed." },
      { id: "mv-one", title: "4 adults: some resorts can", url: M.trip("g41", "?at=resorts"), note: "Resorts with a two bedroom villa do it in 1 room and are offered first. OBLU has none, so it shows 2 rooms and says so." },
      { id: "mv-one-list", title: "4 adults: add resort", url: M.add("g41"), note: "Resorts that fit 4 adults in 1 room come first. The rest follow under their own heading, with no strip." },
      { id: "mv-one-hotel", title: "4 adults: a resort that can't", url: M.resort("g41", "oblu-ailafushi", "&at=rooms"), note: "The same strip, above the rooms. Close it here or on the trip and it is gone from both." },
      { id: "mv-none", title: "5 adults: no resort can", url: M.trip("g51", "?at=resorts"), note: "No resort has a room for 5 adults. One strip above the resorts says so, instead of one on every card." },
    ],
  },
  {
    title: "Maldives: other groups",
    steps: [
      { id: "mv-own", title: "8 adults, 4 rooms: too few left", url: M.resort("g8", "centara-mirage", "&own=1"), note: "Make your own combination says how many of each room the group gets. Only 3 of the overwater villas are left and they need 4, so it says so and cannot be picked." },
      { id: "mv-family", title: "2 adults, 2 children", url: M.trip("g22", "?at=resorts"), note: "One room, as they asked. Adults-only resorts are left out, here and in the list of resorts." },
      { id: "mv-couple", title: "2 adults: as today", url: M.trip("g2", "?at=resorts"), note: "A couple sees what they see today." },
    ],
  },
];
const STEPS = GROUPS.flatMap((g) => g.steps);
const DEALS_KEY = "30s_deals_v1";

// Put the demo trips back, leaving any plan made in the phone where it is.
function seed() {
  try {
    sessionStorage.setItem("30s_demo_user", "lead");
    const demo = [...roomsDemoDeals(), ...mvRoomsDemoDeals()];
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
  const step = STEPS.find((s) => s.id === params.get("step")) || STEPS[0];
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
        <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "19px" }}>Groups and families, and how many rooms they want. Pick a step; the phone opens there and you can keep tapping.</p>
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
