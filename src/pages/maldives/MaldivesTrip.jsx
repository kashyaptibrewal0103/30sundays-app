import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Pencil, Hotel, Plane, IndianRupee, Headphones, Star,
  Download, Phone, ChevronDown, ChevronUp, ChevronRight, Info, Sparkles, User, Baby, Calendar, BedDouble, Building2,
} from "lucide-react";
import { C } from "../../data";
import { useDeals } from "../../data/deals";
import {
  mvResort, mvHero, planNumbers, changeItems, draftOf, latestVersion, makeVersion,
  dateRange, fmtINR, MV_TRIP_HERO, mvPhotos,
  mvCtx, mvGroup, mvWho, mvWanted, mvRoomsNote, anyResortFits, roomsCount,
} from "../../data/maldivesPlan";
import SectionNav from "../../components/SectionNav";
import MvOptionCard from "../../components/maldives/MvOptionCard";
import MvFlights from "../../components/maldives/MvFlights";
import MvCost from "../../components/maldives/MvCost";
import ConsultantSection from "../../components/ConsultantSection";
import SourceLogo from "../../components/hotel_detail/SourceLogo";
import { getConsultant } from "../../data/consultants";
import { reviews } from "../../data";
import { RoomsNote } from "../../components/GroupRooms";
import { roomsLabel } from "../../data/rooms";
import { Sheet } from "../../components/hotel_refined/kit";
import { Toast, DoneChip, primaryBtn, Confirm, PhotoGallery } from "../../components/maldives/mvKit";
import { InclusionsSheet } from "../../components/maldives/MvRoomOffer";
import SimilarResorts from "../../components/maldives/MvSimilarResorts";

const NAV = [
  { key: "resorts", label: "Resorts", Icon: Hotel },
  { key: "flights", label: "Flights", Icon: Plane },
  { key: "consultant", label: "Consultant", Icon: Headphones },
  { key: "reviews", label: "Reviews", Icon: Star },
  { key: "cost", label: "Cost", Icon: IndianRupee },
];
const MAX_OPTIONS = 4;
// What the bar says while it fetches, the same lines every trip shows.
const FETCH_MSGS = ["Pulling live rates from each resort…", "Checking room availability for your dates…", "Adding transfers and taxes…", "Checking the latest flight fares…"];
// The section break every trip page uses.
const Divider = () => <div style={{ height: 6, background: "#F5F5F5", margin: "24px 0 20px" }} />;
// The trip's consultant, planning the Maldives.
const consultant = (() => {
  const c = getConsultant();
  return { ...c, destination: "Maldives", bio: (c.bio || "").replace(/Bali/g, "Maldives") };
})();
// Change rooms, Add resort and a dates rebuild happen on other screens. Each
// leaves a note of what it changed, and the trip opens by taking you to it.
// Clear of the section chips, which float over the top of the page.
const UNDER_NAV = 108;
const LAND_KEY = "mv_land";
const readLand = (dealId) => {
  try { const n = JSON.parse(sessionStorage.getItem(LAND_KEY)); return n?.dealId === dealId ? n : null; } catch { return null; }
};
const mvReviews = reviews.filter((r) => r.dest === "Maldives");

