import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, RotateCcw, ChevronRight } from "lucide-react";
import { C } from "../../data";
import { mvDemoDeals, mvDemoWithDraft } from "../../data/maldivesPlan";

// ─── The whole Maldives flow, on one page ───
//
// Every screen and every case of the new Maldives flow, listed down the left
// and shown live in the phone on the right. Each step opens the real screen in
// the state it describes, so the phone can still be tapped through from there.
// Each step starts from the same two demo plans, so the steps can be taken in
// any order and look the same every time.

const T = (id) => `/maldives/trip/demo_mv${id || ""}`;
const R = (resort, q = "") => `/maldives/trip/demo_mv/resort/${resort}?v=demo_mv_v2${q}`;

const GROUPS = [
  {
    title: "A new customer",
    steps: [
      { id: "pick", title: "Pick the Maldives", url: "/build", note: "Bali, Vietnam, Thailand, Maldives, Mauritius and New Zealand, photo and name only. Tap Maldives: it goes through the same steps as Bali, Vietnam and Thailand. Mauritius and New Zealand open the lead form, as today." },
      { id: "form", title: "Who is travelling", url: "/build?dest=Maldives", note: "The same screen for Bali, Vietnam, Thailand and the Maldives: your name, Adults (18 years and above) and Children (0 to 17 years) with minus and plus. Each child added gets an age to pick, Under 1 to 17. Rooms starts at 1 and only the customer changes it. At least 2 adults. Continue stays grey until the name and every age are in." },
      { id: "dates", title: "Travel dates", url: "/build?dest=Maldives&step=2", note: "The same calendar Bali, Vietnam and Thailand use. Tap a start date and 4 nights are laid out. Under 3 nights: We recommend at least 3 nights, with Make it 3. Over 6: We recommend at most 6 nights, with Make it 6. Neither blocks. Build my trip builds the itinerary." },
      { id: "building", title: "Building the itinerary", url: "/maldives/new?demo=1", note: "The same loader Bali, Vietnam and Thailand show, with the Maldives' own steps: Resorts, Rooms, Meals, Price. No Transfers step. The resorts being looked at stand in for reels. The itinerary opens with three resort options and is saved in My Plans." },
    ],
  },
  {
    title: "My Plans",
    steps: [
      { id: "plans", title: "One card per plan", url: "/plan", note: "Maldives plans only: nothing to confirm and pay, no plans to compare and choose. One card per plan, with no resort names: Maldives, nights, version, travel date, travellers, number of quotes, the price and when it was generated. Four plans cover every case: one version with one quote (exact price), one version with three quotes (Starting from), two versions with several quotes, and two versions where V2 kept one quote. Open the earlier versions to see the same details for each. View/Edit opens the plan; there is no Compare." },
    ],
  },
  {
    title: "The trip",
    steps: [
      { id: "trip", title: "Your Maldives trip", url: T(), note: "The trip's own photo at the top, never a resort's. Under it the dates, an adult icon with the count and a child icon with the count, and Customise, as on a Bali or Vietnam trip. Then Your resort options with the count. Each card: photos with dots (tap for the gallery), the name with a round chevron (the whole card opens the resort), stars and ratings, Seaplane or Speedboat and the resort's amenities as chips, then Your rooms in a panel of its own, and the price. Each room has its view and pool in brackets (Sunset view, Private pool). Under the rooms, once for the whole stay: Meal plan, with one line on what it means, and Inclusions and exclusions, which opens a sheet. The meal plan is not changed here, only on the resort page." },
      { id: "customise", title: "Customise", url: T("?open=customise"), note: "What would you like to change? Three rows: Travel dates, Add resort and Change rooms. Add resort opens the full list of resorts; with four on the plan it is greyed out and says to remove one first. Scroll down and the same Customise button floats above the bar, out of the way while you scroll, back when you stop." },
      { id: "edit-dates", title: "Customise: travel dates", url: "/build?dest=Maldives&mvEdit=demo_mv&v=demo_mv_v2", note: "The travel dates screen of a new trip, with the title beside the back arrow and no steps above it, already on this trip's dates. Build my trip runs the loader and saves the next version with live prices. The resorts on the plan stay, with their rooms re-split for the nights; with fewer than three, resorts are added to make three." },
      { id: "change-rooms", title: "Customise: change rooms", url: T("?open=rooms"), note: "Scrolls to the first resort option and makes its Change rooms button pulse, the way Change hotel does on a Bali or Vietnam trip." },
      { id: "remove", title: "Remove a resort", url: T("?open=remove:centara-mirage"), note: "Asks first, the way the app confirms everywhere: what will happen, the resort in a grey box, Remove resort, Go back. The page goes to that card, which closes up. A plan can't drop its last resort: it offers to add another instead." },
      { id: "flights", title: "Flights", url: T("?at=flights"), note: "The flights section every trip has: Flying from with Change city, International flights, and the app's flight card with the fare, outbound and return, Change and Remove, and the flight details. The same flights go with every resort." },
      { id: "flights-add", title: "Add or change flights", url: T("?open=flights"), note: "Pick the city you fly from, then a return flight to Malé. Prices are for everyone travelling." },
      { id: "changes", title: "Unsaved changes, then save", url: T("?open=changes"), note: "The same panel as a Bali or Vietnam trip: N changes since your last version, each with Undo, and Discard all changes. The bar says Indicative total, Not saved yet, and Save Itinerary, which fetches the latest prices in the bar and saves the next version. After Save or Undo the page scrolls to what changed and a ring marks it." },
      { id: "cost-one", title: "Cost breakdown, several resorts", url: T("?at=cost"), note: "A pill per resort on the plan. Pick one and the rows are that resort's: Flights, Hotels, Taxes and the Total, the same rows as a Bali or Vietnam trip." },
      { id: "cost-all", title: "Cost breakdown, one resort", url: "/maldives/trip/demo_mv_single?at=cost", note: "With one resort on the plan there are no pills, just its Hotels, Taxes and Total." },
      { id: "v1", title: "An earlier version", url: T("?v=demo_mv_v1"), note: "V1 had three resorts and no flights. It says it's an earlier version; anything saved from here becomes V3." },
      { id: "single", title: "A plan with one resort", url: "/maldives/trip/demo_mv_single", note: "The St. Regis for 5 nights. One option, so the bar shows the total, not \"Starting from\"." },
    ],
  },
  {
    title: "A resort",
    steps: [
      { id: "resort", title: "Resort page", url: R("oblu-ailafushi"), note: "The hotel page, for a resort: photos, check-in and check-out with nights and travellers, the honest bit, about, your room split (each set of rooms with its meal plan, inclusions and exclusions), amenities, the resort's documents to download, ratings and reviews, policies and questions. No similar resorts: another resort is added from Add resort." },
      { id: "rooms", title: "Your room split", url: R("oblu-ailafushi", "&at=rooms"), note: "Your split first, marked On your trip, with its price. Each set of rooms has one meal plan: Change shows every plan, what it covers and what it adds. Then Other ways to stay: the top four, straight away, each at its exact price. Select one and a confirmation shows Now and New before the split changes; it then waits on the trip, ready to save. Last: Make your own combination." },
      { id: "request", title: "A split priced on request", url: R("oblu-ailafushi", "&at=rooms&split=beach3-water1"), note: "The water villa needs two nights, so 3N + 1N is On request. Selecting it asks first: Request price, with your split now and the new one side by side." },
      { id: "own", title: "Room split, adding a resort", url: R("soneva-fushi", "&at=rooms"), note: "Opened from Add resort: the lowest priced split is already chosen, and the bar has its exact price and Add resort. Other ways to stay shows the top four; pick one and the bar changes to it. Make your own combination sits under them." },
      { id: "combo", title: "Make your own combination", url: R("soneva-fushi", "&own=1"), note: "Every room at the resort, and nothing above them. Each has Select number of nights, a dropdown; opening it on an empty room fills in the nights still free. Asking for more than are free says Only 1 night left and keeps what it had. Tap a room for its details, and pick its nights. Once every night has a room, Fetch price; once the price is back, Select. The combination then leads the room split list, where its meal plan can be changed, and is added to the plan or replaces the split on the trip." },
      { id: "meal", title: "Inclusions and exclusions", url: R("cocogiri", "&at=inclusions"), note: "Said once for a set of rooms, in a sheet: the meals, what is in each room, then general, special, honeymoon, birthday and anniversary inclusions, then Not included. Change the meal plan and both lists follow it." },
      { id: "add", title: "Add resort", url: "/maldives/trip/demo_mv/add?v=demo_mv_v2", note: "From Customise, Add resort, or View all under Similar resorts. Built like the change-hotel screen: photos with the dots under them (tap for the gallery), the name with a round chevron, stars and scores, the atoll, Seaplane or Speedboat and the amenities as chips, the rooms the price is for (with the meal plan and Inclusions and exclusions), and the price. Quick filters and Sort and filters sit at the bottom: sort by price or rating." },
      { id: "adding", title: "Adding a new resort", url: R("cocogiri"), note: "Opened from Add resort: the lowest priced room split is already chosen, so the bar has its exact price and Add resort. The trip then scrolls to the new resort, rings its card and marks it Added. Save Itinerary fetches the latest prices and saves the version." },
    ],
  },
];
const STEPS = GROUPS.flatMap((g) => g.steps);
const DEALS_KEY = "30s_deals_v1";

