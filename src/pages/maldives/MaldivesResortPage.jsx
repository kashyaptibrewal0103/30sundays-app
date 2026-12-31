import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BedDouble, LogIn, LogOut, Users } from "lucide-react";
import { C } from "../../data";
import { useDeals } from "../../data/deals";
import HotelV3 from "../../components/hotel_v3/HotelV3";
import { mvDetail } from "../../data/maldivesDetail";
import {
  mvResort, latestVersion, draftOf, changeItems, describeChanges, priceOption,
  splitKey, stayLabel, endOf, fmtINR, cheapestSplit, mvCtx, mvGroup, mvWho, mvRoomsNote, roomsCount, withMeal, mealFor,
} from "../../data/maldivesPlan";
import { MvRooms } from "../../components/maldives/MvResortParts";
import { MealSheet, InclusionsSheet } from "../../components/maldives/MvRoomOffer";
import MvDocuments from "../../components/maldives/MvDocuments";
import MvRoomBuilder from "../../components/maldives/MvRoomBuilder";
import MvBreakup from "../../components/maldives/MvBreakup";
import { guestsLabel } from "../../data/rooms";
import { Confirm, Toast } from "../../components/maldives/mvKit";

// ─── A resort, from a Maldives trip ───
//
// The hotel page, for a resort. Its rooms section chooses a way to stay: the
// rooms and how the nights are shared between them. Opened from a resort on
// the plan, choosing other rooms is a replace, the way changing a hotel is.
// Opened from Add a resort, it adds the resort. Either way the change waits on
// the trip as unsaved until the trip is saved.
//
// The meal plan and the inclusions and exclusions belong to a package: a set of
// rooms chosen together. What is about the whole resort (amenities, documents) comes after the rooms.
export default function MaldivesResortPage() {
  const { dealId, resortId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { deals, patchDeal } = useDeals();
  const deal = deals.find((d) => d.id === dealId);
  const resort = mvResort(resortId);
  const jumpRef = useRef(null);
  // Make your own combination: the screen of every room, and what it made.
  const [building, setBuilding] = useState(() => params.get("own") === "1");
  const [custom, setCustom] = useState(null);
  const [mealOf, setMealOf] = useState(null); // { key, option, label }: the package whose meal plan is being changed
  const [mealBy, setMealBy] = useState({}); // the meal plan chosen on a package not on the trip
  const [incOf, setIncOf] = useState(null); // the package whose inclusions are open
  const [toast, setToast] = useState(null);

  const version = deal ? (deal.versions.find((v) => v.id === params.get("v")) || latestVersion(deal)) : null;
  const draftHere = deal?.draft?.baseId === version?.id ? deal.draft.mv : null;
  const mv = draftHere && describeChanges(version.mv, draftHere).length ? draftHere : version?.mv;
  const existing = mv?.options.find((o) => o.resortId === resortId) || null;
  const nights = mv?.nights || 4;
  const ctx = mvCtx(mv);
  const group = mvGroup(ctx); // more than a couple: rooms are counted, and who is in each
  const [showBreakup, setShowBreakup] = useState(() => params.get("open") === "breakup");
  // A link that names another split (?split=…) opens with its confirmation.
  const [confirm, setConfirm] = useState(() => !!params.get("split") && !!existing);

  // ?split=beach3-water1 opens the page with that split already picked.
  const linked = params.get("split");
  // A resort being added opens with a room split already chosen, the one its
  // "Starting from" price is for, so it can go straight on the plan. Any
  // other split is one tap away.
  const [value, setValue] = useState(() => {
    const base = existing
      ? { split: existing.split, meal: existing.meal || resort?.meal, requested: !!existing.requested }
      : { split: resort && mv ? cheapestSplit(resort, ctx).split : null, meal: resort?.meal, requested: false };
    if (!linked || !resort) return base;
    const split = Object.fromEntries(linked.split("-").map((k) => { const m = k.match(/^(.*?)(\d+)$/); return m ? [m[1], Number(m[2])] : null; }).filter(Boolean));
    const p0 = priceOption({ resortId: resort.id, split, meal: base.meal }, ctx);
    return { ...base, split, requested: !p0?.priced };
  });

  // The split chosen when the page opened to add the resort: it leads the
  // rooms list, whichever split is selected after.
  const [leadKey] = useState(() => (!existing && value.split ? splitKey(value.split) : null));

  // ?at=rooms opens the page at the rooms.
  useEffect(() => {
    const at = params.get("at");
    if (!at) return undefined;
    const t = setTimeout(() => {
      jumpRef.current?.(at === "inclusions" ? "rooms" : at);
      if (at === "inclusions" && resort && value.split) setIncOf({ resort, split: value.split, meal: value.meal, label: stayLabel(resort, value.split, ctx) });
    }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // The meal plan of a package: the trip's own on the stay you have, what was
  // chosen here on the others. Until then they are on the plan you have.
  const curKey = existing ? splitKey(existing.split) : null;
  const tripMeal = existing?.meal || resort?.meal;
  const mealOn = useCallback((key) => (key === curKey ? tripMeal : mealBy[key] || tripMeal), [curKey, tripMeal, mealBy]);

  if (!resort) return <div style={{ padding: 24, fontSize: 15, color: C.head }}>Resort not found</div>;
  // No Similar resorts here: choosing another resort is Add resort's job.
  const detail = mvDetail(resort, { nights, similar: [] });
  const p = value.split ? priceOption({ resortId, ...value }, ctx) : null;
  const cur = existing ? { ...priceOption({ resortId, ...existing }, ctx), factor: existing.factor } : null;
  // The stay on screen. The one on the trip costs what the trip was saved at.
  const shown = existing && value.split && splitKey(value.split) === splitKey(existing.split) ? cur : p;
  const toOptions = () => {
    document.getElementById("mv-more-options")?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  // A combination made on the next screen: it leads the list and is the one
  // chosen. On the trip, it is a change of split, so it asks first.
  const applyCustom = (split, meal) => {
    setBuilding(false);
    setTimeout(() => jumpRef.current?.("rooms"), 120);
    // The stay on the trip, put together again: only its meal plan can differ.
    if (splitKey(split) === curKey) { saveMeal(meal); return; }
    const p0 = priceOption({ resortId, split, meal }, ctx);
    setCustom(split);
    setMealBy((m) => ({ ...m, [splitKey(split)]: meal }));
    setValue((v) => ({ ...v, split, meal, requested: !p0?.priced }));
    if (existing) setConfirm(true);
  };
  // Another plan on the stay you have goes on the trip at once, as unsaved, and
  // the page stays: the sheet has already shown the new total.
  const saveMeal = (meal) => {
    if (meal === mealFor(resort, existing)) return;
    patchDeal(deal.id, (d) => ({ draft: { baseId: version.id, mv: withMeal(d, d.versions.find((v) => v.id === version.id), resortId, meal) } }));
    setValue((v) => (splitKey(v.split) === curKey ? { ...v, meal } : v));
    setToast("Meal plan changed on your trip");
    setTimeout(() => setToast(null), 2800);
  };
  const applyMeal = (meal) => {
    const { key } = mealOf;
    setMealOf(null);
    if (key === curKey) { saveMeal(meal); return; }
    setMealBy((m) => ({ ...m, [key]: meal }));
    if (value.split && splitKey(value.split) === key) setValue((v) => ({ ...v, meal }));
  };
  const toRooms = () => jumpRef.current?.("rooms");

  const back = (landed = false) => {
    // Back on the trip after changing a meal plan here: it opens at the resort.
    if (landed !== true && draftHere && changeItems(version.mv, draftHere).some((c) => c.key === `meals-${resortId}`)) {
      try { sessionStorage.setItem("mv_land", JSON.stringify({ dealId: deal.id, marks: { [resortId]: "Meal plan changed" } })); } catch { /* private window */ }
    }
    // From the list of resorts, two steps back is the trip. Not when the list
    // was the first page opened (a link straight to it): then go to the trip.
    if (location.state?.fromAdd && (window.history.state?.idx ?? 0) >= 2) navigate(-2);
    else if (location.state?.fromTrip && !location.state?.fromAdd) navigate(-1);
    else navigate(`/maldives/trip/${dealId}?v=${version?.id || ""}`, { replace: true });
  };

  const commit = () => {
    if (!deal) return;
    patchDeal(deal.id, (d) => {
      const base = d.versions.find((v) => v.id === version.id);
      const curMv = d.draft?.baseId === version.id ? d.draft.mv : draftOf(null, base);
      const opt = { resortId, split: value.split, meal: value.meal, requested: !p.priced };
      const has = curMv.options.some((o) => o.resortId === resortId);
      // A resort just added goes first, so it is the first thing seen back on the trip.
      return { draft: { baseId: version.id, mv: { ...curMv, options: has ? curMv.options.map((o) => (o.resortId === resortId ? opt : o)) : [opt, ...curMv.options] } } };
    });
    const msg = existing
      ? (p.priced ? `Room split changed at ${resort.name}` : `Price requested for your room split at ${resort.name}`)
      : `${resort.name} added to your plan${p.priced ? "" : ", price requested"}`;
    // The trip opens at the resort that changed.
    const land = JSON.stringify({ dealId: deal.id, marks: { [resortId]: existing ? "Rooms changed" : "Added" } });
    try { sessionStorage.setItem("mv_toast", msg); sessionStorage.setItem("mv_land", land); } catch { /* private window */ }
    setConfirm(false);
    back(true);
  };

  // Check-in, check-out, nights and travellers. Nothing else.
  const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const people = ctx.adults + ctx.children;
  const whos = [...new Set((p?.roomLines || []).map((l) => l.rooms.map((x) => `Room ${x.no}: ${guestsLabel(x)}`).join("  ·  ")))];
  const sameWho = whos.length === 1 ? whos[0] : null;
  const stay = mv && (
    <div data-testid="mv-stay" style={{ margin: "16px 16px 0", borderRadius: 14, border: `1px solid ${C.div}`, overflow: "hidden" }}>
      <div style={{ display: "flex" }}>
        {[[LogIn, "Check-in", day(mv.start)], [LogOut, "Check-out", day(endOf(mv.start, nights))]].map(([Icon, k, v], i) => (
          <div key={k} style={{ flex: 1, padding: "11px 14px", borderLeft: i ? `1px solid ${C.div}` : "none" }}>
            <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 5, fontSize: 10.5, fontWeight: 800, letterSpacing: ".4px", color: C.inact }}><Icon size={12} />{k.toUpperCase()}</p>
            <p style={{ margin: "3px 0 0", fontSize: 14, fontWeight: 700, color: C.head }}>{v}</p>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, padding: "9px 14px", borderTop: `1px solid ${C.div}`, display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.head }}>
        <Users size={13} color={C.sub} /> {nights} night{nights === 1 ? "" : "s"} · {group ? mvWho(ctx) : `${people} traveller${people === 1 ? "" : "s"}`}
      </p>
      {group && p && (
        <button data-testid="mv-stay-rooms" onClick={() => setShowBreakup(true)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 14px", border: "none", borderTop: `1px solid ${C.div}`, background: C.white, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
          <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, color: C.head, lineHeight: "18px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700 }}><BedDouble size={13} color={C.sub} /> {roomsCount(resort, value.split, ctx)}</span>
            {/* Who is in each room, when it is the same for the whole stay. */}
            {sameWho && <span style={{ display: "block", fontSize: 12, color: C.sub }}>{sameWho}</span>}
          </span>
          <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 700, color: "#FD014F" }}>Room breakup</span>
        </button>
      )}
    </div>
  );

  const shell = { position: "absolute", bottom: 0, left: 0, right: 0, padding: "10px 16px 14px", background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 26%)", zIndex: 40 };
  const box = { background: C.white, border: `1px solid ${C.div}`, borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.12)", overflow: "hidden" };
  const btn = (on = true) => ({ flexShrink: 0, padding: "11px 18px", height: 44, borderRadius: 12, border: "none", background: on ? "#FD014F" : C.inact, color: "#fff", fontSize: 14, fontWeight: 700, cursor: on ? "pointer" : "default", fontFamily: "inherit" });
  const priceLine = (pp, size = 15) => (pp.priced
    ? <span style={{ fontSize: size, fontWeight: 700, color: C.head }}>{fmtINR(pp.total)}</span>
    : <span style={{ fontSize: size, fontWeight: 700, color: C.wText }}>On request</span>);

  // ─── The bar ───
  // Changing the rooms on the trip: the change-hotel replace bar, with what is
  // being replaced. Otherwise: the rooms chosen and their price.
  let bar = null;
  if (deal && existing) {
    // Your split on the trip and what it costs, and the one way to change it.
    bar = (
      <div style={shell}>
        <div style={{ ...box, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{stayLabel(resort, existing.split, ctx)}</p>
            <p data-testid="mv-resort-price" style={{ margin: "2px 0 0" }}>{priceLine(cur, 17)}</p>
          </div>
          <button data-testid="mv-resort-cta" onClick={toOptions} style={btn()}>Change room split</button>
        </div>
      </div>
    );
  } else if (deal && !value.split) {
    // A resort being added, nothing chosen yet: what it starts from.
    const from = cheapestSplit(resort, ctx).p.total;
    bar = (
      <div style={shell}>
        <div style={{ ...box, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>Starting from</p>
            <p data-testid="mv-resort-price" style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, color: C.head }}>{fmtINR(from)}</p>
          </div>
          <button data-testid="mv-resort-cta" onClick={toRooms} style={btn()}>Select room split</button>
        </div>
      </div>
    );
  } else if (deal) {
    bar = (
      <div style={shell}>
        <div style={{ ...box, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{stayLabel(resort, value.split, ctx)}</p>
            <p data-testid="mv-resort-price" style={{ margin: "2px 0 0" }}>{priceLine(p, 17)}</p>
          </div>
          <button data-testid="mv-resort-cta" onClick={commit} style={btn()}>{p.priced ? "Add resort" : "Request price & add"}</button>
        </div>
      </div>
    );
  }

  const overlay = existing && (
    <Confirm open={confirm} testid="mv-replace-confirm"
      title={p?.priced ? "Change your room split?" : "Request a price for this split?"}
      body={p.priced
        ? <>At <b style={{ color: C.head }}>{resort.name}</b>, for {nights} nights. It changes on your trip as unsaved, ready for you to save.</>
        : <>The resort hasn&apos;t priced this split. We&apos;ll ask, and your consultant will share the price within 2 hours.</>}
      box={<SplitChange from={{ label: stayLabel(resort, existing.split, ctx), meal: cur.mealName, p: cur }} to={{ label: stayLabel(resort, value.split, ctx), meal: p?.mealName, p }} />}
      action={p?.priced ? "Change room split" : "Request price"}
      onAction={commit} onClose={() => { setConfirm(false); setValue((v) => ({ ...v, split: existing.split, meal: tripMeal, requested: !!existing.requested })); }} />
  );

  return (
    <HotelV3
      hotel={detail}
      onBack={back}
      jumpRef={jumpRef}
      nights={nights}
      stay={stay}
      hideLocation
      reviewsAfterExtras
      hideStayBasics
      roomsNode={(
        <MvRooms resort={resort} detail={detail} nights={nights} ctx={ctx} value={value}
          mealOn={mealOn} onMeal={(key, option) => setMealOf({ key, option, label: stayLabel(resort, option.split, ctx) })}
          onInclusions={(split, meal) => setIncOf({ resort, split, meal, label: stayLabel(resort, split, ctx) })}
          onChange={(v) => { setValue(v); if (existing && splitKey(v.split) !== splitKey(existing.split)) setConfirm(true); }}
          currentKey={existing ? splitKey(existing.split) : null} currentPrice={cur}
          custom={custom} onCustom={() => setBuilding(true)} leadKey={leadKey}
          note={mvRoomsNote(resort, value.split, ctx)} noteKey={`mv:${dealId}:${resortId}`} />
      )}
      afterFacilities={<MvDocuments resort={resort} />}
      bottomBar={building ? null : bar}
      overlay={(
        <>
          {overlay}
          <MealSheet target={mealOf} ctx={ctx} onClose={() => setMealOf(null)} onApply={applyMeal} />
          <InclusionsSheet target={incOf} onClose={() => setIncOf(null)} />
          <Toast text={toast} bottom={104} />
          <MvBreakup open={showBreakup && group} p={shown} nights={nights} onClose={() => setShowBreakup(false)} />
          {building && (
            <MvRoomBuilder resort={resort} detail={detail} nights={nights} ctx={ctx} saved={existing}
              initial={custom || (existing ? existing.split : null)}
              meal={mealOn(custom ? splitKey(custom) : curKey)}
              onBack={() => setBuilding(false)} onDone={applyCustom} />
          )}
        </>
      )}
    />
  );
}

// What is being changed, in two rows: the split on the trip now, and the new one.
function SplitChange({ from, to }) {
  const row = (tag, x, now) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "5px 0" }}>
      <span style={{ flexShrink: 0, width: 34, fontSize: 10.5, fontWeight: 800, letterSpacing: ".4px", color: now ? C.inact : "#FD014F", paddingTop: 2 }}>{tag}</span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, fontWeight: now ? 500 : 700, color: now ? C.sub : C.head, lineHeight: "17px" }}>{x.label}<span style={{ display: "block", fontWeight: 500, color: now ? C.inact : C.sub }}>{x.meal}</span></span>
      <span style={{ flexShrink: 0, fontSize: 12.5, fontWeight: now ? 500 : 700, color: !x.p?.priced ? C.wText : now ? C.inact : C.head, textDecoration: now && x.p?.priced ? "line-through" : "none" }}>
        {x.p?.priced ? fmtINR(x.p.total) : "On request"}
      </span>
    </div>
  );
  return (
    <div data-testid="mv-split-change">
      {row("NOW", from, true)}
      {row("NEW", to, false)}
    </div>
  );
}
