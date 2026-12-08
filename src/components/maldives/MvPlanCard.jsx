import { useState } from "react";
import { ArrowRight, ChevronDown, User, Baby, CalendarDays, Hotel } from "lucide-react";
import { C } from "../../data";
import { mvResort, mvHero, planNumbers, fmtINR, dayMonth } from "../../data/maldivesPlan";

// ─── A Maldives plan in My Plans ───
//
// One card for the plan, not one per resort quote. The card says what the
// plan is, not which resorts are in it: Maldives, nights, version, when, who,
// how many resorts, the price, and when it was made. With several quotes the
// price is the lowest, "Starting from"; with one, it is that quote's price.
// Each earlier version says the same things in a row of its own. One action,
// View/Edit. No Compare: the quotes are compared inside the plan.

const resortsWord = (n) => `${n} resort${n === 1 ? "" : "s"}`;
const generated = (ts) => dayMonth(new Date(ts).toISOString());

function Facts({ mv, size = 11.5 }) {
  const n = mv.options.length;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: size, color: C.sub }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><CalendarDays size={12} />{dayMonth(mv.start)}</span>
      <span>·</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>{mv.adults}<User size={12} /></span>
      {mv.children > 0 && <><span>·</span><span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>{mv.children}<Baby size={12} /></span></>}
      <span>·</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Hotel size={12} />{resortsWord(n)}</span>
    </span>
  );
}

function Price({ mv, big = true }) {
  const n = planNumbers(mv);
  if (n.from == null) return <span style={{ fontSize: big ? 15 : 12.5, fontWeight: 700, color: C.wText }}>Price on request</span>;
  return (
    <span>
      <span style={{ fontSize: big ? 11 : 11, fontWeight: 500, color: C.sub }}>{n.single ? "" : "Starting from "}</span>
      <span style={{ fontSize: big ? 16 : 12.5, fontWeight: 700, color: C.head }}>{fmtINR(n.from)}</span>
      {n.single && <span style={{ fontSize: 11, fontWeight: 500, color: C.sub }}> incl. taxes</span>}
    </span>
  );
}

export default function MvPlanCard({ deal, onOpen }) {
  const [open, setOpen] = useState(false);
  const sorted = [...deal.versions].sort((a, b) => b.num - a.num);
  const v = sorted[0];
  const mv = v.mv;
  const earlier = sorted.slice(1);

  return (
    <div data-testid={`mv-plan-${deal.dealId ?? deal.id}`} style={{ border: `1px solid ${C.div}`, borderRadius: 14, overflow: "hidden", background: C.white }}>
      <div onClick={() => onOpen(v)} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 12px 11px", cursor: "pointer" }}>
        <img src={mvHero(mvResort(mv.options[0]?.resortId))} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.head }}>🇲🇻 Maldives · {mv.nights}N</p>
            <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 6, background: C.bg, color: C.sub, letterSpacing: ".3px", flexShrink: 0 }}>V{v.num}</span>
          </div>
          <div style={{ marginTop: 4 }}><Facts mv={mv} /></div>
          <p style={{ margin: "3px 0 0", fontSize: 11, color: C.inact, display: "flex", alignItems: "center", gap: 6 }}>
            Generated on {generated(v.createdAt)}
          </p>
        </div>
      </div>

      <div onClick={() => onOpen(v)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 12px", borderTop: `1px solid ${C.bg}`, cursor: "pointer" }}>
        <span style={{ flex: 1, minWidth: 0 }}><Price mv={mv} /></span>
        <span data-testid="mv-plan-open" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: C.p600, whiteSpace: "nowrap" }}>View/Edit <ArrowRight size={14} /></span>
      </div>

      {earlier.length > 0 && (
        <>
          <div data-testid="mv-plan-earlier" onClick={() => setOpen((o) => !o)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 12px", borderTop: `1px solid ${C.bg}`, cursor: "pointer" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.sub }}>{earlier.length} earlier version{earlier.length === 1 ? "" : "s"}</span>
            <ChevronDown size={15} color={C.sub} style={{ transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "none" }} />
          </div>
          {open && earlier.map((ev) => (
            <div key={ev.id} onClick={() => onOpen(ev)} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "10px 12px 10px 14px", borderTop: `1px solid ${C.bg}`, cursor: "pointer" }}>
              <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 6, background: C.bg, color: C.sub, flexShrink: 0, marginTop: 1 }}>V{ev.num}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: C.head }}>Maldives · {ev.mv.nights}N</p>
                <div style={{ marginTop: 2 }}><Facts mv={ev.mv} size={11} /></div>
                <p style={{ margin: "3px 0 0", fontSize: 11, color: C.inact }}>Generated on {generated(ev.createdAt)}</p>
                <div style={{ marginTop: 3 }}><Price mv={ev.mv} big={false} /></div>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 600, color: C.p600, whiteSpace: "nowrap", flexShrink: 0, marginTop: 1 }}>View/Edit <ArrowRight size={12} /></span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
