import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Sun, Coffee } from "lucide-react";
import { C } from "../../data";
import { useDeals } from "../../data/deals";
import { areaImg, destAreas } from "../../data/buildData";

// ─── What the three looks of the options screen share ───
//
// The screen has one job: two trips for the same dates, and a third way,
// their own cities. Three looks of it are kept side by side so they can be
// judged against each other. They read the same plan, open the same trip and
// lead to the same wizard; only how the choice is laid out differs.

export const PINK = C.p600;
export const inr = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
const dm = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// Who a trip suits, in one line. Said about the traveller, not the route.
const BEST_FOR = {
  classic: "Best if you want to see the most",
  relaxed: "Best if you want slow days and fewer bags",
  own: "The cities and activities you chose",
};

function viewOf(v, dest, areas) {
  const it = v.customizations?.builtItinerary;
  if (!it) return null;
  const td = v.customizations?.travelDates || {};
  const route = it.route || [];
  const acts = (it.days || []).flatMap((d) => (d.sub || "").split(" · ").filter(Boolean).map((name) => ({ name, city: d.city })));
  // One thing to do from each stop, in route order: the trip in four pictures.
  const seen = new Set();
  const highlights = [];
  acts.forEach((x) => {
    if (seen.has(x.city)) return;
    seen.add(x.city);
    const at = Math.max(0, areas.findIndex((r) => r.city === x.city));
    highlights.push({ ...x, img: areaImg(dest, x.city, at) });
  });
  return {
    v, it,
    key: v.optionKey,
    label: v.optionLabel,
    note: v.optionNote,
    bestFor: BEST_FOR[v.optionKey] || v.optionNote,
    pax: td.travelers ?? it.travellers ?? 2,
    pp: v.livePrice ?? v.indicativePrice ?? 0,
    route,
    acts: acts.length,
    free: Object.entries(it.dayMeta || {}).filter(([k, m]) => m.leisure && Number(k) !== 1).length,
    start: td.fromDate ? new Date(td.fromDate) : null,
    nights: td.nights ?? it.nights,
    highlights,
    photos: route.map((r) => areaImg(dest, r.city, Math.max(0, areas.findIndex((x) => x.city === r.city)))),
  };
}

