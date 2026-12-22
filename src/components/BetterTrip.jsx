import { useEffect, useRef, useState } from "react";
import { Leaf, MapPin, Moon, ChevronDown, ChevronUp, Info, X as XIcon } from "lucide-react";
import { C, destData } from "../data";
import { destAreas, respread, routeNights, areaImg } from "../data/buildData";
import { PHOTO_HEART_SHADOW } from "./SaveHeart";

// ─── People like you also tried ───
//
// After Itinerary at a glance, before Hotels: three full-width rows, closed
// until tapped, one open at a time (canvas board R1). An open row shows other
// shapes of this same trip as photo cards in a sideways row: the route with
// nights at each stop, and the total nights, nothing else. The i on a card
// says why we suggest it.
//
// - Make it more relaxed: one stop fewer, the same nights.
// - Add a place: a place in the country the trip does not visit yet.
// - Stay one more night: one night more in one of the trip's own towns.
//
// Picking one makes a new itinerary next to this one; the line under the rows
// says so before anyone taps. Nothing on it is pink: the page has its one
// pink button, Save Itinerary.

const GOLD = "#FDA201";
// The glass every label over a photo in the app uses.
const GLASS = { background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" };

// What we add, and where, from the trips we actually sell (30 Sundays sales
// data, Bali 7N: Seminyak opens 93% of trips and Ubud closes 90%, with Nusa
// Penida and the Gilis in between, Penida first when both). Per country, the
// places to suggest in order, the nights each usually gets, the stop it goes
// after, and the reason we give.
const ADD_FIRST = {
  Bali: ["Gili Trawangan", "Nusa Penida"],
  Vietnam: ["Ha Long", "Phu Quoc", "Da Nang", "Hoi An"],
  Thailand: ["Phi Phi", "Krabi", "Phuket"],
  "Sri Lanka": ["Ella", "Mirissa", "Galle"],
};
const ADD_NIGHTS = { "Gili Trawangan": [1, 2], "Nusa Penida": [1, 2], "Ha Long": [1], "Phi Phi": [2, 1] };
const ADD_AFTER = { "Gili Trawangan": "Nusa Penida", "Ha Long": "Hanoi", "Phi Phi": "Krabi" };
// A place that only makes sense from another one: the bay cruise leaves
// from Hanoi.
const ADD_NEEDS = { "Ha Long": "Hanoi" };
const ADD_WHY = {
  "Gili Trawangan": "Turtles, no cars and sunsets. Nearly half our Bali trips stop here.",
  "Nusa Penida": "Cliffs and manta rays. Nearly half our Bali trips stop here.",
  "Ha Long": "A night on the bay. Most of our Hanoi trips add it.",
  "Phi Phi": "Maya Bay and island hops. On most of our Krabi and Phuket trips.",
};

// k nights taken from the longest stays, one at a time (the later one on a
// tie, usually the beach end), never leaving a stay under two nights. Null
// when there is not enough to give.
function take(route, k) {
  const out = route.map((r) => ({ ...r }));
  for (let t = 0; t < k; t += 1) {
    let i = -1;
    out.forEach((r, j) => { if (r.n > 2 && (i < 0 || r.n >= out[i].n)) i = j; });
    if (i < 0) return null;
    out[i].n -= 1;
  }
  return out;
}

const areaOf = (dest, city) => (destAreas[dest] || []).find((a) => a.city === city);
const line = (route) => route.map((r) => `${r.city} ${r.n}N`).join(" → ");
const listOf = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

// A photo for a town, never the swing or the Handara gate (we tell people to
// skip both).
function photoFor(dest, city, k) {
  const ok = (u) => u && !/swing|handara/i.test(u);
  // The town's own photo on the first card; the cards after it take others,
  // so a row is not one picture three times.
  const own = areaImg(dest, city, k);
  const pool = (destData[dest]?.actImgs || []).filter((u) => ok(u) && u !== own);
  if (ok(own) && (k === 0 || !pool.length)) return own;
  return pool[k % (pool.length || 1)] || own || destData[dest]?.hero;
}

// The rows for a trip, each with up to three routes. A row with nothing to
// offer is left out.
export function betterRows(dest, route) {
  const total = routeNights(route);
  const have = new Set(route.map((r) => r.city));
  const rows = [];

  // More relaxed: first a second night on a one-night stop (a one-night
  // island is mostly boats), taken from the longest stay; then one stop
  // fewer, its nights shared out. The longest stay is the heart of the trip,
  // so it is never the one dropped; short stops go first, middle before end.
  if (route.length >= 2) {
    const cards = [];
    route.forEach((r, k) => {
      if (r.n !== 1) return;
      const next = take(route, 1);
      if (!next) return;
      next[k].n += 1;
      cards.push({ route: next, img: photoFor(dest, r.city, cards.length), why: `Two nights on ${r.city}, so it is not all boats. Same length of trip.` });
    });
    // Only on trips of three stops or more (two stops less one is a single
    // town, not a slower trip), and never one of the longest stays.
    const maxN = Math.max(...route.map((r) => r.n));
    const mid = (k) => (k > 0 && k < route.length - 1 ? 0 : 1);
    route.map((_, k) => k).filter((k) => route.length >= 3 && route[k].n < maxN)
      .sort((a, b) => route[a].n - route[b].n || mid(a) - mid(b))
      .forEach((k) => {
        const next = respread(route.filter((_, j) => j !== k), total);
        const gain = next.filter((r) => r.n > (route.find((x) => x.city === r.city)?.n || 0)).map((r) => r.city);
        cards.push({
          route: next,
          img: photoFor(dest, gain[0] || next[0].city, cards.length),
          why: `One hotel change fewer. More time in ${listOf((gain.length ? gain : next.map((r) => r.city)).slice(0, 2))}.`,
        });
      });
    if (cards.length) rows.push({ key: "relaxed", label: "Make it more relaxed", Icon: Leaf, cards: cards.slice(0, 3) });
  }

  // A place the trip does not visit yet, put where our trips put it. Where
  // we know what people add, only those; a trip that has them all gets no row.
  const pool = ADD_FIRST[dest] || (destAreas[dest] || []).map((a) => a.city);
  const place = pool.find((c) => !have.has(c) && areaOf(dest, c) && (!ADD_NEEDS[c] || have.has(ADD_NEEDS[c])));
  if (place) {
    const area = areaOf(dest, place);
    const after = route.findIndex((r) => r.city === ADD_AFTER[place]);
    // After its usual neighbour; else before the last stop; on a one-stop
    // trip, first (the stop there is the beach end).
    const at = after >= 0 ? after + 1 : route.length >= 2 ? route.length - 1 : 0;
    const put = (r, n) => [...r.slice(0, at), { city: place, n }, ...r.slice(at)];
    const options = [];
    (ADD_NIGHTS[place] || [Math.min(2, area.n || 2)]).forEach((n) => {
      const room = take(route, n);
      if (room) options.push(put(room, n)); // same length, nights from the longest stays
      options.push(put(route, n)); // n nights longer, nothing else moves
    });
    const seen = new Set();
    const cards = options.filter((r) => { const k = line(r); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 3)
      .map((r, k) => ({
        route: r,
        img: photoFor(dest, place, k),
        why: ADD_WHY[place] || `${area.tag || place}. Often added in ${dest}.`,
      }));
    rows.push({ key: "place", label: `Add ${place}`, place, Icon: MapPin, cards });
  }

  // One more night in one of the towns already on the trip.
  const cards = route.map((r, k) => {
    const next = route.map((x, j) => (j === k ? { ...x, n: x.n + 1 } : x));
    const tag = areaOf(dest, r.city)?.tag;
    return {
      route: next,
      img: photoFor(dest, r.city, k + 2),
      why: `${tag ? `${tag}. ` : ""}One more night, same hotel.`,
    };
  }).slice(0, 3);
  rows.push({ key: "night", label: "Stay one more night", Icon: Moon, cards });

  return rows;
}

// ─── While the ideas load ───
//
// The ideas take 20 to 30 seconds to come back. All three rows start looking
// as soon as the page opens, so a row someone gets to late is often ready.
// A closed row that is still looking shows three small dots; once ready, how
// many ideas it has. An open row that is still looking shows a card-sized
// panel: a small picture of what the row does to the trip, a line saying
// what we are checking (it changes every few seconds), and a bar that slows
// as it nears the end but never says done until it is. Cards then come in
// one after another.

const EXPECT = 25000; // what the bar is paced for
const SLOW = 32000; // after this we say it is taking longer
const STEP = 4000; // each status line stays this long

function statusLines(kind, route, place) {
  const first = route[0]?.city;
  const last = route[route.length - 1]?.city;
  const done = "Putting your routes together";
  if (kind === "relaxed") {
    return ["Looking at trips with fewer hotel changes", `Checking more nights in ${last}`, `Checking hotels in ${first}`, "Sharing out the nights", done];
  }
  if (kind === "place") {
    return [`Finding the best spot for ${place}`, `Checking transfers to ${place}`, `Checking hotels in ${place}`, "Balancing the nights", done];
  }
  return ["Finding where a night more fits best", "Checking your hotels for one more night", "Checking prices for the extra night", done];
}

const short = (s = "", n = 11) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const STOP = { r: 6, fill: "#fff", stroke: C.head, strokeWidth: 2 };
const LABEL = { fontSize: 10.5, fontWeight: 600, fill: C.sub, textAnchor: "middle", fontFamily: "inherit" };
const MOON = "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z";

// The little picture for each row: 260 by 64, the route along the middle.
function RouteAnim({ kind, route, place }) {
  const a = route[0]?.city;
  const z = route[route.length - 1]?.city;
  const m = route.length > 2 ? route[Math.floor(route.length / 2)].city : route[1]?.city || "";
  const rail = <line x1="30" y1="30" x2="230" y2="30" stroke={C.div} strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />;
  const trav = <circle className="bt-trav" cx="30" cy="30" r="3.5" fill={GOLD} />;
  return (
    <svg className="bt-anim" viewBox="0 0 260 64" width="260" height="64" aria-hidden style={{ display: "block", maxWidth: "100%", overflow: "visible" }}>
      {rail}
      {kind === "relaxed" && (
        <>
          {trav}
          <circle className="bt-r-end" cx="30" cy="30" {...STOP} />
          <circle className="bt-r-end" cx="230" cy="30" {...STOP} />
          <circle className="bt-r-mid" cx="130" cy="30" {...STOP} />
          <text className="bt-r-plus" x="30" y="14" {...LABEL} fill={GOLD} fontWeight="700">+1N</text>
          <text className="bt-r-plus" x="230" y="14" {...LABEL} fill={GOLD} fontWeight="700">+1N</text>
          <text x="30" y="56" {...LABEL}>{short(a)}</text>
          <text className="bt-r-midlabel" x="130" y="56" {...LABEL}>{short(m)}</text>
          <text x="230" y="56" {...LABEL}>{short(z)}</text>
        </>
      )}
      {kind === "place" && (
        <>
          {trav}
          <circle cx="30" cy="30" {...STOP} />
          <circle cx="230" cy="30" {...STOP} />
          <circle className="bt-p-ring" cx="130" cy="30" r="8" fill="none" stroke={GOLD} strokeWidth="2" />
          <g transform="translate(119 6)">
            <g className="bt-p-pin">
              <path d="M11 24s8-7.2 8-13.5a8 8 0 1 0-16 0C3 16.8 11 24 11 24Z" fill={GOLD} />
              <circle cx="11" cy="10.5" r="3" fill="#fff" />
            </g>
          </g>
          <text x="30" y="56" {...LABEL}>{short(a)}</text>
          <text className="bt-p-label" x="130" y="56" {...LABEL} fill={C.head} fontWeight="700">{short(place, 16)}</text>
          <text x="230" y="56" {...LABEL}>{short(z)}</text>
        </>
      )}
      {kind === "night" && (() => {
        const stops = route.slice(0, 3);
        const xs = stops.length === 1 ? [130] : stops.length === 2 ? [30, 230] : [30, 130, 230];
        const dur = 6 / stops.length;
        return stops.map((r, k) => (
          <g key={r.city}>
            <circle className="bt-n-stop" cx={xs[k]} cy="30" {...STOP} style={{ animationDuration: `${6}s`, animationDelay: `${k * dur}s` }} />
            <g transform={`translate(${xs[k] - 8} 0) scale(0.68)`}>
              <path className="bt-n-moon" d={MOON} fill={GOLD} style={{ animationDelay: `${k * dur}s` }} />
            </g>
            <text x={xs[k]} y="56" {...LABEL}>{short(r.city)}</text>
          </g>
        ));
      })()}
    </svg>
  );
}

// Seconds spent, whether it is slow, how far the bar is, and the status line.
function useLoadClock(startedAt, kind, route, place) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const lines = statusLines(kind, route, place);
  const spent = Math.max(0, now - startedAt);
  const slow = spent > SLOW;
  const msg = slow ? "Taking a little longer than usual" : lines[Math.min(lines.length - 1, Math.floor(spent / STEP))];
  // Quick at first, slower as it goes, never past 92% on its own.
  const pct = Math.min(92, 100 * (1 - Math.exp(-spent / (EXPECT / 2.2))));
  const sub = slow ? "Still looking. Feel free to keep scrolling." : "Usually takes about 20 seconds. Feel free to scroll on.";
  return { msg, sub, pct, slow };
}

function Bar({ pct, color = GOLD, track = "#FFF4DE" }) {
  return (
    <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: track }}>
      <span style={{ display: "block", height: "100%", width: `${pct}%`, background: color, borderRadius: "0 2px 2px 0", transition: "width 0.25s linear" }} />
    </span>
  );
}

