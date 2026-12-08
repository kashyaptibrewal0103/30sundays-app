import { ArrowLeft } from "lucide-react";
import { C } from "../../data";
import DatePicker from "../DatePicker";
import { Stepper, primaryBtn } from "./mvKit";

// ─── The Maldives trip details ───
//
// One screen, used twice: to start a Maldives trip, and from the pencil on the
// trip to change who is going, when, and for how long. The fields are the same
// either way; only the title and the button change.
export default function MvTripForm({ value, onChange, title, cta, ready, onSubmit, onBack, testid = "mv-create" }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v });
  const label = { fontSize: 14, fontWeight: 600, color: C.head, margin: "0 0 8px", display: "block" };
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.white }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px 0" }}>
        <button aria-label="Back" onClick={onBack} style={{ width: 34, height: 34, borderRadius: 12, border: "none", background: C.bg, display: "grid", placeItems: "center", cursor: "pointer" }}><ArrowLeft size={17} color={C.head} /></button>
        <span style={{ fontSize: 12, fontWeight: 700, color: C.sub }}>🇲🇻 Maldives</span>
      </div>
      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "14px 20px 24px" }}>
        <h2 style={{ fontSize: 21, fontWeight: 700, color: C.head, margin: "0 0 20px" }}>{title}</h2>

        <label style={label}>Traveller name <span style={{ color: C.p600 }}>*</span></label>
        <input data-testid="mv-name" type="text" placeholder="Name of the lead traveller" value={value.name} onChange={(e) => set("name")(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", padding: "14px 16px", borderRadius: 14, border: `1.5px solid ${value.name.trim() ? "#027A48" : C.div}`, fontSize: 15, color: C.head, background: "#FAFAFA", outline: "none", fontFamily: "inherit" }} />

        <p style={{ ...label, margin: "22px 0 4px" }}>Travellers</p>
        {[["Adults", null, "adults", 1, 6], ["Children", "2 to 11 years", "children", 0, 4]].map(([t, sub, k, min, max]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${C.div}` }}>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: C.head }}>{t}</p>
              {sub && <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub }}>{sub}</p>}
            </div>
            <Stepper value={value[k]} min={min} max={max} onChange={set(k)} />
          </div>
        ))}

        <label style={{ ...label, margin: "22px 0 8px" }}>Start date <span style={{ color: C.p600 }}>*</span></label>
        <div data-testid="mv-date"><DatePicker value={value.start} onChange={set("start")} /></div>

        <label style={{ ...label, margin: "22px 0 8px" }}>Number of nights</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
          {[3, 4, 5, 6, 7, 8].map((k) => (
            <button key={k} data-testid={`mv-new-nights-${k}`} onClick={() => set("nights")(k)} style={{ padding: "11px 0", borderRadius: 12, border: `1.5px solid ${value.nights === k ? C.p600 : C.div}`, background: value.nights === k ? "#FFF5F7" : C.white, color: value.nights === k ? C.p600 : C.head, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              {k}N
            </button>
          ))}
        </div>
        <p style={{ margin: "8px 0 0", fontSize: 12, color: C.sub }}>Most couples choose 4 nights.</p>
      </div>
      <div style={{ padding: "12px 20px 18px", borderTop: `1px solid ${C.div}` }}>
        <button data-testid={testid} disabled={!ready} onClick={onSubmit} style={{ ...primaryBtn(!!ready), width: "100%" }}>{cta}</button>
      </div>
    </div>
  );
}