// The plan behind the screen: the two trips, and the ways out of it.
export function useOptions(dealId) {
  const navigate = useNavigate();
  const { getDeal } = useDeals();
  const deal = getDeal(dealId);
  return useMemo(() => {
    if (!deal?.pendingChoice) return null;
    const areas = destAreas[deal.dest] || [];
    const sides = [...deal.versions].filter((v) => v.optionKey).sort((x, y) => x.num - y.num)
      .slice(0, 2).map((v) => viewOf(v, deal.dest, areas)).filter(Boolean);
    if (sides.length < 2) return null;
    const [a, b] = sides;
    // Each trip leads with the place only it goes to, so the two never open on
    // the same photograph, and knows which of its stops the other skips.
    [[a, b], [b, a]].forEach(([o, other]) => {
      o.own = new Set(o.route.filter((r) => !other.route.some((x) => x.city === r.city)).map((r) => r.city));
      const first = o.route.find((r) => o.own.has(r.city));
      const at = areas.findIndex((x) => x.city === first?.city);
      o.img = (first && areaImg(deal.dest, first.city, Math.max(0, at))) || o.it.img;
      o.less = Math.max(0, other.pp - o.pp);
      // Its own places first in the photographs too, so two trips that share
      // a city do not open on the same pictures.
      const shots = o.route.map((r, k) => ({ own: o.own.has(r.city), img: o.photos[k] }));
      o.photos = [...shots.filter((x) => x.own), ...shots.filter((x) => !x.own)].map((x) => x.img);
    });
    const end = a.start ? new Date(a.start.getTime() + a.nights * 86400000) : null;
    return {
      deal, a, b, sides, areas,
      dest: deal.dest,
      lead: (a.v.customizations?.leadName || "").trim().split(" ")[0],
      when: a.start ? `${dm(a.start)} to ${dm(end)}` : `${a.nights} nights`,
      pax: a.pax,
      open: (o) => navigate(`/itinerary/${o.it.id}?dealId=${deal.id}&versionId=${o.v.id}`),
      ownCities: () => navigate(`/build-options?own=${deal.id}`),
      back: () => navigate(-1),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deal]);
}

// ─── The trip as its nights ───
//
// A bar as wide as the holiday, cut where the hotel changes. Two of these one
// above the other say "four short stays" against "three longer ones" before a
// single number is read. A stop only this trip makes is pink.
export function NightsBar({ o, compact = false }) {
  return (
    <div data-testid="nights-bar" style={{ display: "flex", gap: 3 }}>
      {o.route.map((r) => {
        const own = o.own?.has(r.city);
        return (
          <div key={r.city} style={{ flex: `${r.n} 1 0`, minWidth: 0 }}>
            <div style={{ height: compact ? 5 : 6, borderRadius: 99, background: own ? PINK : C.head, opacity: own ? 1 : 0.82 }} />
            <p style={{ margin: "5px 0 0", fontSize: compact ? 11 : 11.5, fontWeight: 700, color: own ? PINK : C.head, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.city}</p>
            <p style={{ margin: 0, fontSize: 10.5, color: C.sub }}>{r.n} night{r.n > 1 ? "s" : ""}</p>
          </div>
        );
      })}
    </div>
  );
}

// The three numbers of a trip, in the same place wherever a trip is shown.
export function Stats({ o, border = true }) {
  const cells = [
    [MapPin, o.route.length, o.route.length === 1 ? "city" : "cities"],
    [Sun, o.acts, o.acts === 1 ? "activity" : "activities"],
    [Coffee, o.free, o.free === 1 ? "free day" : "free days"],
  ];
  return (
    <div data-testid="opt-stats" style={{ display: "flex", padding: "8px 0", borderTop: border ? `1px solid ${C.div}` : "none", borderBottom: border ? `1px solid ${C.div}` : "none" }}>
      {cells.map(([Icon, n, label], k) => (
        <div key={label} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, borderRight: k < 2 ? `1px solid ${C.div}` : "none" }}>
          <Icon size={15} color={PINK} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: 15, fontWeight: 800, color: C.head }}>{n}</span>
          <span style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

// One thing to do at each stop, as small pictures in a row.
export function Highlights({ o, w = 104, h = 74 }) {
  return (
    <div data-testid="opt-highlights" className="hide-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>
      {o.highlights.map((x) => (
        <div key={x.city + x.name} style={{ flex: `0 0 ${w}px`, minWidth: 0 }}>
          <div style={{ height: h, borderRadius: 12, background: `${C.bg} url(${x.img}) center/cover no-repeat`, position: "relative", overflow: "hidden" }}>
            <span style={{ position: "absolute", left: 6, bottom: 6, fontSize: 9.5, fontWeight: 800, letterSpacing: 0.3, color: C.head, background: "rgba(255,255,255,0.94)", borderRadius: 999, padding: "2px 7px", textTransform: "uppercase" }}>{x.city}</span>
          </div>
          <p style={{ margin: "5px 0 0", fontSize: 11.5, fontWeight: 600, color: C.head, lineHeight: "15px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{x.name}</p>
        </div>
      ))}
    </div>
  );
}

// The destination's cities as overlapping photographs: "their own cities".
export function CityStack({ dest, areas, size = 34, count = 3 }) {
  return (
    <span aria-hidden style={{ display: "flex", flexShrink: 0 }}>
      {areas.slice(0, count).map((x, k) => (
        <span key={x.city} style={{
          width: size, height: size, borderRadius: "50%", marginLeft: k ? -size / 3 : 0, border: "2px solid #fff",
          background: `${C.bg} url(${areaImg(dest, x.city, k)}) center/cover no-repeat`,
        }} />
      ))}
    </span>
  );
}
