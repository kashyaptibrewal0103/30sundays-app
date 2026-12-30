import { useMemo } from "react";
import { ChevronRight, Plane, Ship, Utensils } from "lucide-react";
import { C } from "../../data";
import { MV_RESORTS, mvHero, cheapestSplit, fmtINR, MEALS, mvCtx, mvGroup, mvAllows, roomsCount } from "../../data/maldivesPlan";
import { Stars, ScoreChip } from "../../pages/HotelListing";

// ─── Similar resorts ───
//
// On the trip, in place of Add another resort: the resorts not already on the
// plan, in a row that scrolls sideways, each with its price for the trip's
// nights. Tap one for its page, where a room split adds it. View all opens the
// full list.
export default function SimilarResorts({ mv, onOpen, onViewAll }) {
  const rows = useMemo(() => {
    const ctx = mvCtx(mv);
    const onPlan = new Set(mv.options.map((o) => o.resortId));
    // A group sees the resorts that can do it in the rooms they asked for first.
    return MV_RESORTS.filter((r) => !onPlan.has(r.id) && mvAllows(r, ctx))
      .map((r) => { const c = cheapestSplit(r, ctx); return { r, p: c.p, extra: c.extra || 0, rooms: mvGroup(ctx) ? roomsCount(r, c.split, ctx) : null }; })
      .sort((a, b) => a.extra - b.extra);
  }, [mv]);
  if (!rows.length) return null;

  return (
    <section data-testid="mv-similar" style={{ padding: "22px 0 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.head }}>Similar resorts</h2>
        <button data-testid="mv-similar-all" onClick={onViewAll} style={{ display: "inline-flex", alignItems: "center", gap: 2, border: "none", background: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 700, color: C.p600 }}>
          View all <ChevronRight size={16} color={C.p600} />
        </button>
      </div>
      <div className="hide-scrollbar" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px 6px", scrollSnapType: "x mandatory" }}>
        {rows.map(({ r, p, rooms }) => {
          const TIcon = r.transfer.type === "seaplane" ? Plane : Ship;
          return (
            <button key={r.id} data-testid={`mv-similar-${r.id}`} onClick={() => onOpen(r.id)} style={{
              flexShrink: 0, width: 228, scrollSnapAlign: "start", textAlign: "left", padding: 0, cursor: "pointer", fontFamily: "inherit",
              borderRadius: 14, overflow: "hidden", background: C.white, border: `1px solid ${C.div}`, boxShadow: "0 1px 4px rgba(24,30,76,0.05)",
            }}>
              <img src={mvHero(r)} alt="" style={{ width: "100%", height: 128, objectFit: "cover", display: "block" }} />
              <div style={{ padding: "10px 12px 11px", display: "flex", flexDirection: "column", gap: 6 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.head, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Stars n={r.stars} />
                  <ScoreChip score={r.booking} />
                </div>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden" }}>
                  <TIcon size={12} color={C.inact} />{r.transfer.type === "seaplane" ? "Seaplane" : "Speedboat"}
                  <span style={{ color: C.inact }}>·</span>
                  <Utensils size={12} color={C.inact} />{MEALS[r.meal]}
                </span>
                <p style={{ margin: "2px 0 0", display: "flex", alignItems: "baseline", gap: 5, whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 11.5, color: C.sub }}>Starting from</span>
                  <span style={{ fontSize: 14.5, fontWeight: 700, color: C.head }}>{fmtINR(p.total)}</span>
                </p>
                {rooms && <p style={{ margin: "-3px 0 0", fontSize: 11.5, color: C.sub }}>for {rooms}, {mv.nights} nights</p>}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
