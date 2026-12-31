import { useState } from "react";
import { BedDouble, Check, ChevronDown, ChevronRight, ListChecks, Utensils, X } from "lucide-react";
import { C } from "../../data";
import { PAD, Sheet } from "../hotel_refined/kit";
import { A } from "../hotel_refined/tokens";
import { MEALS, MEAL_COVERS, MEAL_LINE, mealFor, packageInclusions, priceOption, fmtINR, legsOf, roomNames, roomTags, stayLabel } from "../../data/maldivesPlan";

// ─── What a room package comes with ───
//
// A package is the set of rooms of one stay. Its meal plan and its inclusions
// and exclusions are said once, under the rooms, wherever a stay is shown: the
// cards on the trip, Add resort and the room splits.
//
// `onMeal` is given only where the plan can be changed.
export function PackageOffer({ resort, meal, onMeal, onInclusions, style }) {
  const row = { display: "flex", alignItems: "center", gap: 9, width: "100%", minHeight: 42, padding: 0, border: "none", borderTop: `1px solid ${C.div}`, background: "none", fontFamily: "inherit", textAlign: "left", cursor: "pointer" };
  return (
    <div data-testid={`mv-offer-${resort.id}`} onClick={(e) => e.stopPropagation()} style={{ borderTop: `1px solid ${C.div}`, ...style }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "10px 0" }}>
        <Utensils size={14} color={C.sub} style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "18px" }}>Meal plan: <b style={{ color: C.head, fontWeight: 700 }}>{MEALS[meal]}</b></p>
          <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, lineHeight: "17px" }}>{MEAL_LINE[meal]}</p>
        </div>
        {onMeal && resort.meals.length > 1 && (
          <button data-testid={`mv-meal-${resort.id}`} aria-label="Change meal plan" onClick={onMeal} style={{ flexShrink: 0, margin: "-7px -6px -7px 0", padding: "8px 6px", border: "none", background: "none", fontFamily: "inherit", fontSize: 12.5, fontWeight: 700, color: A.pink, cursor: "pointer" }}>Change</button>
        )}
      </div>
      <button data-testid={`mv-inc-${resort.id}`} onClick={onInclusions} style={row}>
        <ListChecks size={14} color={C.sub} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.head }}>Inclusions and exclusions</span>
        <ChevronRight size={15} color={C.sub} style={{ flexShrink: 0 }} />
      </button>
    </div>
  );
}