// Put the demo plans back, leaving any plan made in the phone where it is.
function seed(withDraft) {
  try {
    sessionStorage.setItem("30s_demo_user", "lead");
    sessionStorage.setItem("30s_mv_flow", "1");
    const demo = withDraft ? mvDemoWithDraft() : mvDemoDeals();
    const ids = new Set(demo.map((d) => d.id));
    const now = JSON.parse(localStorage.getItem(DEALS_KEY) || "[]").filter((d) => !ids.has(d.id));
    localStorage.setItem(DEALS_KEY, JSON.stringify([...demo, ...now]));
  } catch { /* private window */ }
}

export default function MaldivesPrototype() {
  const [params, setParams] = useSearchParams();
  const [load, setLoad] = useState(0);
  const [src, setSrc] = useState(null);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const step = STEPS.find((s) => s.id === params.get("step")) || STEPS[0];
  const index = STEPS.indexOf(step);

  useEffect(() => {
    // Side by side while the phone can stay at least 60% size next to the
    // list; below that, the list goes on top.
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
    const t = setTimeout(() => { seed(!!step.draft); setSrc(step.url); }, 150);
    return () => clearTimeout(t);
  }, [step, load]);

  const go = (id) => setParams({ step: id });
  // Keep the current step in view as Next walks down the list.
  useEffect(() => {
    document.querySelector(`[data-testid=step-${step.id}]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);
  const n = useMemo(() => (id) => STEPS.findIndex((s) => s.id === id) + 1, []);

  const panel = (
    <div style={{ width: narrow ? "100%" : 380, flexShrink: 0, background: C.white, borderRadius: narrow ? 0 : 20, boxShadow: narrow ? "none" : "0 8px 30px rgba(16,24,40,0.08)", display: "flex", flexDirection: "column", maxHeight: narrow ? "none" : "calc(100vh - 32px)" }}>
      <div style={{ padding: "20px 20px 12px", borderBottom: `1px solid ${C.div}` }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: ".7px", color: C.p600 }}>30 SUNDAYS · PROTOTYPE</p>
        <h1 style={{ margin: "6px 0 4px", fontSize: 21, lineHeight: "27px", color: C.head }}>Maldives: build and customise</h1>
        <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "19px" }}>One itinerary with resorts to compare, built and changed in the app. Pick a step; the phone opens there and you can keep tapping.</p>
        <a href="/maldives-requirements.html" target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, fontSize: 13, fontWeight: 700, color: C.p600 }}>Read the requirement document</a>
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
            <iframe key={`${step.id}-${load}`} title="Maldives prototype" src={src} style={{ width: 390, height: 864, border: "none", display: "block" }} />
          ) : (
            <div style={{ height: "100%", display: "grid", placeItems: "center", fontSize: 13, color: C.inact }}>Loading…</div>
          )}
        </div>
      </div>
    </div>
  );

  // On a narrow screen the list would push the phone out of sight, so it
  // folds into one picker with Back and Next, and the phone sits right under.
  const compact = (
    <div style={{ width: "100%", background: C.white, padding: "12px 12px 10px", boxSizing: "border-box", borderBottom: `1px solid ${C.div}` }}>
      <p style={{ margin: "0 0 8px", fontSize: 10.5, fontWeight: 800, letterSpacing: ".6px", color: C.p600 }}>MALDIVES PROTOTYPE · STEP {index + 1} OF {STEPS.length}</p>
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
