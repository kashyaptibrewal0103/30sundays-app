import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import { ArrowLeft, ArrowRight, Check, Pencil } from "lucide-react";
import { C } from "../../data";
import { cityCoords, areaImg } from "../../data/buildData";
import { PINK, inr, NightsBar, Stats, Highlights } from "./shared";

// ─── Look A: the route on the map ───
//
// What differs between two trips is where they go, and the fastest way to say
// where is to draw it. This is the pattern maps apps use for route
// alternatives: every route on the map at once, the picked one drawn strong
// and the other faint, a short row of choices under it, and the detail of
// whichever is picked. One button at the foot acts on the pick.
//
// Their own cities is the third choice in the same row, not a footnote. Pick
// it and the map shows every city they could choose from.

const pt = (city) => { const c = cityCoords[city]; return c ? [c.lat, c.lng] : null; };

function Fit({ points, sig }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 8);
    else if (points.length > 1) map.fitBounds(points, { paddingTopLeft: [70, 66], paddingBottomRight: [70, 44] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  return null;
}

// `dx` slides a pin sideways on the screen, in pixels. Two stops an hour apart
// sit on the same spot at country zoom, and a 3 hidden under a 4 reads as a
// trip with a stop missing, so a close pair is set side by side.
const numberPin = (n, dx = 0) => L.divIcon({
  className: "",
  html: `<div style="width:26px;height:26px;border-radius:50%;background:${PINK};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:800;font-family:inherit;">${n}</div>`,
  iconSize: [26, 26], iconAnchor: [13 - dx, 13],
});
// Which side each stop's pin and name go: the first of a close pair to the
// left, the second to the right, a stop on its own in the middle. "Close" is
// judged against how much ground the map is showing, so an island and a
// whole country both come out right.
function sides(points, shown) {
  const lat = shown.map((p) => p[0]);
  const lng = shown.map((p) => p[1]);
  const span = Math.max(Math.max(...lat) - Math.min(...lat), Math.max(...lng) - Math.min(...lng)) || 1;
  const near = (p, q) => !!p && !!q && Math.hypot(p[0] - q[0], p[1] - q[1]) < span * 0.14;
  return points.map((p, k) => {
    if (near(p, points[k + 1]) && !near(p, points[k - 1])) return -1;
    if (near(p, points[k - 1])) return 1;
    return 0;
  });
}
const dotPin = (strong, dx = 0) => L.divIcon({
  className: "",
  html: `<div style="width:${strong ? 16 : 12}px;height:${strong ? 16 : 12}px;border-radius:50%;background:${strong ? "#fff" : "#98A2B3"};border:${strong ? `3px solid ${PINK}` : "2px solid #fff"};box-shadow:0 1px 4px rgba(0,0,0,.3);"></div>`,
  iconSize: strong ? [16, 16] : [12, 12], iconAnchor: strong ? [8 - dx, 8] : [6, 6],
});

function RouteMap({ dest, sel, other, areas, own }) {
  const line = (o) => o.route.map((r) => pt(r.city)).filter(Boolean);
  const all = areas.map((x) => pt(x.city)).filter(Boolean);
  const fit = own ? all : [...line(sel), ...line(other)];
  const side = sides(line(sel), fit);
  const allSide = sides(all, all);
  return (
    <MapContainer
      center={fit[0] || [0, 0]} zoom={6} zoomSnap={0.1} style={{ height: "100%", width: "100%", background: "#aadaff" }}
      scrollWheelZoom={false} dragging={false} zoomControl={false} doubleClickZoom={false}
      touchZoom={false} boxZoom={false} keyboard={false} attributionControl={false}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit points={fit} sig={`${dest}|${own ? "own" : "trips"}`} />
      {own ? (
        areas.map((x, k) => {
          const p = pt(x.city);
          const sd = allSide[k] || 0;
          return p && (
            <Marker key={x.city} position={p} icon={dotPin(true, sd * 8)} interactive={false}>
              <Tooltip permanent direction={sd < 0 ? "left" : sd > 0 ? "right" : "top"} offset={sd ? [sd * 16, 0] : [0, -8]} className="route-tip">{x.city}</Tooltip>
            </Marker>
          );
        })
      ) : (
        <>
          {/* The trip not picked stays on the map, faint, so the two can be
              told apart by shape. */}
          <Polyline positions={line(other)} pathOptions={{ color: "#667085", weight: 2.5, dashArray: "5 7", opacity: 0.8 }} />
          {other.route.filter((r) => !sel.route.some((x) => x.city === r.city)).map((r) => {
            const p = pt(r.city);
            return p && (
              <Marker key={`o-${r.city}`} position={p} icon={dotPin(false)} interactive={false}>
                <Tooltip permanent direction="bottom" offset={[0, 6]} className="route-tip">{r.city}</Tooltip>
              </Marker>
            );
          })}
          <Polyline key={sel.key} positions={line(sel)} pathOptions={{ color: PINK, weight: 4, opacity: 0.95 }} />
          {sel.route.map((r, k) => {
            const p = pt(r.city);
            return p && (
              <Marker key={`s-${sel.key}-${r.city}`} position={p} icon={numberPin(k + 1, side[k] * 13)} interactive={false} zIndexOffset={500}>
                <Tooltip permanent direction={side[k] < 0 ? "left" : side[k] > 0 ? "right" : "top"} offset={side[k] ? [side[k] * 26, 0] : [0, -13]} className="route-tip">{r.city} · {r.n}N</Tooltip>
              </Marker>
            );
          })}
        </>
      )}
    </MapContainer>
  );
}

// One of the three choices under the map.
function Choice({ on, title, sub, onPick, testid }) {
  return (
    <button data-testid={testid} onClick={onPick} style={{
      flex: 1, minWidth: 0, textAlign: "left", padding: "9px 9px 9px 10px", borderRadius: 14, cursor: "pointer", fontFamily: "inherit",
      border: on ? `1.5px solid ${PINK}` : `1px solid ${C.div}`, background: C.white,
      boxShadow: on ? "0 6px 16px rgba(227,27,83,0.14)" : "none",
    }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 800, color: on ? PINK : C.head, whiteSpace: "nowrap", letterSpacing: "-0.1px" }}>{title}</span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginTop: 3 }}>
        <span style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{sub}</span>
        <span style={{
          width: 16, height: 16, borderRadius: "50%", display: "grid", placeItems: "center", flexShrink: 0,
          background: on ? PINK : C.white, border: on ? "none" : `1.5px solid ${C.icon}`,
        }}>
          {on && <Check size={10} color="#fff" strokeWidth={3.5} />}
        </span>
      </span>
    </button>
  );
}