// The white, card-sized panel most looks sit in. bleed: the picture runs to
// the edges at the top, the words under it.
function Shell({ clock, bleed, children }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "relative", width: "100%", height: 150, boxSizing: "border-box", borderRadius: 14,
        border: `1px solid ${C.div}`, background: "#fff", overflow: "hidden",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: bleed ? "flex-start" : "center",
        padding: bleed ? 0 : "6px 14px 10px",
      }}
    >
      {children}
      <div style={{ width: "100%", padding: bleed ? "9px 14px 0" : 0, boxSizing: "border-box", textAlign: "center" }}>
        <p key={clock.msg} className="bt-msg" style={{
          margin: bleed ? 0 : "10px 0 0", fontSize: 13.5, fontWeight: 600, color: C.head,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>{clock.msg}</p>
        <p style={{ margin: "3px 0 0", fontSize: 12, color: C.sub }}>{clock.sub}</p>
      </div>
      <Bar pct={clock.pct} />
    </div>
  );
}

// ── B. Map path: the route draws itself across map paper, a dot travels it
// and the pins pop in.
const MAP_D = "M28 60 C 70 22, 118 24, 150 46 S 232 70, 272 34";
const MAP_PTS = [[28, 60], [150, 46], [272, 34]];
function Pin({ x, y, gold, cls, delay }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={cls} style={{ animationDelay: delay, transformOrigin: "50% 100%" }}>
        <path d="M0 0 C -1 -4 -7 -7 -7 -12 A 7 7 0 1 1 7 -12 C 7 -7 1 -4 0 0Z" fill={gold ? GOLD : C.head} />
        <circle cx="0" cy="-12" r="2.6" fill="#fff" />
      </g>
    </g>
  );
}
function MapAnim({ kind, route, place }) {
  const names = kind === "place"
    ? [route[0]?.city, place, route[route.length - 1]?.city]
    : [route[0]?.city, route.length > 2 ? route[Math.floor(route.length / 2)].city : route[1]?.city, route[route.length - 1]?.city];
  return (
    <svg className="bt-anim" viewBox="0 0 300 84" width="100%" height="84" aria-hidden style={{ display: "block", overflow: "visible" }}>
      <defs>
        <pattern id="bt-paper" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#E3E6EE" />
        </pattern>
      </defs>
      <rect x="-20" y="-6" width="340" height="96" fill="url(#bt-paper)" />
      <path d={MAP_D} fill="none" stroke={C.div} strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" />
      <path className="bt-m-draw" d={MAP_D} pathLength="100" fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
      <circle r="6" fill={GOLD} stroke="#fff" strokeWidth="2.5">
        <animateMotion dur="4.8s" repeatCount="indefinite" path={MAP_D} keyPoints="0;1;1" keyTimes="0;0.45;1" calcMode="linear" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.45;0.55;0.98;1" dur="4.8s" repeatCount="indefinite" />
      </circle>
      {MAP_PTS.map(([x, y], k) => (
        <g key={k}>
          <Pin x={x} y={y - 2} gold={kind === "place" && k === 1}
            cls={kind === "relaxed" && k === 1 ? "bt-m-pin bt-m-gone" : "bt-m-pin"} delay={`${k * 0.7}s`} />
          {kind === "relaxed" && k !== 1 && <text className="bt-r-plus" x={x} y={y - 24} {...LABEL} fill={GOLD} fontWeight="700">+1N</text>}
          {kind === "night" && (
            <g transform={`translate(${x + 5} ${y - 30}) scale(0.55)`}>
              <path className="bt-n-moon" d={MOON} fill={GOLD} style={{ animationDelay: `${k * 2}s` }} />
            </g>
          )}
          <text x={x} y={y + 13} {...LABEL} stroke="#fff" strokeWidth="3" paintOrder="stroke" strokeLinejoin="round" fill={kind === "place" && k === 1 ? C.head : C.sub} fontWeight={kind === "place" && k === 1 ? 700 : 600}
            className={kind === "relaxed" && k === 1 ? "bt-r-midlabel" : undefined}>{short(names[k], kind === "place" && k === 1 ? 16 : 11)}</text>
        </g>
      ))}
    </svg>
  );
}

