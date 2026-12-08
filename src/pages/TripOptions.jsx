import { Fragment, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, MapPin, Sun, Coffee, Check } from "lucide-react";
import { C } from "../data";
import { useDeals } from "../data/deals";
import { areaImg, destAreas } from "../data/buildData";
import { useOptions } from "./options/shared";
import LookMap from "./options/LookMap";
import LookPlan from "./options/LookPlan";
import LookStory from "./options/LookStory";

// ─── Two trips, and a third way ───
//
// A new plan ends here: two trips for the same dates and the same people, and
// under them, always in view, the way to build one from their own cities.
//
// The first version set the two trips side by side in narrow columns with a
// table of numbers under them, and the way to choose cities was one line of
// small print. It read like a spec sheet with a footnote. Now each trip is a
// full-width card that can be read on its own: the photograph and its name,
// where it goes, three numbers in the same place on both cards so the eye
// compares them without a table, the price, and its own button. Choosing
// cities is a bar of its own at the foot, with the cities on it.
//
// Choosing a trip opens it as an unsaved itinerary, to read. The other one
// stays a tap away there until one of them is saved. Saving keeps that trip
// only, so this screen is for a plan that is still open; once one is saved it
// has nothing left to show and hands over to My Plans.

const PINK = C.p600;
const inr = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
const dm = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

function viewOf(v) {
  const it = v.customizations?.builtItinerary;
  if (!it) return null;
  const td = v.customizations?.travelDates || {};
  const pax = td.travelers ?? it.travellers ?? 2;
  const pp = v.livePrice ?? v.indicativePrice ?? 0;
  const acts = (it.days || []).flatMap((d) => (d.sub || "").split(" · ").filter(Boolean));
  const free = Object.entries(it.dayMeta || {}).filter(([k, m]) => m.leisure && Number(k) !== 1).length;
  return {
    v, it, pax, pp,
    route: it.route || [],
    acts: acts.length, free,
    start: td.fromDate ? new Date(td.fromDate) : null,
    nights: td.nights ?? it.nights,
  };
}

// One number of a trip. The same three sit in the same place on both cards.
function Stat({ icon: Icon, n, label, last }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, borderRight: last ? "none" : `1px solid ${C.div}` }}>
      <Icon size={15} color={PINK} style={{ flexShrink: 0 }} />
      <span style={{ fontSize: 15, fontWeight: 800, color: C.head }}>{n}</span>
      <span style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{label}</span>
    </div>
  );
}