export default function LookMap({ opt }) {
  const { a, b, areas, dest, lead, when, pax } = opt;
  const [pick, setPick] = useState("a"); // a | b | own
  const own = pick === "own";
  const sel = pick === "b" ? b : a;
  const other = pick === "b" ? a : b;

  return (
    <div data-testid="trip-options" data-look="map" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.white }}>
      {/* The map, with the way back and the trip's when and who floating on it. */}
      <div style={{ position: "relative", flex: "0 0 36%", minHeight: 230 }}>
        <RouteMap dest={dest} sel={sel} other={other} areas={areas} own={own} />
        <div style={{ position: "absolute", top: 12, left: 12, right: 12, zIndex: 500, display: "flex", alignItems: "center", gap: 8, pointerEvents: "none" }}>
          <button onClick={opt.back} aria-label="Back" style={{ pointerEvents: "auto", width: 38, height: 38, borderRadius: "50%", border: "none", background: C.white, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0, boxShadow: "0 2px 8px rgba(16,24,40,0.2)" }}>
            <ArrowLeft size={18} color={C.head} />
          </button>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.head, background: C.white, borderRadius: 999, padding: "8px 13px", boxShadow: "0 2px 8px rgba(16,24,40,0.2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {dest} · {when} · {pax} travellers
          </span>
        </div>
      </div>

      {/* The sheet over the map. */}
      <div className="hide-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch", marginTop: -18, position: "relative", zIndex: 600, background: C.white, borderRadius: "22px 22px 0 0", boxShadow: "0 -6px 20px rgba(16,24,40,0.10)", padding: "8px 16px 16px" }}>
        <div style={{ width: 38, height: 4, borderRadius: 99, background: C.div, margin: "0 auto 10px" }} />
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: C.head, letterSpacing: "-0.3px" }}>
          {lead ? `${lead}, pick your trip` : "Pick your trip"}
        </h1>
        <p style={{ margin: "2px 0 11px", fontSize: 12.5, color: C.sub }}>Same dates, three ways to spend them.</p>

        <div role="radiogroup" style={{ display: "flex", gap: 8 }}>
          <Choice testid="pick-a" on={pick === "a"} title={a.label} sub={inr(a.pp)} onPick={() => setPick("a")} />
          <Choice testid="pick-b" on={pick === "b"} title={b.label} sub={inr(b.pp)} onPick={() => setPick("b")} />
          <Choice testid="pick-own" on={own} title="Your own" sub="You choose" onPick={() => setPick("own")} />
        </div>

        {own ? (
          <div data-testid="own-panel" style={{ marginTop: 14 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.head }}>Build it from your own cities</p>
            <p style={{ margin: "3px 0 12px", fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>Pick the places you want. We set the order, the nights and the hotels.</p>
            <div className="hide-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>
              {areas.map((x, k) => (
                <div key={x.city} style={{ flex: "0 0 104px" }}>
                  <div style={{ height: 74, borderRadius: 12, background: `${C.bg} url(${areaImg(dest, x.city, k)}) center/cover no-repeat` }} />
                  <p style={{ margin: "5px 0 0", fontSize: 12, fontWeight: 700, color: C.head }}>{x.city}</p>
                  <p style={{ margin: 0, fontSize: 10.5, color: C.sub, lineHeight: "14px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{x.tag}</p>
                </div>
              ))}
            </div>
            <p style={{ margin: "12px 0 0", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.sub }}>
              <Pencil size={12} color={PINK} /> 2 short steps: cities, then activities.
            </p>
          </div>
        ) : (
          <div data-testid="trip-panel" key={sel.key} style={{ marginTop: 14 }}>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: C.head }}>
              <b>{sel.note}.</b> <span style={{ color: C.sub }}>{sel.bestFor}.</span>
            </p>
            <NightsBar o={sel} />
            <div style={{ height: 11 }} />
            <Stats o={sel} />
            <p style={{ margin: "12px 0 8px", fontSize: 11, fontWeight: 800, letterSpacing: 0.5, color: C.inact }}>HIGHLIGHTS</p>
            <Highlights o={sel} />
          </div>
        )}
      </div>

      {/* One button, for whichever is picked. */}
      <div style={{ flexShrink: 0, position: "relative", zIndex: 700, borderTop: `1px solid ${C.div}`, background: C.white, padding: "10px 16px calc(12px + env(safe-area-inset-bottom))", display: "flex", alignItems: "center", gap: 12 }}>
        {own ? (
          <button data-testid="choose-own-cities" onClick={opt.ownCities} style={cta(true)}>
            Choose my cities <ArrowRight size={16} />
          </button>
        ) : (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 7 }}>
                <span style={{ fontSize: 19, fontWeight: 800, color: C.head }}>{inr(sel.pp)}</span>
                {sel.less > 0 && <span style={{ fontSize: 10.5, fontWeight: 700, color: C.sText, background: C.sBg, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" }}>{inr(sel.less)} less</span>}
              </p>
              <p style={{ margin: 0, fontSize: 11, color: C.sub }}>per person, incl. taxes</p>
            </div>
            <button data-testid={`choose-option-${pick === "b" ? 2 : 1}`} onClick={() => opt.open(sel)} style={cta(false)}>
              Choose this trip <ArrowRight size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const cta = (wide) => ({
  flex: wide ? 1 : "0 0 auto", height: 50, padding: "0 20px", borderRadius: 14, border: "none", background: PINK, color: "#fff",
  fontSize: 15, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", boxShadow: "0 6px 16px rgba(227,27,83,0.28)",
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
});
