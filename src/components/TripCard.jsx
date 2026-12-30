import { Link } from "react-router-dom";
import { TrendingUp } from "lucide-react";
import { C } from "../data";
import SaveHeart from "./SaveHeart";
import { useWishlist } from "../data/wishlist";

// ─── One trip card, every trip row ───
//
// Every row of trips on a destination page is drawn by this card, so a change
// to it reaches every row at once. It takes a trip and a look:
//
//   <TripCard t={trip} />                   the plain card: photo, route, price, nights
//   <TripCard t={trip} who />               plus who booked it and when, on the photo
//   <TripCard t={trip} look="ranked" />     plus the rank and trips since May (Most booked)
//   <TripCard t={trip} look="offbeat" />    tall photo card for a hidden stop (Offbeat)
//   <TripCard t={trip} look="luxury" />     cream card naming the hotel at each stop (Luxury)
//
// A trip is { key, target, dest, img, legs: [{ city, n }], nights, price },
// plus who/when, rank/since, town/tag/line or hotels for the looks that use
// them. Every look has the same heart, top right on the photo: a white
// outline with no circle behind it, saved to the one wishlist.

const INK = C.ink;
const SUB = C.sub;
const MUTED = "#8A94A0";
export const GOLD = "#B07A1F";
export const GOLD_DK = "#8A5A12";
const MINT = "#7FD8C9";

// The wishlist keys a trip by its route and length, so two cards that go to
// the same catalogue trip still save on their own.
function TripHeart({ t, style }) {
  const { isSaved, toggle } = useWishlist();
  const route = t.legs.map((l) => `${l.n}N ${l.city}`).join(" · ");
  const id = `route:${t.legs.map((l) => `${l.city}${l.n}`).join(">")}`;
  return (
    <SaveHeart onPhoto saved={isSaved("trip", t.dest, id)} size={34} iconSize={20}
      onToggle={() => toggle("trip", t.dest, id, { name: `${t.dest} trip · ${t.nights}N`, img: t.img, sub: route, nights: t.nights, open: t.target })}
      style={{ position: "absolute", right: 6, top: 6, zIndex: 2, ...style }} />
  );
}

export function Stars({ n = 5, size = 12, color = GOLD }) {
  return (
    <span style={{ display: "inline-flex", gap: 1 }}>
      {[...Array(n)].map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fill={color} d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" /></svg>
      ))}
    </span>
  );
}

function LeafIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z" /><path d="M2 21c0-3 1.9-5.4 5.1-6" /></svg>;
}

// One line, always: the first two places, then "+2 cities". A place name
// keeps 8 characters at most, the last one an ellipsis ("Nusa Pe…"), which is
// what fits two places, their nights and "+2 cities" in a card.
const NAME_MAX = 8;
const clip = (s) => (s.length > NAME_MAX ? `${s.slice(0, NAME_MAX - 1).trimEnd()}…` : s);
export function TripRoute({ legs = [], size = 13, color = INK, soft = SUB, arrow = C.inact, all = false, full = false }) {
  const shown = all ? legs : legs.slice(0, 2);
  const rest = legs.length - shown.length;
  // Names are cut only when the line would not fit: short routes show in full,
  // and a long pair on the offbeat card gives way so "+1 city" stays.
  const chars = shown.reduce((n, l) => n + l.city.length, 0);
  const whole = full ? (all || rest === 0 || chars <= 21) : (shown.length === 1 || (rest === 0 && chars <= 21));
  return (
    <p style={{ margin: 0, fontSize: size, fontWeight: 700, color, lineHeight: "19px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", letterSpacing: "-0.2px" }}>
      {shown.map((l, i) => (
        <span key={`${l.city}${i}`} title={l.city}>
          {i > 0 && <span style={{ color: arrow, fontWeight: 500, margin: "0 4px" }}>→</span>}
          {whole ? l.city : clip(l.city)}<span style={{ fontWeight: 500, fontSize: 11.5, color: soft }}> {l.n}N</span>
        </span>
      ))}
      {rest > 0 && <span style={{ fontWeight: 600, fontSize: 12, color: soft }}> +{rest} {rest === 1 ? "city" : "cities"}</span>}
    </p>
  );
}

function PriceLine({ t }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
      <p style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: INK, letterSpacing: "-0.3px", whiteSpace: "nowrap" }}>
        ₹{t.price}<span style={{ color: SUB }}>*</span> <span style={{ fontSize: 10, fontWeight: 600, color: C.inact, letterSpacing: 0 }}>per person</span>
      </p>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: SUB, whiteSpace: "nowrap" }}>{t.nights} nights</span>
    </div>
  );
}

// Who booked it and when, on the photo with a live dot.
function WhoPill({ t }) {
  return (
    <span style={{
      position: "absolute", left: 11, bottom: 10, maxWidth: "calc(100% - 22px)", display: "inline-flex", alignItems: "center", gap: 7,
      background: "rgba(17,17,17,0.66)", borderRadius: 999, padding: "6px 12px 6px 9px", fontSize: 11.5, color: "rgba(255,255,255,0.86)",
      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
    }}>
      <span aria-hidden style={{ width: 9, height: 9, borderRadius: "50%", background: "#34D399", flexShrink: 0 }} />
      <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}><strong style={{ fontWeight: 800, color: "#fff" }}>{t.who}</strong> booked {t.when}</span>
    </span>
  );
}