// ─── A Maldives trip ───
//
// One itinerary, like a Bali or Vietnam trip: dates, nights, travellers, and
// in place of days, the resorts to choose between. Every change on the page
// (dates, nights, a resort added or taken off, rooms, flights) is held as
// unsaved until Save, which fetches live prices and makes the next version.
export default function MaldivesTrip() {
  const { dealId } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { deals, patchDeal } = useDeals();
  const deal = deals.find((d) => d.id === dealId);

  const [customiseOpen, setCustomiseOpen] = useState(false); // "What would you like to change?"
  // The floating Customise: shown once the one beside the dates has scrolled
  // away, out of the way while reading down, back on a pause or on the way up.
  const [topCustomiseEl, setTopCustomiseEl] = useState(null);
  const [topSeen, setTopSeen] = useState(true);
  const [pillAway, setPillAway] = useState(false);
  const [barEl, setBarEl] = useState(null);
  const [barH, setBarH] = useState(84);
  const [gallery, setGallery] = useState(null); // { resortId, start }
  const [removing, setRemoving] = useState(null);
  const [incOf, setIncOf] = useState(null); // the stay whose inclusions are open
  const [saving, setSaving] = useState(null);
  const [showChanges, setShowChanges] = useState(false);
  const [toast, setToast] = useState(null);
  const sectionEls = useRef({});
  const scroller = useRef(null);
  const setEl = useCallback((k) => (el) => { sectionEls.current[k] = el; }, []);
  // After a change: the page scrolls to what changed, then marks it.
  //   marks    { resort id | "flights" | "dates" | "count": the word on its chip }
  //   leaving  the resort whose card is closing up
  const [landNote] = useState(() => readLand(dealId));
  const [marks, setMarks] = useState({});
  const [leaving, setLeaving] = useState(null);
  const cardEls = useRef({});
  const landRun = useRef(0);
  const elFor = useCallback((k) => sectionEls.current[k] || null, []);

  // A note handed over from the screen before (a new plan, a resort added).
  useEffect(() => {
    let t = null;
    try { t = sessionStorage.getItem("mv_toast"); sessionStorage.removeItem("mv_toast"); } catch { /* private window */ }
    if (t) flash(t);
    try { sessionStorage.removeItem(LAND_KEY); } catch { /* private window */ }
    if (landNote) landOn(landNote.marks, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const flash = (t) => { setToast(t); setTimeout(() => setToast(null), 2800); };

  // A link can open the trip at a given place or with a sheet up, so every
  // state of the screen can be shown from the one-page prototype.
  //   ?at=flights|included|consultant|cost   ?cost=all
  //   ?open=customise|flights|changes|remove:<resort id>
  const [flightsOpen] = useState(() => params.get("open") === "flights");
  useEffect(() => {
    const open = params.get("open") || "";
    if (open === "customise") setCustomiseOpen(true);
    if (open === "rooms") setTimeout(() => document.querySelector("[data-testid=mv-customise-rooms-run]")?.click(), 700);
    if (open === "changes") setShowChanges(true);
    if (open.startsWith("remove:")) setRemoving(open.slice(7));
    // Used once: coming back to this page should not open the sheet again.
    if (open) setParams((p) => { const n = new URLSearchParams(p); n.delete("open"); return n; }, { replace: true });
    const at = landNote ? null : params.get("at") || (open === "flights" ? "flights" : null);
    if (at) {
      const t = setTimeout(() => {
        const el = sectionEls.current[at];
        if (el && scroller.current) scroller.current.scrollTop = el.offsetTop - UNDER_NAV;
      }, 350);
      return () => clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!topCustomiseEl) return undefined;
    const io = new IntersectionObserver(([e]) => setTopSeen(e.isIntersecting));
    io.observe(topCustomiseEl);
    return () => io.disconnect();
  }, [topCustomiseEl]);
  useEffect(() => {
    if (!barEl) return undefined;
    const read = () => setBarH(barEl.offsetHeight || 84);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(barEl);
    return () => ro.disconnect();
  }, [barEl]);
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return undefined;
    let last = sc.scrollTop;
    let idle;
    const onScroll = () => {
      const y = sc.scrollTop;
      const dy = y - last;
      if (Math.abs(dy) > 6) { setPillAway(dy > 0 && y > 140); last = y; }
      clearTimeout(idle);
      idle = setTimeout(() => setPillAway(false), 600);
    };
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); clearTimeout(idle); };
  }, [deal?.id]);

  // ─── Taking them to the change ───
  // Scrolls so `el` sits under the section chips, with all of `inside` (the
  // part that changed) clear of the bar, and calls back once it has arrived.
  const glideTo = (el, inside, done) => {
    const sc = scroller.current;
    if (!el || !sc) { done?.(); return; }
    const at = (x) => sc.scrollTop + x.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    const bar = document.querySelector('[data-testid="mv-bar"]')?.offsetHeight || 0;
    let top = at(el) - UNDER_NAV;
    // The bar, and the note above it.
    if (inside) top = Math.max(top, Math.min(at(inside) - UNDER_NAV, at(inside) + inside.offsetHeight + bar + 60 - sc.clientHeight));
    // The dates sit under the photo, before the chips come in: the very top.
    if (el === sectionEls.current.dates) top = 0;
    top = Math.round(Math.max(0, Math.min(top, sc.scrollHeight - sc.clientHeight)));
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    sc.scrollTo({ top, behavior: still ? "auto" : "smooth" });
    // Arrived, or stopped on the way (they took hold of the page).
    let last = -1, same = 0, tries = 0;
    const t = setInterval(() => {
      const y = sc.scrollTop;
      same = Math.abs(y - last) < 1 ? same + 1 : 0;
      last = y;
      if (Math.abs(y - top) < 2 || same >= 4 || ++tries > 30) { clearInterval(t); done?.(); }
    }, 70);
  };
  // Goes to the highest thing that changed, and marks everything that did.
  const landOn = (next, wait = 60) => {
    const run = ++landRun.current;
    setMarks({});
    setTimeout(() => {
      const spots = Object.keys(next).map((k) => ({ k, el: cardEls.current[k] || sectionEls.current[k] })).filter((x) => x.el);
      if (run !== landRun.current || !spots.length) return;
      spots.sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top);
      const { k, el } = spots[0];
      const rooms = /^(Rooms|Meal)/.test(next[k]) ? el.querySelector('[data-testid^="mv-yourrooms-"]') : null;
      glideTo(el, rooms, () => {
        if (run !== landRun.current) return;
        setMarks(next);
        setTimeout(() => { if (run === landRun.current) setMarks({}); }, 4200);
      });
    }, wait);
  };
  // What a list of changes marks: as made, or as put back by Undo or Discard.
  const marksFor = (list, back = false) => {
    const out = {};
    list.forEach(({ key }) => {
      const id = key.replace(/^(add|rm|rooms|meals)-/, "");
      if (key.startsWith("rooms-")) out[id] = back ? "Rooms changed back" : "Rooms changed";
      else if (key.startsWith("meals-")) out[id] = back ? "Meal plan changed back" : "Meal plan changed";
      else if (key.startsWith(back ? "rm-" : "add-")) out[id] = back ? "Added back" : "Added";
      else if (key === "flights") out.flights = "Updated";
      else if (key === "start" || key === "nights" || key === "who") out.dates = "Updated";
    });
    // Only resorts taken off: there is no card to go to, so the count.
    return Object.keys(out).length ? out : { count: "Updated" };
  };

  if (!deal) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ fontSize: 15, fontWeight: 700, color: C.head }}>This plan isn't on this phone</p>
        <button onClick={() => navigate("/maldives-lab")} style={primaryBtn()}>Open the Maldives demo</button>
      </div>
    );
  }

  const latest = latestVersion(deal);
  const version = deal.versions.find((v) => v.id === (params.get("v") || deal.draft?.baseId)) || latest;
  const isLatest = version.id === latest.id;
  const draftHere = deal.draft?.baseId === version.id ? deal.draft.mv : null;
  const changes = draftHere ? changeItems(version.mv, draftHere) : [];
  const dirty = changes.length > 0;
  const mv = dirty ? draftHere : version.mv;
  const numbers = planNumbers(mv);
  // A group: the rooms line under the heading, and one strip above the resorts
  // when no resort can do what they asked for, rather than one on every card.
  const ctx = mvCtx(mv);
  const group = mvGroup(ctx);
  const noneFit = !!mv.rooms && !anyResortFits(ctx);
  const counts = new Set(mv.options.map((o) => roomsCount(mvResort(o.resortId), o.split, ctx)));
  const nextNum = Math.max(...deal.versions.map((v) => v.num)) + 1;

  // Every change goes through here: it starts (or continues) the draft on the
  // version on screen.
  const edit = (fn) => patchDeal(deal.id, (d) => {
    const base = d.versions.find((v) => v.id === version.id);
    const cur = d.draft?.baseId === version.id ? d.draft.mv : draftOf(null, base);
    return { draft: { baseId: version.id, mv: fn(cur) } };
  });

  const qs = `?v=${version.id}`;
  const openResort = (id, rooms = false) => navigate(`/maldives/trip/${deal.id}/resort/${id}${qs}${rooms ? "&at=rooms" : ""}`, { state: { fromTrip: true } });

  // ─── Customise: three things to change ───
  //   Travel dates   the same who-and-when steps a new Maldives trip uses,
  //                  then the trip is built again as the next version
  //   Add resort     the full list of resorts not on the plan
  //   Change rooms   scrolls to the first resort and points at its Change rooms
  const pointAt = (selector) => {
    const el = document.querySelector(selector);
    const sc = scroller.current;
    if (!el || !sc) return;
    sc.scrollTo({ top: sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 220, behavior: "smooth" });
    // After the scroll lands, so the ring happens where they are looking.
    setTimeout(() => {
      el.classList.remove("point-at");
      void el.offsetWidth;
      el.classList.add("point-at");
      setTimeout(() => el.classList.remove("point-at"), 2600);
    }, 520);
  };
  const customise = (key) => {
    setCustomiseOpen(false);
    if (key === "dates") navigate(`/build?dest=Maldives&mvEdit=${deal.id}&v=${version.id}`);
    else if (key === "add") navigate(`/maldives/trip/${deal.id}/add${qs}`);
    else if (key === "rooms") setTimeout(() => pointAt(`[data-testid="mv-rooms-${mv.options[0]?.resortId}"]`), 240);
  };
  const pillHidden = pillAway || !!toast || topSeen || customiseOpen;

  // A resort coming off: go to its card, let it close up, then take it out. The
  // resort that follows slides into its place.
  const takeOff = (id, change, note) => {
    const run = ++landRun.current;
    setMarks({});
    const el = cardEls.current[id];
    const sc = scroller.current;
    const y = el && sc ? el.getBoundingClientRect().top - sc.getBoundingClientRect().top : 0;
    const close = () => {
      setLeaving(id);
      setTimeout(() => {
        edit(change);
        setLeaving(null);
        flash(note);
        if (run !== landRun.current) return;
        // The place it had, or the last card when it was the last one.
        const at = mv.options.findIndex((o) => o.resortId === id);
        const next = mv.options[at + 1] || mv.options[at - 1];
        if (next) setTimeout(() => { if (run === landRun.current) glideTo(cardEls.current[next.resortId]); }, 80);
      }, 480);
    };
    if (el && sc && (y < 0 || y > sc.clientHeight * 0.5)) glideTo(el, null, () => setTimeout(close, 180));
    else setTimeout(close, 160);
  };
  const removeOption = (id) => {
    setRemoving(null);
    takeOff(id, (m) => ({ ...m, options: m.options.filter((o) => o.resortId !== id) }), `${mvResort(id)?.name} removed`);
  };

  // Save: the bar fetches the latest price from each resort and the flights,
  // the way Save Itinerary does on every trip, then the next version is made.
  const save = () => {
    setSaving(0);
    const landing = marksFor(changes);
    const tick = setInterval(() => setSaving((n) => (n == null ? n : n + 1)), 900);
    setTimeout(() => {
      clearInterval(tick);
      const v = makeVersion(deal.id, nextNum, mv);
      patchDeal(deal.id, (d) => ({ versions: [...d.versions, v], draft: null, img: mvHero(mvResort(mv.options[0]?.resortId)) }));
      setSaving(null);
      setShowChanges(false);
      setParams({ v: v.id }, { replace: true });
      flash(`Saved as V${nextNum} with the latest prices`);
      landOn(landing, 250);
    }, 2700);
  };

  const undo = (c) => {
    // Undoing an added resort takes its card off, the same as removing it.
    if (c.key.startsWith("add-")) { takeOff(c.key.slice(4), c.undo, `${c.title} undone`); return; }
    edit((m) => c.undo(m));
    flash(`${c.title} undone`);
    landOn(marksFor([c], true));
  };

  const discard = () => {
    const landing = marksFor(changes, true);
    patchDeal(deal.id, { draft: null });
    setShowChanges(false);
    flash("Changes discarded");
    landOn(landing, 120);
  };

  // The trip's own photo, never one of its resorts', so the top of the page
  // does not read as the first option.
  const heroImg = MV_TRIP_HERO;
  const priceLabel = numbers.from == null ? "On request" : fmtINR(numbers.from);
  // The bar is for one resort: its price, PDF and Call consultant. With
  // several there is no single price to show, so the bar comes off, PDF moves
  // up beside Customise, and the bar only comes back to save changes.
  const showBar = numbers.single || dirty || saving != null;
  const pdfBtn = (top = false) => (
    <button data-testid={top ? "mv-pdf-top" : "mv-pdf"} style={top ? {
      flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5,
      padding: "8px 12px", borderRadius: 999, border: `1.5px solid ${C.div}`, background: C.white, color: "#027A48",
      cursor: "pointer", fontFamily: "inherit", fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap",
    } : { display: "flex", alignItems: "center", gap: 5, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: "#027A48", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
      <Download size={top ? 13 : 15} /> PDF
    </button>
  );

  return (
    <div style={{ position: "relative", height: "100%", background: C.white, overflow: "hidden" }}>
      <div ref={scroller} className="hide-scrollbar" style={{ height: "100%", overflowY: "auto", paddingBottom: dirty ? 150 : showBar ? 110 : 40 }}>
        <SectionNav sections={NAV} elFor={elFor} title={`Your Maldives Trip · ${mv.nights}N`} onBack={() => navigate(-1)} variant="soft" />

        {/* ── Hero ── */}
        <div style={{ position: "relative", height: 250 }}>
          <img src={heroImg} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)" }} />
          <button aria-label="Back" onClick={() => navigate(-1)} style={{ position: "absolute", top: 14, left: 14, width: 36, height: 36, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.9)", display: "grid", placeItems: "center", cursor: "pointer" }}>
            <ArrowLeft size={18} color={C.head} />
          </button>
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#fff", letterSpacing: "-0.3px" }}>Your Maldives Trip · {mv.nights}N</h1>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: "rgba(255,255,255,0.25)", border: "1px solid rgba(255,255,255,0.5)", padding: "3px 8px", borderRadius: 999 }}>V{version.num}</span>
          </div>
        </div>

        {/* ── The trip's facts, and the one way to change them ──
            The same row as a Bali, Vietnam or Thailand trip: the dates and
            who is going on the left, an outlined Customise on the right.
            Adults and children are icons with their counts. */}
        <div style={{ padding: "12px 16px 10px", display: "flex", alignItems: "center", gap: 12 }}>
          <p ref={setEl("dates")} data-testid="mv-facts" className={marks.dates ? "mv-land-tint" : undefined} style={{ margin: 0, flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", fontSize: 13.5, fontWeight: 700, color: C.head }}>
            <span>{dateRange(mv.start, mv.nights)}</span>
            <span style={{ color: C.inact, fontWeight: 500 }}>·</span>
            <span aria-label={`${mv.adults} adult${mv.adults === 1 ? "" : "s"}`} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><User size={14} color={C.sub} />{mv.adults}</span>
            {mv.children > 0 && (
              <span aria-label={`${mv.children} child${mv.children === 1 ? "" : "ren"}`} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Baby size={14} color={C.sub} />{mv.children}</span>
            )}
          </p>
          <button ref={setTopCustomiseEl} data-testid="mv-customise" onClick={() => setCustomiseOpen(true)} style={{
            flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 6,
            padding: "8px 13px 8px 11px", borderRadius: 999,
            border: `1.5px solid ${C.p300}`, background: C.white, color: C.p600,
            cursor: "pointer", fontFamily: "inherit", fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap",
          }}>
            <Pencil size={13} color={C.p600} /> Customise
          </button>
          {!numbers.single && pdfBtn(true)}
        </div>

        {!isLatest && (
          <div style={{ margin: "12px 16px 0", display: "flex", gap: 8, padding: "10px 12px", borderRadius: 12, background: C.bg }}>
            <Info size={15} color={C.sub} style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ margin: 0, flex: 1, fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>
              This is V{version.num}, an earlier version. Changes you save here become V{nextNum}.{" "}
              <button onClick={() => setParams({ v: latest.id })} style={{ border: "none", background: "none", padding: 0, color: C.p600, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: 12.5 }}>Open V{latest.num}</button>
            </p>
          </div>
        )}

        {/* ── Resorts ── */}
        <section ref={setEl("resorts")} style={{ padding: "14px 16px 0", borderTop: `8px solid ${C.bg}`, marginTop: 4 }}>
          <h2 data-testid="mv-options-title" style={{ margin: group ? "0 0 4px" : "0 0 14px", fontSize: 18, fontWeight: 700, color: C.head }}>
            Your resort options <span ref={setEl("count")} className={marks.count ? "mv-land-tint" : undefined} style={{ display: "inline-block", color: C.sub, fontWeight: 600 }}>({mv.options.length})</span>
          </h2>
          {group && (
            <p data-testid="mv-rooms-line" style={{ margin: "0 0 14px", fontSize: 13, color: C.sub, lineHeight: "19px" }}>
              {counts.size === 1 && ![...counts][0].includes(",")
                ? <><b style={{ color: C.head }}>{[...counts][0]}</b> at every resort, for {mvWho(ctx)}</>
                : mv.rooms
                  ? <>You asked for <b style={{ color: C.head }}>{roomsLabel(mvWanted(ctx))}</b> for {mvWho(ctx)}. Each resort shows the rooms you get.</>
                  : <>Each resort shows the rooms you get, for {mvWho(ctx)}.</>}
            </p>
          )}
          {noneFit && (
            <RoomsNote stayKey={`mv:${deal.id}`} style={{ marginBottom: 14 }}>
              {`No resort fits ${mvWho(ctx)} in ${roomsLabel(mvWanted(ctx))}, so each one shows the fewest rooms that fit.`}
            </RoomsNote>
          )}
          <div>
            {numbers.options.map((o, i) => (
              // The gap above each card belongs to it, so it closes up with it.
              <div key={o.resortId} ref={(el) => { cardEls.current[o.resortId] = el; }} data-testid={`mv-slot-${o.resortId}`} className={`mv-slot${leaving === o.resortId ? " leaving" : ""}`}>
                <div style={{ minHeight: 0 }}>
                <div style={{ height: i ? 18 : 0 }} />
                <div style={{ margin: "0 0 7px", minHeight: 20, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".6px", color: C.sub }}>OPTION {i + 1}</span>
                  {marks[o.resortId] && !/^(Rooms|Meal)/.test(marks[o.resortId]) && (
                    <DoneChip testid={`mv-mark-${o.resortId}`}>{marks[o.resortId]}</DoneChip>
                  )}
                </div>
                <MvOptionCard landed={marks[o.resortId]} option={o} ctx={ctx} group={group} forWho={mvWho(ctx)}
                  note={noneFit ? null : mvRoomsNote(mvResort(o.resortId), o.split, ctx)} noteKey={`mv:${deal.id}:${o.resortId}`}
                  onOpen={() => openResort(o.resortId)} onRooms={() => openResort(o.resortId, true)}
                  onRemove={() => setRemoving(o.resortId)} onGallery={(start) => setGallery({ resortId: o.resortId, start })}
                  onInclusions={setIncOf} />
                </div>
              </div>
            ))}
          </div>
          {mv.options.length >= MAX_OPTIONS && (
            <p style={{ margin: "12px 0 0", fontSize: 12, color: C.sub }}>That's {MAX_OPTIONS} resorts, the most one plan compares. Remove one to add another.</p>
          )}
        </section>

        {/* ── Similar resorts: in place of Add another resort. A row to
            scroll sideways, and View all for the full list. ── */}
        {mv.options.length < MAX_OPTIONS && (
          <SimilarResorts mv={mv}
            onOpen={(id) => navigate(`/maldives/trip/${deal.id}/resort/${id}${qs}`, { state: { fromTrip: true } })}
            onViewAll={() => navigate(`/maldives/trip/${deal.id}/add${qs}`)} />
        )}

        <Divider />

        {/* ── Flights: the section every trip has ── */}
        <section ref={setEl("flights")} style={{ padding: "0 16px" }}>
          <div className={marks.flights ? "mv-land-ring" : undefined} style={{ borderRadius: 14 }}>
          <MvFlights autoOpen={flightsOpen} sel={mv.flights} people={numbers.people} start={mv.start} nights={mv.nights} total={numbers.flights}
            onSet={(sel) => { edit((m) => ({ ...m, flights: sel, flightsFactor: 1 })); flash(sel ? `Flights from ${sel.city} added to every option` : "Flights removed"); landOn({ flights: "Updated" }, 260); }} />
          </div>
        </section>

        <Divider />

        {/* ── Consultant: the same section as every trip ── */}
        <div ref={setEl("consultant")}>
          <ConsultantSection consultant={consultant} onVersionChange={() => {}} />
        </div>

        <Divider />

        {/* ── Reviews: the Google card every trip shows ── */}
        <section ref={setEl("reviews")} style={{ padding: "0 16px" }}>
          <p style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 12px" }}>Reviews</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, borderRadius: 12, padding: "8px 12px", boxShadow: "0 1px 8px rgba(0,0,0,0.05)" }}>
              <SourceLogo source="google" size={20} />
              <span style={{ fontSize: 18, fontWeight: 700, color: C.head }}>4.6</span>
              <span style={{ fontSize: 12, color: C.sub }}>/5</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: C.sub }}>1,000+ Google reviews</p>
          </div>
          {mvReviews.slice(0, 3).map((r, i) => (
            <div key={i} style={{ background: C.white, borderRadius: 12, padding: 14, boxShadow: "0 1px 6px rgba(0,0,0,0.04)", borderLeft: `3px solid ${C.p300}`, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.p100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: C.p600 }}>{r.name[0]}</div>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: C.head, margin: 0 }}>{r.name}</p>
                    <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>{r.dest}</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 1 }}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={10} fill="#FBBC05" color="#FBBC05" strokeWidth={0} />)}</div>
              </div>
              <p style={{ fontSize: 11.5, lineHeight: "16px", color: C.sub, margin: 0 }}>&ldquo;{r.text}&rdquo;</p>
            </div>
          ))}
        </section>

        <Divider />

        {/* ── Cost: the same rows as every trip ── */}
        <section ref={setEl("cost")} style={{ padding: "0 16px" }}>
          <p style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 12px" }}>Cost breakdown</p>
          <MvCost numbers={numbers} estimate={dirty} ctx={group ? ctx : null} />
        </section>
        <div style={{ height: 20 }} />
      </div>

      {/* ── The bar, as every trip has it ── */}
      {showBar && <div ref={setBarEl} data-testid="mv-bar" style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 40 }}>
        {/* The changes since this version, each with Undo */}
        {dirty && saving == null && (
          <div style={{ background: C.white, borderTop: `1px solid ${C.div}`, boxShadow: "0 -6px 20px rgba(0,0,0,0.07)" }}>
            <button data-testid="mv-changes" onClick={() => setShowChanges((x) => !x)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "11px 16px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              <Sparkles size={14} color={C.p600} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: C.head, flex: 1, textAlign: "left" }}>
                {changes.length} change{changes.length !== 1 ? "s" : ""} since your last version
              </span>
              {showChanges ? <ChevronDown size={16} color={C.sub} /> : <ChevronUp size={16} color={C.sub} />}
            </button>
            {showChanges && (
              <div style={{ padding: "0 16px 12px", maxHeight: 220, overflowY: "auto" }}>
                {changes.map((c) => (
                  <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderTop: `1px solid ${C.bg}` }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: C.head }}>{c.title}</p>
                      <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, lineHeight: 1.4 }}>{c.detail}</p>
                    </div>
                    {c.undoable === false ? (
                      <span style={{ flexShrink: 0, fontSize: 11, color: C.inact }}>Saved with the trip</span>
                    ) : (
                      <button data-testid={`mv-undo-${c.key}`} onClick={() => undo(c)} style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 8, border: `1px solid ${C.div}`, background: C.white, fontSize: 12, fontWeight: 600, color: C.head, cursor: "pointer", fontFamily: "inherit" }}>
                        Undo
                      </button>
                    )}
                  </div>
                ))}
                <button data-testid="mv-discard" onClick={discard} style={{ width: "100%", marginTop: 10, padding: "10px 0", borderRadius: 10, border: `1px solid ${C.div}`, background: C.white, color: C.sub, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Discard all changes
                </button>
              </div>
            )}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 16px 14px", background: C.white, borderTop: `1px solid ${C.div}`, boxShadow: dirty ? "none" : "0 -6px 20px rgba(0,0,0,0.05)" }}>
          {saving != null ? (
            <div data-testid="mv-fetching" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "2px 0" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2.5px solid ${C.p100}`, borderTopColor: C.p600, animation: "spin 0.8s linear infinite", flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.head }}>Fetching your price, please wait…</p>
                <p style={{ margin: "1px 0 0", fontSize: 11.5, color: C.sub }}>{FETCH_MSGS[saving % FETCH_MSGS.length]}</p>
              </div>
            </div>
          ) : (
            <>
              {numbers.single ? (
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 11, color: C.sub }}>{dirty ? "Indicative total" : "Final price"}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <p data-testid="mv-bar-price" style={{ margin: 0, fontSize: 17, fontWeight: 800, color: numbers.from == null ? C.wText : C.head }}>{priceLabel}</p>
                  <button onClick={() => { const el = sectionEls.current.cost; if (el && scroller.current) scroller.current.scrollTo({ top: el.offsetTop - UNDER_NAV, behavior: "smooth" }); }} aria-label="View cost breakdown" style={{ background: "none", border: "none", padding: 2, cursor: "pointer", display: "inline-flex", lineHeight: 0 }}>
                    <Info size={15} color={C.sub} />
                  </button>
                </div>
                <p style={{ margin: "2px 0 0", fontSize: 10.5, color: C.inact }}>
                  {dirty ? (mv.flights ? "Not saved yet · flight prices are tentative" : "Not saved yet") : `Quote generated on ${new Date(version.pricedAt || version.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                </p>
              </div>
              ) : (
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: C.head }}>Not saved yet</p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: C.inact }}>Save to see the latest price for each resort</p>
              </div>
              )}
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                {dirty ? (
                  <button data-testid="mv-save" onClick={save} style={{ padding: "12px 18px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)" }}>
                    Save Itinerary
                  </button>
                ) : (
                  <>
                    {pdfBtn()}
                    <button style={{ display: "flex", alignItems: "center", gap: 6, padding: "12px 18px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)" }}>
                      <Phone size={15} /> Call consultant
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>}

      {/* The floating Customise, above the bar, the same button as the one
          beside the dates. */}
      <div style={{ position: "absolute", inset: 0, zIndex: 45, pointerEvents: "none", overflow: "hidden" }}>
        <button data-testid="mv-customise-float" onClick={() => setCustomiseOpen(true)} aria-hidden={pillHidden} style={{
          position: "absolute", right: 14, bottom: (showBar ? barH : 0) + 12, pointerEvents: pillHidden ? "none" : "auto",
          transform: pillHidden ? "translateX(calc(100% + 22px))" : "none", opacity: pillHidden ? 0 : 1,
          transition: "transform 0.26s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease-out, bottom 0.18s ease-out",
          display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 14px 9px 12px", borderRadius: 999,
          border: `1.5px solid ${C.p300}`, background: C.white, color: C.p600, cursor: "pointer", fontFamily: "inherit",
          fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 6px 20px rgba(24,30,76,0.18)",
        }}>
          <Pencil size={14} color={C.p600} /> Customise
        </button>
      </div>

      {/* For ?open=rooms: runs Change rooms without the sheet. */}
      <button data-testid="mv-customise-rooms-run" onClick={() => customise("rooms")} style={{ display: "none" }} aria-hidden />
      <Sheet open={customiseOpen} title="What would you like to change?" onClose={() => setCustomiseOpen(false)}>
        <div data-testid="mv-customise-sheet" style={{ padding: "6px 16px 18px" }}>
          {[
            { key: "dates", label: "Travel dates", Icon: Calendar },
            { key: "add", label: "Add resort", Icon: Building2, off: mv.options.length >= MAX_OPTIONS ? `You have ${MAX_OPTIONS} resorts, the most one plan compares. Remove one to add another.` : null },
            { key: "rooms", label: "Change rooms", Icon: BedDouble },
          ].map(({ key, label, Icon, off }, i) => (
            <button key={key} data-testid={`mv-customise-${key}`} disabled={!!off} onClick={() => customise(key)} style={{
              display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left",
              padding: "11px 2px", border: "none", background: "none", cursor: off ? "default" : "pointer", fontFamily: "inherit",
              borderTop: i ? `1px solid ${C.bg}` : "none",
            }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: off ? C.bg : C.p100, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Icon size={17} color={off ? C.inact : C.p600} />
              </span>
              <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 700, color: off ? C.inact : C.head }}>
                {label}
                {off && <span style={{ display: "block", marginTop: 1, fontSize: 12, fontWeight: 500, lineHeight: "17px", color: C.sub }}>{off}</span>}
              </span>
              {!off && <ChevronRight size={18} color={C.inact} style={{ flexShrink: 0 }} />}
            </button>
          ))}
        </div>
      </Sheet>

      {(() => {
        const o = numbers.options.find((x) => x.resortId === removing);
        const last = mv.options.length <= 1;
        return (
          <Confirm open={!!removing} testid="mv-remove-confirm"
            title={last ? "Keep at least one resort" : `Remove ${mvResort(removing)?.name}?`}
            body={last ? "A plan needs one resort. Add the one you'd rather have, then remove this one." : "It comes off this plan when you save. Earlier versions keep it, and you can add it back any time."}
            box={o && (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img src={mvHero(o.p.resort)} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: "cover" }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: C.head }}>{o.p.resort.name}</span>
                  <span style={{ display: "block", fontSize: 12, color: C.sub }}>Option {o.index + 1}</span>
                </span>
                <span style={{ fontSize: 15, fontWeight: 800, color: o.total != null ? C.head : C.wText }}>{o.total != null ? fmtINR(o.total) : "On request"}</span>
              </div>
            )}
            action={last ? "Add another resort" : "Remove resort"}
            onAction={() => { if (last) { setRemoving(null); navigate(`/maldives/trip/${deal.id}/add${qs}`); } else removeOption(removing); }}
            onClose={() => setRemoving(null)} />
        );
      })()}

      <InclusionsSheet target={incOf} onClose={() => setIncOf(null)} />

      {gallery && (
        <PhotoGallery title={mvResort(gallery.resortId)?.name} photos={mvPhotos(mvResort(gallery.resortId))} start={gallery.start} onClose={() => setGallery(null)} />
      )}

      <Toast text={toast} bottom={dirty ? (showChanges ? 230 : 150) : showBar ? 108 : 24} />
    </div>
  );
}