// ─── Included, in groups that open, then Not included ───
function Inclusions({ resort, split, meal }) {
  const { included, excluded } = packageInclusions(resort, split, meal);
  const [open, setOpen] = useState("meals");
  const head = { margin: "0 0 8px", fontSize: 13.5, fontWeight: 700, color: C.head };
  const line = (t, Icon, color) => (
    <li key={t} style={{ display: "flex", gap: 8, padding: "3px 0", fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>
      <Icon size={13} color={color} strokeWidth={2.6} style={{ flexShrink: 0, marginTop: 3 }} />{t}
    </li>
  );
  return (
    <div>
      <h4 style={head}>Included</h4>
      <div style={{ border: `1px solid ${C.div}`, borderRadius: 12, overflow: "hidden", background: C.white }}>
        {included.map((g, i) => (
          <div key={g.key} style={{ borderTop: i ? `1px solid ${C.div}` : "none" }}>
            <button data-testid={`mv-inc-group-${g.key}`} aria-expanded={open === g.key} onClick={() => setOpen(open === g.key ? null : g.key)} style={{ display: "flex", alignItems: "center", width: "100%", padding: "11px 12px", border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.head }}>{g.title}</span>
              <ChevronDown size={15} color={C.sub} style={{ transform: open === g.key ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
            </button>
            {open === g.key && <ul style={{ margin: 0, padding: "0 12px 10px", listStyle: "none" }}>{g.items.map((t) => line(t, Check, "#00857A"))}</ul>}
          </div>
        ))}
      </div>
      <h4 style={{ ...head, margin: "16px 0 4px" }}>Not included</h4>
      <ul data-testid="mv-not-included" style={{ margin: 0, padding: 0, listStyle: "none" }}>{excluded.map((t) => line(t, X, C.inact))}</ul>
    </div>
  );
}

// `target`: { resort, split, meal, label }
export function InclusionsSheet({ target, onClose }) {
  return (
    <Sheet open={!!target} title="Inclusions and exclusions" onClose={onClose}>
      {target && (
        <div data-testid="mv-inc-sheet" style={{ padding: `14px ${PAD}px 24px` }}>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.sub }}>{target.resort.name} · {target.label}</p>
          <Inclusions resort={target.resort} split={target.split} meal={target.meal} />
        </div>
      )}
    </Sheet>
  );
}

// ─── Change the meal plan of a package ───
//
// Every plan the resort offers, what it covers, and what it adds to or takes
// off the price, worked out on the whole stay (tax included), so the number
// here is exactly how far the total moves.
//
// `target`: { option, label }.
export function MealSheet({ target, ...rest }) {
  if (!target) return null;
  return <MealSheetBody key={target.label} target={target} {...rest} />;
}
function MealSheetBody({ target, ctx, onClose, onApply }) {
  const { option, label } = target;
  const priceWith = (id) => priceOption({ ...option, meal: id }, ctx);
  const resort = priceWith(option.meal).resort;
  const current = mealFor(resort, option);
  const [pick, setPick] = useState(current);
  const base = priceWith(current).total;
  const chosen = priceWith(pick);
  const diff = (id) => {
    const d = priceWith(id).total - base;
    return `${d < 0 ? "- " : "+ "}${fmtINR(Math.abs(d))}`;
  };
  const changed = pick !== current;
  return (
    <Sheet open title="Meal plan" onClose={onClose} footer={(
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>{changed ? "New total" : "Total now"}</p>
          <p data-testid="mv-meal-total" style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 800, color: chosen.priced ? C.head : C.wText }}>{chosen.priced ? fmtINR(chosen.total) : "On request"}</p>
        </div>
        <button data-testid="mv-meal-apply" disabled={!changed} onClick={() => onApply(pick)} style={{ flexShrink: 0, height: 46, padding: "0 18px", borderRadius: 12, border: "none", background: changed ? A.pink : C.inact, color: "#fff", fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: changed ? "pointer" : "default" }}>
          Update meal plan
        </button>
      </div>
    )}>
      <div data-testid="mv-meal-sheet" role="radiogroup" aria-label="Meal plan" style={{ padding: `14px ${PAD}px 18px` }}>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: C.sub, lineHeight: "19px" }}>For your whole stay: <b style={{ color: C.head }}>{label}</b>.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {resort.meals.map(({ id }) => {
            const on = id === pick;
            return (
              <button key={id} role="radio" aria-checked={on} data-testid={`mv-meal-pick-${id}`} onClick={() => setPick(id)} style={{ display: "flex", alignItems: "flex-start", gap: 11, width: "100%", textAlign: "left", padding: 13, borderRadius: 14, border: `1.5px solid ${on ? A.pink : C.div}`, background: C.white, cursor: "pointer", fontFamily: "inherit" }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", border: `${on ? 5.5 : 1.5}px solid ${on ? A.pink : C.icon}`, boxSizing: "border-box", flexShrink: 0, marginTop: 1 }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: C.head }}>{MEALS[id]}</span>
                    <span style={{ flexShrink: 0, fontSize: 13, fontWeight: 700, color: id === current ? C.sub : C.head }}>{id === current ? "Current plan" : chosen.priced ? diff(id) : "On request"}</span>
                  </span>
                  <span style={{ display: "block", marginTop: 3, fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>{MEAL_COVERS[id]}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// ─── The rooms of a resort card ───
//
// In a panel of their own so they read as the part that is yours. Each room:
// its photo, its name with whether it gets the sunset and whether it has its
// own pool, and its nights. Under them, once, what the package comes with.
export function RoomsPanel({ title, resort, option, ctx, group, testid, className, badge, onInclusions, children }) {
  const meal = mealFor(resort, option);
  return (
    <div data-testid={testid} className={className} style={{ margin: "12px 12px 0", padding: "10px 11px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: "#FAFAFB" }}>
      <p style={{ margin: "0 0 4px", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 800, letterSpacing: ".4px", color: C.head }}>
        <BedDouble size={14} color={C.head} /> {title}
        {badge && <span style={{ marginLeft: "auto" }}>{badge}</span>}
      </p>
      {legsOf(resort, option.split, ctx).map(({ room, nights, stay }) => {
        const tags = roomTags(room);
        return (
          <div key={room.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
            <img src={room.images[0]} alt="" style={{ width: 46, height: 46, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0, lineHeight: "18px" }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: C.head }}>{group ? `${stay?.count || 1} ${roomNames(room.name, stay?.count || 1)}` : room.name}</span>
              {tags.length > 0 && <span data-testid="mv-room-tags" style={{ fontSize: 12.5, fontWeight: 500, color: C.sub }}> ({tags.join(", ")})</span>}
            </span>
            <span style={{ fontSize: 13, fontWeight: 800, color: C.head, flexShrink: 0, background: C.white, border: `1px solid ${C.div}`, borderRadius: 8, padding: "2px 8px" }}>{nights}N</span>
          </div>
        );
      })}
      {children}
      <PackageOffer resort={resort} meal={meal} style={{ marginTop: 5 }}
        onInclusions={() => onInclusions({ resort, split: option.split, meal, label: stayLabel(resort, option.split, ctx) })} />
    </div>
  );
}
