import { useState } from "react";
import { C } from "../../data";
import { stayLabel } from "../../data/maldivesPlan";

// ─── Cost breakdown ───
//
// Flights, then what the resort charges row by row (rooms, meal plan,
// transfers, children), then taxes and the total. Only priced rows show. With
// more than one resort on the plan, a pill per resort sits on top and the rows
// are that resort's; with one, there are no pills.
// `ctx` is given for a group: the Rooms row then names the rooms it is for.
export default function MvCost({ numbers, estimate, ctx = null }) {
  const [pick, setPick] = useState(0);
  const opts = numbers.options;
  const cur = opts[Math.min(pick, opts.length - 1)];
  const p = cur.p;
  // A row shows only when it has a price: a child row when children cost
  // something, no infant row when infants are free, no transfer row when the
  // transfer is included at no charge. Rows still waiting on the resort say
  // On request.
  const transferName = p.resort.transfer.type === "seaplane" ? "Seaplane transfers" : "Speedboat transfers";
  const rows = [
    { label: "Flights", value: numbers.flights, note: "This flight price may be outdated. Contact your travel consultant for the latest fares." },
    { label: "Rooms", value: p.rooms - (p.childRooms || 0), always: true, note: ctx ? stayLabel(p.resort, cur.split, ctx) : null },
    { label: `Meal plan (${p.mealName})`, value: p.meal - (p.childMeal || 0) },
    { label: transferName, value: p.transfers - (p.childTransfers || 0) },
    { label: "Child charges", value: p.child || 0 },
    { label: "Taxes", value: p.green + p.gst, always: true },
  ].map((r) => ({ ...r, onRequest: r.label !== "Flights" && !p.priced }))
    .filter((r) => (r.onRequest ? r.always : r.value > 0));

  return (
    <div>
      {opts.length > 1 && (
        <div className="hide-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 }}>
          {opts.map((o, i) => {
            const on = i === pick;
            return (
              <button key={o.resortId} data-testid={`mv-cost-pill-${o.resortId}`} onClick={() => setPick(i)} style={{ flexShrink: 0, padding: "7px 13px", borderRadius: 999, border: `1.5px solid ${on ? C.p600 : C.div}`, background: on ? "#FFF5F7" : C.white, color: on ? C.p600 : C.head, fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
                {o.p.resort.name}
              </button>
            );
          })}
        </div>
      )}
      <div data-testid="mv-cost" style={{ border: `1px solid ${C.div}`, borderRadius: 14, overflow: "hidden" }}>
        {rows.map((r, i) => (
          <div key={r.label} style={{ padding: "12px 14px", borderTop: i === 0 ? "none" : `1px solid ${C.div}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13.5, color: C.sub }}>{r.label}</span>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: r.onRequest ? C.wText : C.head }}>
                {r.onRequest ? "On request" : `₹${Math.round(r.value).toLocaleString("en-IN")}`}
              </span>
            </div>
            {r.note && <p style={{ margin: "5px 0 0", fontSize: 11, color: C.inact, lineHeight: "15px", maxWidth: "90%" }}>{r.note}</p>}
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 14px", borderTop: `1px solid ${C.div}`, background: "#FFF1F4" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: C.head }}>Total</span>
          <span style={{ fontSize: 15, fontWeight: 800, color: cur.total != null ? C.head : C.wText }}>{cur.total != null ? `₹${Math.round(cur.total).toLocaleString("en-IN")}` : "On request"}</span>
        </div>
      </div>
      {estimate && (
        <p style={{ fontSize: 11, color: C.inact, margin: "8px 2px 0", lineHeight: "15px" }}>
          An estimate until you save. Saving fetches the latest prices.
        </p>
      )}
    </div>
  );
}