// ── C. Little scenes: a sunset for a slower trip, a boat sailing to an
// island for a new place, a moon over the sea for one more night.
const WAVE = "M0 8 Q 20 0 40 8 T 80 8 T 120 8 T 160 8 T 200 8 T 240 8 T 280 8 T 320 8 T 360 8 T 400 8 T 440 8 T 480 8 T 520 8 T 560 8 T 600 8 T 640 8 V 30 H 0 Z";
function Waves({ y, back, front }) {
  return (
    <>
      <g transform={`translate(0 ${y})`}><path className="bt-s-wave2" d={WAVE} fill={back} /></g>
      <g transform={`translate(0 ${y + 6})`}><path className="bt-s-wave" d={WAVE} fill={front} /></g>
    </>
  );
}
function SceneAnim({ kind }) {
  const id = `bt-sky-${kind}`;
  const sky = { relaxed: ["#FFB98C", "#FFE8C9"], place: ["#BFE2FF", "#F1F9FF"], night: ["#1B2457", "#3F4C91"] }[kind];
  return (
    <svg className="bt-anim" viewBox="0 0 320 86" width="100%" height="86" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ display: "block", flex: "none" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="86" fill={`url(#${id})`} />
      {kind === "relaxed" && (
        <>
          <circle className="bt-s-glow" cx="160" cy="54" r="30" fill="#FFD27A" opacity="0.35" />
          <circle className="bt-s-sun" cx="160" cy="54" r="17" fill="#FF8A3D" />
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(0 ${16 + k * 12})`}>
              <path className="bt-s-bird" d="M0 0 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#5A3A2E" strokeWidth="1.6" strokeLinecap="round"
                style={{ animationDelay: `${k * -4.5}s` }} />
            </g>
          ))}
          <Waves y={58} back="#6B8FD0" front="#4A6FB5" />
          {[0, 1, 2].map((k) => <rect key={k} className="bt-s-glint" x={146 + k * 6 - (k === 1 ? 6 : 0)} y={68 + k * 5} width={28 - k * 8} height="2" rx="1" fill="#FFD27A" style={{ animationDelay: `${k * 0.4}s` }} />)}
        </>
      )}
      {kind === "place" && (
        <>
          {[0, 1].map((k) => (
            <g key={k} className="bt-s-cloud" style={{ animationDelay: `${k * -7}s` }}>
              <ellipse cx={40 + k * 120} cy={18 + k * 8} rx="18" ry="6" fill="#fff" />
              <ellipse cx={52 + k * 120} cy={14 + k * 8} rx="11" ry="6" fill="#fff" />
            </g>
          ))}
          <path d="M228 64 Q 262 34 300 64 Z" fill="#F2D59B" />
          <path d="M262 46 Q 266 32 258 20" fill="none" stroke="#8A5A3B" strokeWidth="2.4" strokeLinecap="round" />
          <g className="bt-s-leaf" style={{ transformBox: "view-box", transformOrigin: "258px 20px" }}>
            {["M258 20 q -12 -4 -18 6", "M258 20 q 12 -6 18 4", "M258 20 q -4 -10 -14 -10", "M258 20 q 8 -10 16 -8"].map((d) => (
              <path key={d} d={d} fill="none" stroke="#3E9C6C" strokeWidth="3" strokeLinecap="round" />
            ))}
          </g>
          <Waves y={58} back="#7CC3EC" front="#4FA3D9" />
          <g transform="translate(0 61)"><g className="bt-s-boat">
            <g className="bt-s-bob">
              <path d="M0 0 H 26 L 21 7 H 5 Z" fill="#fff" stroke={C.head} strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M12 -1 V -22 L 24 -3 Z" fill="#fff" stroke={C.head} strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M12 -10 L 18.5 -10 L 21 -6 H 12 Z" fill={GOLD} />
            </g>
          </g></g>
        </>
      )}
      {kind === "night" && (
        <>
          {[[30, 14], [70, 30], [104, 10], [140, 24], [190, 12], [214, 36], [262, 54], [292, 20], [52, 46], [168, 40]].map(([x, y], k) => (
            <circle key={k} className="bt-s-star" cx={x} cy={y} r={k % 3 ? 1.1 : 1.6} fill="#fff" style={{ animationDelay: `${(k * 0.37) % 2.4}s` }} />
          ))}
          <g className="bt-s-moon">
            <circle cx="240" cy="30" r="22" fill="#FFF4D6" opacity="0.14" />
            <circle cx="240" cy="30" r="13" fill="#FFF4D6" />
            <circle cx="235" cy="27" r="2.4" fill="#EFE0B8" />
            <circle cx="244" cy="34" r="1.6" fill="#EFE0B8" />
          </g>
          <Waves y={60} back="#2C3A7C" front="#212C63" />
          {[0, 1, 2].map((k) => <rect key={k} className="bt-s-glint" x={228 + (k === 1 ? -4 : 0)} y={70 + k * 5} width={24 - k * 6} height="2" rx="1" fill="#FFF4D6" style={{ animationDelay: `${k * 0.5}s` }} />)}
        </>
      )}
    </svg>
  );
}

// ── E. Card shuffle: three small photo cards flip through, front to back,
// like someone leafing through options. Words beside them.
function DealPanel({ clock, imgs }) {
  return (
    <div role="status" aria-live="polite" style={{
      position: "relative", width: "100%", height: 150, boxSizing: "border-box", borderRadius: 14,
      border: `1px solid ${C.div}`, background: "#fff", overflow: "hidden", display: "flex", alignItems: "center", gap: 16, padding: "0 16px 0 22px",
    }}>
      <div className="bt-anim" style={{ position: "relative", width: 96, height: 108, flex: "none" }}>
        {[0, 1, 2].map((k) => (
          <div key={k} className="bt-deal" style={{
            position: "absolute", left: 10, top: 6, width: 72, height: 96, borderRadius: 10, overflow: "hidden",
            boxShadow: "0 6px 16px rgba(24,30,76,0.22)", background: C.bg, animationDelay: `${k * -1.3}s`,
          }}>
            <img src={imgs[k % imgs.length]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <span style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,30,76,0) 40%, rgba(24,30,76,0.8) 100%)" }} />
            <span style={{ position: "absolute", left: 7, right: 14, bottom: 15, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.9)" }} />
            <span style={{ position: "absolute", left: 7, right: 32, bottom: 8, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.6)" }} />
          </div>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p key={clock.msg} className="bt-msg" style={{ margin: 0, fontSize: 14, fontWeight: 700, lineHeight: 1.3, color: C.head }}>{clock.msg}</p>
        <p style={{ margin: "5px 0 0", fontSize: 12, lineHeight: 1.4, color: C.sub }}>{clock.sub}</p>
      </div>
      <Bar pct={clock.pct} />
    </div>
  );
}

// ── D. Photo reveal: the cards are already in their places, as blurred
// photos that slowly come into focus while we look, and land sharp.
export function PhotoLoading({ kind, route, place, startedAt, cards }) {
  const clock = useLoadClock(startedAt, kind, route, place);
  const blur = 4 + 14 * (1 - clock.pct / 92);
  return (
    <div role="status" aria-live="polite" className="hide-scrollbar" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "2px 16px 16px" }}>
      {cards.slice(0, 3).map((c, k) => (
        <div key={k} style={{ position: "relative", flex: "none", width: 248, height: 150, borderRadius: 14, overflow: "hidden", background: C.bg }}>
          <img src={c.img} alt="" className={`ken-burns${k ? `-${k + 1}` : ""}`} style={{
            position: "absolute", inset: -14, width: "calc(100% + 28px)", height: "calc(100% + 28px)", objectFit: "cover",
            filter: `blur(${blur}px) saturate(1.2) brightness(1.08)`, transition: "filter 0.6s linear",
          }} />
          <span style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,30,76,0) 35%, rgba(24,30,76,0.62) 100%)" }} />
          {k === 0 ? (
            <span style={{ position: "absolute", left: 12, right: 12, bottom: 14, color: "#fff" }}>
              <span key={clock.msg} className="bt-msg" style={{ display: "block", fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>{clock.msg}</span>
              <span style={{ display: "block", marginTop: 3, fontSize: 12, opacity: 0.9 }}>{clock.slow ? "Still looking" : "About 20 seconds"}</span>
            </span>
          ) : (
            <span style={{ position: "absolute", left: 12, bottom: 16, display: "flex", flexDirection: "column", gap: 6, width: "60%" }}>
              <span className="bt-breathe" style={{ height: 9, borderRadius: 5, background: "rgba(255,255,255,0.75)", animationDelay: `${k * 0.3}s` }} />
              <span className="bt-breathe" style={{ height: 7, width: "45%", borderRadius: 4, background: "rgba(255,255,255,0.5)", animationDelay: `${k * 0.3 + 0.2}s` }} />
            </span>
          )}
          {k === 0 && <Bar pct={clock.pct} color="#fff" track="rgba(255,255,255,0.25)" />}
        </div>
      ))}
    </div>
  );
}

// The looks, for the options page and ?btlook= on a trip.
export const LOOKS = [
  { key: "route", name: "Route line", about: "A simple line of stops that changes the way the row changes the trip." },
  { key: "map", name: "Map path", about: "The route draws itself across map paper, a dot travels it and pins pop in." },
  { key: "scene", name: "Little scenes", about: "A sunset for a slower trip, a boat sailing to an island, a moon over the sea." },
  { key: "photo", name: "Photo reveal", about: "The cards sit in place as blurred photos that come into focus, then land sharp." },
  { key: "deal", name: "Card shuffle", about: "Three small photo cards flip through, like leafing through options." },
];

function LoadingPanel({ look = "deal", kind, route, place, startedAt, cards, pics }) {
  const clock = useLoadClock(startedAt, kind, route, place);
  if (look === "map") return <Shell clock={clock}><MapAnim kind={kind} route={route} place={place} /></Shell>;
  if (look === "scene") return <Shell clock={clock} bleed><SceneAnim kind={kind} /></Shell>;
  if (look === "deal") return <DealPanel clock={clock} imgs={pics || cards.map((c) => c.img)} />;
  return <Shell clock={clock}><RouteAnim kind={kind} route={route} place={place} /></Shell>;
}

function FailedPanel({ onRetry }) {
  return (
    <div style={{
      width: "100%", height: 150, boxSizing: "border-box", borderRadius: 14, border: `1px solid ${C.div}`, background: "#fff",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 18px", textAlign: "center",
    }}>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: C.head }}>We couldn't load these ideas</p>
      <p style={{ margin: "4px 0 12px", fontSize: 12.5, color: C.sub }}>Your trip is fine. This is only the suggestions.</p>
      <button
        type="button"
        onClick={onRetry}
        style={{
          padding: "8px 18px", borderRadius: 10, border: `1px solid ${C.div}`, background: "#fff",
          fontSize: 13.5, fontWeight: 600, color: C.head, cursor: "pointer", fontFamily: "inherit",
        }}
      >Try again</button>
    </div>
  );
}

function Dots() {
  return (
    <span aria-label="Loading" style={{ display: "inline-flex", gap: 3, alignItems: "center", marginRight: 2 }}>
      {[0, 1, 2].map((k) => (
        <span key={k} className="bt-dot" style={{ width: 5, height: 5, borderRadius: "50%", background: GOLD, animationDelay: `${k * 0.15}s` }} />
      ))}
    </span>
  );
}

// When each row comes back, as a share of the wait: the rows are fetched
// side by side and do not all land at once.
const LAND = { night: 0.62, place: 0.8, relaxed: 1 };

// loadMs: how long the ideas take (prototype only; none means they are
// there at once). failKey: a row key, or "all", that fails the first time.
// cacheKey: once every row of a trip has come back, they are kept for the
// visit, so going back to the trip shows them at once.
function useRowLoads(keys, loadMs, failKey, cacheKey) {
  const [wait] = useState(() => {
    try { if (cacheKey && sessionStorage.getItem(cacheKey)) return null; } catch { /* private window */ }
    return loadMs;
  });
  const [load, setLoad] = useState(() => Object.fromEntries(keys.map((k) => [k, wait ? { state: "loading", at: Date.now() } : { state: "ready" }])));
  const timers = useRef([]);
  const after = (key, ms, fail) => {
    timers.current.push(setTimeout(() => {
      setLoad((l) => ({ ...l, [key]: { state: fail ? "failed" : "ready", landed: true } }));
    }, ms));
  };
  useEffect(() => {
    if (!wait) return undefined;
    keys.forEach((k) => after(k, wait * (LAND[k] || 1), failKey === k || failKey === "all"));
    return () => timers.current.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const allIn = Object.values(load).every((l) => l.state === "ready");
  useEffect(() => {
    if (!allIn || !wait || !cacheKey) return;
    try { sessionStorage.setItem(cacheKey, "1"); } catch { /* private window */ }
  }, [allIn]); // eslint-disable-line react-hooks/exhaustive-deps
  const retry = (key) => {
    setLoad((l) => ({ ...l, [key]: { state: "loading", at: Date.now() } }));
    after(key, Math.max(3000, (wait || loadMs || 0) * 0.35), false); // the second try works
  };
  return [load, retry];
}

// Three different photos for the card shuffle: the row's own, then others
// from the country.
function shufflePics(dest, cards) {
  const ok = (u) => u && !/swing|handara/i.test(u);
  const all = [...cards.map((c) => c.img), ...(destData[dest]?.actImgs || [])].filter(ok);
  return [...new Set(all)].slice(0, 3);
}

function RouteCard({ card, onPick }) {
  const [why, setWhy] = useState(false);
  const nights = routeNights(card.route);
  const long = card.route.length > 4;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onPick(card)}
      onKeyDown={(e) => { if (e.key === "Enter") onPick(card); }}
      aria-label={`${line(card.route)}, ${nights} nights`}
      style={{
        position: "relative", flex: "none", width: 248, height: 150, borderRadius: 14, overflow: "hidden",
        cursor: "pointer", scrollSnapAlign: "start", background: C.bg,
      }}
    >
      <img src={card.img} alt="" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <span style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,30,76,0) 30%, rgba(24,30,76,0.85) 100%)" }} />
      <button
        type="button"
        aria-label={why ? "Hide why we suggest this" : "Why we suggest this"}
        aria-expanded={why}
        onClick={(e) => { e.stopPropagation(); setWhy((v) => !v); }}
        style={{
          position: "absolute", top: 8, right: 8, zIndex: 2, width: 28, height: 28, borderRadius: "50%",
          // Just the icon, white, with the photo-icon shadow so it reads on
          // any picture. The 28px box is only the tap target.
          border: "none", background: "none", display: "grid", placeItems: "center", cursor: "pointer", padding: 0,
          filter: PHOTO_HEART_SHADOW,
        }}
      >
        {why ? <XIcon size={18} color="#fff" strokeWidth={2.4} /> : <Info size={19} color="#fff" strokeWidth={2.2} />}
      </button>
      <span style={{ position: "absolute", left: 12, right: 12, bottom: 10, color: "#fff" }}>
        {/* A long trip's route runs smaller and stops at four lines; the
            confirm carries it in full. */}
        <span style={{
          display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: long ? 4 : 3, overflow: "hidden",
          fontSize: long ? 12.5 : 14.5, fontWeight: 700, lineHeight: 1.3,
        }}>{line(card.route)}</span>
        <span style={{ display: "block", marginTop: 3, fontSize: 12.5, opacity: 0.9 }}>{nights} nights</span>
      </span>
      {/* Why: two short lines on glass under the i, leaving the route in
          view at the foot of the card. */}
      {why && (
        <span
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "absolute", left: 8, right: 8, top: 42, zIndex: 1, borderRadius: 10, ...GLASS,
            padding: "6px 10px", boxSizing: "border-box", cursor: "default",
            fontSize: 11.5, fontWeight: 500, lineHeight: 1.35, color: "#fff",
            display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden",
          }}
        >{card.why}</span>
      )}
    </div>
  );
}

export default function BetterTrip({ dest, route, onPick, loadMs = null, failKey = null, look = "deal", initialOpen = null, cacheKey = null }) {
  const rows = betterRows(dest, route);
  const [open, setOpen] = useState(initialOpen || rows[0]?.key || null);
  const [load, retry] = useRowLoads(rows.map((r) => r.key), loadMs, failKey, cacheKey);
  if (!rows.length) return null;

  return (
    <section aria-label="People like you also tried" style={{ padding: "4px 0 2px" }}>
      <p style={{ margin: "0 0 12px", padding: "0 16px", fontSize: 17, fontWeight: 700, color: C.head }}>People like you also tried</p>
      {rows.map((r) => {
        const isOpen = open === r.key;
        const l = load[r.key] || { state: "ready" };
        return (
          <div key={r.key} style={{ borderTop: `1px solid ${C.div}` }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : r.key)}
              style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "14px 16px",
                border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left",
              }}
            >
              <r.Icon size={20} color={GOLD} strokeWidth={2} aria-hidden />
              <span style={{ flex: 1, fontSize: 15, fontWeight: 600, color: C.head }}>{r.label}</span>
              {/* A closed row says how it is getting on. */}
              {!isOpen && l.state === "loading" && <Dots />}
              {!isOpen && l.state === "ready" && l.landed && (
                <span className="bt-msg" style={{ fontSize: 12.5, color: C.sub }}>{r.cards.length} {r.cards.length === 1 ? "idea" : "ideas"}</span>
              )}
              {!isOpen && l.state === "failed" && <span style={{ fontSize: 12.5, color: C.sub }}>Couldn't load</span>}
              {isOpen ? <ChevronUp size={18} color={C.sub} /> : <ChevronDown size={18} color={C.sub} />}
            </button>
            {isOpen && l.state === "loading" && look === "photo" && (
              <PhotoLoading kind={r.key} route={route} place={r.place} startedAt={l.at} cards={r.cards} />
            )}
            {isOpen && l.state === "loading" && look !== "photo" && (
              <div style={{ padding: "2px 16px 16px" }}>
                <LoadingPanel look={look} kind={r.key} route={route} place={r.place} startedAt={l.at} cards={r.cards} pics={shufflePics(dest, r.cards)} />
              </div>
            )}
            {isOpen && l.state === "failed" && (
              <div style={{ padding: "2px 16px 16px" }}>
                <FailedPanel onRetry={() => retry(r.key)} />
              </div>
            )}
            {isOpen && l.state === "ready" && (
              <div
                className="hide-scrollbar"
                style={{ display: "flex", gap: 12, overflowX: "auto", scrollSnapType: "x mandatory", padding: "2px 16px 16px", scrollPaddingLeft: 16 }}
              >
                {r.cards.map((c, k) => (
                  <div key={line(c.route)} className={l.landed ? "bt-card-in" : undefined} style={{ flex: "none", display: "flex", scrollSnapAlign: "start", animationDelay: `${k * 110}ms` }}>
                    <RouteCard card={c} onPick={onPick} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <p style={{ margin: 0, padding: "12px 16px 0", borderTop: `1px solid ${C.div}`, fontSize: 12.5, lineHeight: 1.45, color: C.sub }}>
        Picking one makes a new itinerary, saved in your plans next to this one. You can review it anytime. Nothing is booked yet.
      </p>
    </section>
  );
}

// Asks before anything is made. The trip on screen stays as it is.
export function BetterTripConfirm({ from, to, frameStyle, onConfirm, onClose }) {
  return (
    <div style={{ ...frameStyle, zIndex: 160, display: "flex", alignItems: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div role="dialog" aria-label="Create a new itinerary?" style={{
        position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0",
        padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)",
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 14px" }}>Create a new itinerary?</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
          <div style={{ borderRadius: 12, border: `1px solid ${C.div}`, padding: "10px 12px" }}>
            <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: 600, color: C.sub }}>This itinerary, kept as it is</p>
            <p style={{ margin: 0, fontSize: 14, color: C.head, lineHeight: "19px" }}>{line(from)}</p>
          </div>
          <div style={{ borderRadius: 12, border: `1px solid ${C.div}`, padding: "10px 12px" }}>
            <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: 600, color: C.sub }}>New itinerary</p>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.head, lineHeight: "19px" }}>{line(to)} · {routeNights(to)} nights</p>
          </div>
        </div>

        <p style={{ margin: "0 0 16px", fontSize: 13.5, lineHeight: 1.5, color: C.sub }}>
          We build it with new hotels, day plans and prices, and save it in your plans. You can review either one anytime. <b style={{ color: C.head }}>Nothing is booked yet.</b>
        </p>

        <button onClick={onConfirm} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
          Create new itinerary
        </button>
        <button onClick={onClose} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Not now
        </button>
      </div>
    </div>
  );
}