// One trip: photograph and name, where it goes, three numbers, price, button.
function OptionCard({ o, other, i, onOpen }) {
  const theirs = new Set(other.route.map((r) => r.city));
  const less = other.pp - o.pp;
  return (
    <div data-testid={`option-card-${i + 1}`} onClick={onOpen} style={{ borderRadius: 18, border: `1px solid ${C.div}`, overflow: "hidden", background: C.white, cursor: "pointer", boxShadow: "0 4px 14px rgba(16,24,40,0.06)" }}>
      <div style={{ position: "relative", height: 112, background: `${C.bg} url(${o.img || o.it.img}) center/cover no-repeat` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,24,40,0.05) 25%, rgba(16,24,40,0.78) 100%)" }} />
        <span style={{ position: "absolute", top: 10, left: 10, fontSize: 10, fontWeight: 800, letterSpacing: 0.5, color: C.head, background: "rgba(255,255,255,0.94)", borderRadius: 999, padding: "3px 9px" }}>
          OPTION {i + 1}
        </span>
        <div style={{ position: "absolute", left: 14, right: 14, bottom: 10 }}>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff", letterSpacing: "-0.2px" }}>{o.v.optionLabel}</p>
          <p style={{ margin: "1px 0 0", fontSize: 12, color: "rgba(255,255,255,0.9)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.v.optionNote}</p>
        </div>
      </div>

      <div style={{ padding: "11px 14px 12px" }}>
        {/* The route, in order. A stop only this trip makes is pink. */}
        <p data-testid="opt-route" style={{ margin: 0, display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 4, rowGap: 2, fontSize: 12.5, lineHeight: "19px" }}>
          {o.route.map((r, k) => {
            const own = !theirs.has(r.city);
            return (
              <Fragment key={r.city}>
                {k > 0 && <ChevronRight size={12} color={C.inact} style={{ flexShrink: 0 }} />}
                <span style={{ whiteSpace: "nowrap", color: own ? PINK : C.head, fontWeight: own ? 700 : 600 }}>
                  {r.city} <span style={{ fontWeight: 500, color: own ? PINK : C.sub }}>{r.n}N</span>
                </span>
              </Fragment>
            );
          })}
        </p>

        <div data-testid="opt-stats" style={{ marginTop: 10, display: "flex", padding: "8px 0", borderTop: `1px solid ${C.div}`, borderBottom: `1px solid ${C.div}` }}>
          <Stat icon={MapPin} n={o.route.length} label={o.route.length === 1 ? "city" : "cities"} />
          <Stat icon={Sun} n={o.acts} label={o.acts === 1 ? "activity" : "activities"} />
          <Stat icon={Coffee} n={o.free} label={o.free === 1 ? "free day" : "free days"} last />
        </div>

        <div style={{ marginTop: 11, display: "flex", alignItems: "center", gap: 10 }}>
          <div data-testid="opt-price" style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: C.head }}>{inr(o.pp)}</span>
              {less > 0 && (
                <span style={{ fontSize: 10.5, fontWeight: 700, color: C.sText, background: C.sBg, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" }}>{inr(less)} less</span>
              )}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: C.sub }}>per person, incl. taxes</p>
          </div>
          <button
            data-testid={`choose-option-${i + 1}`}
            onClick={(e) => { e.stopPropagation(); onOpen(); }}
            style={{
              flexShrink: 0, height: 42, padding: "0 16px", borderRadius: 12, border: "none", background: PINK, color: "#fff",
              fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer",
              display: "inline-flex", alignItems: "center", gap: 6,
            }}
          >
            Choose this trip <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Which look of this screen ───
//
// The pick-one list ("plan") was chosen and is the screen now. The other
// looks are kept to be judged against it: the route on a map, story cards,
// and the earlier cards on this page. `?look=map|story|classic` opens one and
// it is remembered until the next trip is built, so the Compare link on an
// unsaved trip comes back to the same one.
const LOOKS = { map: LookMap, plan: LookPlan, story: LookStory };
function lookFor(asked) {
  try {
    if (asked) sessionStorage.setItem("options_look", asked);
    return sessionStorage.getItem("options_look") || "plan";
  } catch { return asked || "plan"; }
}

export default function TripOptions() {
  const { dealId } = useParams();
  const [params] = useSearchParams();
  const look = lookFor(params.get("look"));
  const opt = useOptions(dealId);
  const Look = LOOKS[look];
  if (!Look) return <ClassicOptions />;
  if (!opt) return <Navigate to="/plan" replace />;
  return <Look opt={opt} />;
}

function ClassicOptions() {
  const { dealId } = useParams();
  const navigate = useNavigate();
  const { getDeal } = useDeals();
  const deal = getDeal(dealId);

  const sides = useMemo(() => {
    if (!deal?.pendingChoice) return [];
    return [...deal.versions].filter((v) => v.optionKey).sort((a, b) => a.num - b.num)
      .slice(0, 2).map(viewOf).filter(Boolean);
  }, [deal]);

  if (sides.length < 2) return <Navigate to="/plan" replace />;
  const [a, b] = sides;
  const areas = destAreas[deal.dest] || [];
  // Each card shows the place only that trip goes to, so the two photographs
  // are not the same first city twice.
  [[a, b], [b, a]].forEach(([o, other]) => {
    const own = o.route.find((r) => !other.route.some((x) => x.city === r.city));
    const at = areas.findIndex((x) => x.city === own?.city);
    o.img = (own && areaImg(deal.dest, own.city, Math.max(0, at))) || o.it.img;
  });
  const open = (o) => navigate(`/itinerary/${o.it.id}?dealId=${deal.id}&versionId=${o.v.id}`);
  const end = a.start ? new Date(a.start.getTime() + a.nights * 86400000) : null;
  const lead = (a.v.customizations?.leadName || "").trim().split(" ")[0];
  const ownCities = () => navigate(`/build-options?own=${deal.id}`);

  return (
    <div data-testid="trip-options" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.white }}>
      {/* Header */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px 10px", borderBottom: `1px solid ${C.div}` }}>
        <button onClick={() => navigate(-1)} aria-label="Back" style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: C.bg, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={18} color={C.head} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.head }}>
            {lead ? `${lead}, pick your trip` : "Pick your trip"}
          </h1>
          <p style={{ margin: "1px 0 0", fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {deal.dest} · {a.start ? `${dm(a.start)} to ${dm(end)}` : `${a.nights} nights`} · {a.pax} travellers
          </p>
        </div>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "14px 16px 16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <OptionCard o={a} other={b} i={0} onOpen={() => open(a)} />
          <OptionCard o={b} other={a} i={1} onOpen={() => open(b)} />
        </div>
        {/* What both trips share, said once. */}
        <p data-testid="opt-same" style={{ margin: "11px 2px 0", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.sub }}>
          <Check size={13} color={C.sText} strokeWidth={3} style={{ flexShrink: 0 }} />
          Both include breakfast daily and airport transfers.
        </p>
      </div>

      {/* ─── The third way ───
          Their own cities. It stays at the foot of the screen, so it is in
          view beside either trip, and it carries the cities themselves so it
          reads as a choice and not as small print. */}
      <div style={{ flexShrink: 0, borderTop: `1px solid ${C.div}`, background: C.white, boxShadow: "0 -6px 20px rgba(16,24,40,0.06)", padding: "11px 16px calc(12px + env(safe-area-inset-bottom))" }}>
        <button
          data-testid="choose-own-cities"
          onClick={ownCities}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 14,
            border: `1.5px solid ${PINK}`, background: C.white, cursor: "pointer", fontFamily: "inherit", textAlign: "left",
          }}
        >
          <span aria-hidden style={{ display: "flex", flexShrink: 0 }}>
            {areas.slice(0, 3).map((x, k) => (
              <span key={x.city} style={{
                width: 34, height: 34, borderRadius: "50%", marginLeft: k ? -11 : 0, border: "2px solid #fff",
                background: `${C.bg} url(${areaImg(deal.dest, x.city, k)}) center/cover no-repeat`,
              }} />
            ))}
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14.5, fontWeight: 700, color: C.head, whiteSpace: "nowrap" }}>Choose your own cities</span>
            <span style={{ display: "block", fontSize: 11.5, color: C.sub, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Tell us where, we plan the rest</span>
          </span>
          <span aria-hidden style={{ flexShrink: 0, width: 34, height: 34, borderRadius: "50%", background: PINK, display: "grid", placeItems: "center" }}>
            <ArrowRight size={17} color="#fff" />
          </span>
        </button>
      </div>
    </div>
  );
}
