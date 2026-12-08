import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, LayoutList, Sparkles, FileText, RotateCcw } from "lucide-react";
import { C } from "../../data";
import { useDeals } from "../../data/deals";
import { mvDemoDeals, mvHero, mvResort } from "../../data/maldivesPlan";

// ─── Maldives: the whole flow, from one page ───
//
// The new Maldives flow lives on its own routes until it is approved. This
// page turns it on for the tab (picking the Maldives then opens the new form,
// and My Plans shows Maldives plans one card per plan) and puts two demo plans
// in My Plans: one with two resorts and some history, one with a single resort.
export default function MaldivesLab({ setUserState }) {
  const navigate = useNavigate();
  const { deals, upsertDeals } = useDeals();

  const seed = (force = false) => {
    const demo = mvDemoDeals();
    const missing = force ? demo : demo.filter((d) => !deals.some((x) => x.id === d.id));
    if (missing.length) upsertDeals(missing);
  };

  useEffect(() => {
    setUserState?.("lead");
    try {
      sessionStorage.setItem("30s_demo_user", "lead");
      sessionStorage.setItem("30s_mv_flow", "1");
    } catch { /* private window */ }
    seed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Row = ({ title, sub, onClick, primary, testId }) => (
    <button data-testid={testId} onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "13px 14px", borderRadius: 14, border: primary ? "none" : `1px solid ${C.div}`, background: primary ? C.p600 : C.white, color: primary ? "#fff" : C.head, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
      <span style={{ flex: 1 }}>
        <span style={{ display: "block", fontSize: 14, fontWeight: 700 }}>{title}</span>
        {sub && <span style={{ display: "block", fontSize: 12, marginTop: 2, color: primary ? "rgba(255,255,255,0.85)" : C.sub, lineHeight: "16px" }}>{sub}</span>}
      </span>
      <ChevronRight size={18} />
    </button>
  );

  return (
    <div className="hide-scrollbar" style={{ height: "100%", overflowY: "auto", background: C.white }}>
      <div style={{ position: "relative", height: 170 }}>
        <img src={mvHero(mvResort("centara-mirage"))} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6))" }} />
        <p style={{ position: "absolute", left: 16, bottom: 14, margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: ".7px", color: "#fff" }}>MALDIVES · BUILD AND CUSTOMISE</p>
      </div>
      <div style={{ padding: "16px 16px 40px" }}>
        <h1 style={{ margin: "0 0 6px", fontSize: 22, lineHeight: "28px", color: C.head }}>Plan the Maldives like every other trip</h1>
        <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "19px" }}>
          A Maldives plan is now one itinerary with resorts to compare, built in the app and changed in the app. No more one card per quote.
        </p>

        <div style={{ margin: "16px 0 0", padding: "12px 14px", borderRadius: 14, border: `1px solid ${C.div}` }}>
          {[
            ["Picking the Maldives", "asks for the traveller's name, adults, children, start date and nights, and builds the itinerary."],
            ["My Plans", "shows one card per plan. Several resorts say \"Starting from\"; one resort shows its price."],
            ["The trip", "lists the resorts like day cards: photos, rooms and nights, price. Change rooms, remove, or add a resort."],
            ["Customise", "changes the start date and nights. Every resort's rooms are re-split to match."],
            ["A resort", "opens the hotel page, with every way to split the nights between rooms, priced. Anything not priced can be requested."],
            ["Save", "fetches live prices and makes a new version."],
          ].map(([b, t]) => (
            <p key={b} style={{ margin: "0 0 8px", fontSize: 12.5, color: C.sub, lineHeight: "18px" }}><b style={{ color: C.head }}>{b}</b> {t}</p>
          ))}
        </div>

        <p style={{ margin: "20px 0 8px", fontSize: 11, fontWeight: 800, letterSpacing: ".5px", color: C.sub }}>TRY IT</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Row primary testId="mv-lab-start" title="Start as a new customer" sub="Pick a destination, choose the Maldives, fill the form" onClick={() => navigate("/build")} />
          <Row testId="mv-lab-form" title="Skip to the Maldives form" onClick={() => navigate("/maldives/new")} />
          <Row testId="mv-lab-plans" title="Open My Plans" sub="Four Maldives plans, one for each case: one or several versions, one or several quotes" onClick={() => navigate("/plan")} />
          <Row testId="mv-lab-trip" title="Open the plan with two resorts" sub="V2, with flights from Delhi. V1 had three resorts." onClick={() => navigate("/maldives/trip/demo_mv")} />
          <Row title="Open the plan with one resort" sub="The St. Regis, 5 nights" onClick={() => navigate("/maldives/trip/demo_mv_single")} />
        </div>

        <div style={{ margin: "18px 0 0", display: "flex", gap: 10, padding: "12px 14px", borderRadius: 14, background: C.bg }}>
          <FileText size={16} color={C.sub} style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0, fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>
            <b style={{ color: C.head }}>Cost breakdown has two layouts</b> behind a switch on the trip: <b style={{ color: C.head }}>One resort at a time</b> (the usual rows, per resort) and <b style={{ color: C.head }}>All options</b> (flights once, then each resort's total and how much more it is).
          </p>
        </div>

        <button onClick={() => seed(true)} style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 6, border: "none", background: "none", padding: 0, color: C.p600, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
          <RotateCcw size={14} /> Reset the demo plans
        </button>
        <p style={{ margin: "14px 0 0", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.inact }}>
          <Sparkles size={12} /> <LayoutList size={12} /> This is now the Maldives flow everywhere in the app.
        </p>
      </div>
    </div>
  );
}
