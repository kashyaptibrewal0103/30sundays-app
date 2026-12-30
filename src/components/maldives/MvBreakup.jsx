import { C } from "../../data";
import { Sheet, PAD } from "../hotel_refined/kit";
import { guestsLabel } from "../../data/rooms";
import { roomNames, fmtINR } from "../../data/maldivesPlan";

// ─── Room breakup, at a resort ───
//
// The same sheet the hotel page has. A Maldives stay can move from one room
// type to another, so it is said in parts: which nights, which rooms, and who
// is in each. `p` is the priced stay.
export default function MvBreakup({ open, onClose, p, nights }) {
  if (!open || !p) return null;
  let day = 1;
  const parts = p.roomLines.map((l) => { const from = day; day += l.nights; return { ...l, from, to: day - 1 }; });
  return (
    <Sheet open title="Room breakup" onClose={onClose}>
      <div data-testid="mv-breakup" style={{ padding: `14px ${PAD}px 18px` }}>
        <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.head }}>{p.resort.name}</p>
        {parts.map((l) => (
          <div key={l.room.id} style={{ marginTop: 14 }}>
            <p style={{ margin: 0, paddingBottom: 8, borderBottom: `1px solid ${C.div}`, fontSize: 12.5, color: C.sub }}>
              <b style={{ color: C.head }}>{l.count} {roomNames(l.room.name, l.count)}</b> · {l.from === l.to ? `night ${l.from}` : `nights ${l.from} to ${l.to}`}
            </p>
            {l.rooms.map((x, i) => (
              <div key={x.no} style={{ display: "flex", gap: 12, alignItems: "center", padding: "11px 0", borderTop: i ? `1px solid ${C.bg}` : "none" }}>
                <img src={l.room.images[0]} alt="" style={{ width: 56, height: 50, borderRadius: 10, objectFit: "cover", flexShrink: 0, background: C.bg }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: C.head }}>Room {x.no}: {guestsLabel(x)}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub }}>Fits up to {x.room.maxGuests}</p>
                </div>
                {p.priced && <span style={{ flexShrink: 0, fontSize: 13.5, fontWeight: 700, color: C.head }}>{fmtINR(x.amount)}</span>}
              </div>
            ))}
          </div>
        ))}
        {p.priced && (
          <div style={{ paddingTop: 12, borderTop: `1px solid ${C.div}` }}>
            <div data-testid="mv-breakup-total" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
              <span style={{ fontSize: 13, color: C.sub }}>All rooms, {nights} nights</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: C.head }}>{fmtINR(p.rooms)}</span>
            </div>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: C.sub }}>Before meals, transfers and taxes.</p>
          </div>
        )}
      </div>
    </Sheet>
  );
}