// Most booked: the rank in large type, and how many trips the route sold since May.
function RankMarks({ t }) {
  return (
    <>
      <span aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.32) 100%)" }} />
      <span style={{ position: "absolute", left: 12, bottom: -4, fontFamily: "'DM Serif Display', serif", fontSize: 58, lineHeight: 1, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.35)" }}>{t.rank}</span>
      {t.since != null && (
        <span style={{ position: "absolute", left: 11, top: 12, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", textShadow: "0 1px 3px rgba(0,0,0,0.45)" }}>
          <TrendingUp size={14} color="#fff" strokeWidth={2.4} style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))" }} />{t.since} trips since May
        </span>
      )}
    </>
  );
}

// Glass, as the share and heart buttons on the page's top photo.
const GLASS = { background: "rgba(16,24,40,0.34)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" };

// A soft shade at the top of a photo, so the white heart reads on a bright sky.
const TOP_SHADE = <span aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, background: "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 100%)" }} />;

function OffbeatCard({ t }) {
  return (
    <Link to={t.target} style={{ flex: "0 0 236px", height: 318, borderRadius: 18, overflow: "hidden", position: "relative", textDecoration: "none", color: "#fff" }}>
      <img src={t.img} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      {TOP_SHADE}
      <span aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(14,30,28,0.55) 58%, rgba(14,30,28,0.94) 100%)" }} />
      {t.tag && <span style={{ position: "absolute", left: 10, top: 10, display: "inline-flex", alignItems: "center", gap: 5, ...GLASS, borderRadius: 999, padding: "5px 10px 5px 8px", fontSize: 12, fontWeight: 700, color: "#fff", whiteSpace: "nowrap" }}><LeafIcon />{t.tag}</span>}
      <TripHeart t={t} />
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 14, display: "flex", flexDirection: "column", gap: 6 }}>
        <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, letterSpacing: "1.2px", color: MINT }}>{t.sample ? "OFFBEAT STOP" : "HIDDEN STOP"}</p>
        <p style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 30, lineHeight: "32px" }}>{t.town}</p>
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: "17px", color: "rgba(255,255,255,0.86)" }}>{t.line}</p>
        <div style={{ marginTop: 4, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.22)", display: "flex", flexDirection: "column", gap: 4 }}>
          <TripRoute legs={t.legs} size={12} color="#fff" soft="rgba(255,255,255,0.75)" arrow="rgba(255,255,255,0.6)" full />
          <p style={{ margin: 0, fontSize: 15, fontWeight: 800, whiteSpace: "nowrap" }}>₹{t.price}<span style={{ color: "rgba(255,255,255,0.7)" }}>*</span> <span style={{ fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.75)" }}>per person · {t.nights} nights</span></p>
        </div>
      </div>
    </Link>
  );
}

function LuxuryCard({ t }) {
  return (
    <Link to={t.target} style={{ flex: "0 0 256px", borderRadius: 18, overflow: "hidden", background: "#FFFCF6", border: "1px solid #EADBBE", boxShadow: "0 3px 14px rgba(120,80,10,0.08)", display: "flex", flexDirection: "column", textDecoration: "none" }}>
      <div style={{ position: "relative", height: 140, overflow: "hidden" }}>
        <img src={t.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {TOP_SHADE}
        <span style={{ position: "absolute", left: 10, bottom: 10, display: "inline-flex", alignItems: "center", gap: 6, background: "#E9C98A", borderRadius: 999, padding: "5px 11px 5px 9px", fontSize: 12, fontWeight: 800, color: "#3B2A0B", whiteSpace: "nowrap" }}>
          <Stars size={11} color="#3B2A0B" />Every stay
        </span>
        <TripHeart t={t} />
      </div>
      <div style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        <TripRoute legs={t.legs} all full />
        <div style={{ paddingTop: 10, borderTop: "1px solid #EFE4CF", display: "flex", flexDirection: "column", gap: 10 }}>
          {t.legs.map((l, i) => (
            <div key={`${l.city}${i}`} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, letterSpacing: "1px", color: GOLD_DK }}>{l.city.toUpperCase()} · {l.n}N</p>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                <p style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 16.5, lineHeight: "20px", color: INK }}>{t.hotels?.[i]}</p>
                <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 2, fontSize: 11.5, color: SUB }}><Stars n={1} size={11} />5</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "auto", paddingTop: 6 }}><PriceLine t={t} /></div>
      </div>
    </Link>
  );
}

export default function TripCard({ t, look = "plain", who = false }) {
  if (look === "offbeat") return <OffbeatCard t={t} />;
  if (look === "luxury") return <LuxuryCard t={t} />;
  const ranked = look === "ranked" && t.rank;
  return (
    <Link to={t.target} style={{
      flexShrink: 0, width: 254, textDecoration: "none", borderRadius: 16, overflow: "hidden", background: C.white,
      border: `1px solid ${C.div}`, boxShadow: "0 3px 14px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column",
    }}>
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img src={t.img} alt={t.dest} style={{ width: "100%", height: ranked ? 140 : 124, objectFit: "cover", display: "block" }} />
        {TOP_SHADE}
        {ranked && <RankMarks t={t} />}
        {who && t.who && <WhoPill t={t} />}
        <TripHeart t={t} />
      </div>
      <div style={{ padding: "10px 12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
        <TripRoute legs={t.legs} />
        <PriceLine t={t} />
      </div>
    </Link>
  );
}

// Under every row of trips: prices leave out flights.
export function FlightsNote({ pad = 16, color = MUTED }) {
  return <p style={{ margin: 0, padding: `0 ${pad}px`, fontSize: 11.5, fontStyle: "italic", color }}>*Flights not included</p>;
}
