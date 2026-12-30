import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronRight, Shuffle, Users } from "lucide-react";
import { C } from "../../data";
import { Section, Tag } from "../hotel_refined/kit";
import { RoomSheet } from "../hotel_refined/sections";
import { R, SHADOW, T, A } from "../hotel_refined/tokens";
import { RoomsNote } from "../GroupRooms";
import { guestsLabel } from "../../data/rooms";
import { allSplits, rankedSplits, splitKey, legsOf, roomNames, roomsCount, mvGroup, mvWho, priceOption, fmtINR, mvInclusions, mvExclusions } from "../../data/maldivesPlan";

// ─── Room split, the way the hotel page does rooms ───
//
// A Maldives stay is a set of rooms with the nights shared between them, so
// each card here is one way to stay: its rooms, each with its photo and its
// nights, and the price. Not every way: the top four, straight away, with no
// second level to open. A combination made on the next screen leads the list.
// On a resort already on the trip, the split you have comes next, marked, and
// the top four follow. Under them, Make your own combination opens every room
// at the resort. Tap a room for the room sheet the hotel page uses.
const TOP = 4;
// In order: the ones in the rooms the group asked for, then the opening split
// (beach then water), then two rooms with the nights shared most evenly, then a
// room on its own.
function topSplits(resort, ctx, list, skip) {
  return rankedSplits(resort, ctx).map(({ split }) => list.find((x) => x.key === splitKey(split)))
    .filter((x) => x && !skip.includes(x.key)).slice(0, TOP);
}

// leadKey: a resort being added opens with a split chosen for it. That split
// leads the list the way the split on your trip does, and the rest follow
// under Other ways to stay.
export function MvRooms({ resort, detail, nights, ctx, value, onChange, currentKey, currentPrice, custom = null, onCustom, leadKey = null, note = null, noteKey }) {
  const [room, setRoom] = useState(null);
  const group = mvGroup(ctx);
  const splits = useMemo(() => allSplits(resort, nights, ctx).map((split) => ({
    split, key: splitKey(split), size: Object.keys(split).length,
    p: priceOption({ resortId: resort.id, split, meal: value.meal }, { ...ctx, nights }),
  })), [resort, nights, ctx, value.meal]);
  const selKey = value.split ? splitKey(value.split) : null;
  // The split on the trip costs what the trip was saved at.
  const found = currentKey ? splits.find((x) => x.key === currentKey) : null;
  const current = found && currentPrice ? { ...found, p: currentPrice } : found;
  const customKey = custom ? splitKey(custom) : null;
  const mine = customKey && customKey !== currentKey
    ? { split: custom, key: customKey, size: Object.keys(custom).length, p: priceOption({ resortId: resort.id, split: custom, meal: value.meal }, { ...ctx, nights }) }
    : null;
  const lead = !currentKey && leadKey ? splits.find((x) => x.key === leadKey) || null : null;
  const top = topSplits(resort, ctx, splits, [currentKey, customKey, lead?.key].filter(Boolean));
  // The split chosen for you when adding a resort may not be a top pick: it
  // then leads the list, so what the bar says is always on screen.
  const chosenExtra = selKey && selKey !== currentKey && selKey !== customKey && selKey !== lead?.key && !top.some((x) => x.key === selKey)
    ? splits.find((x) => x.key === selKey) : null;
  const pick = (x) => onChange({ ...value, split: x.split, requested: !x.p.priced });
  const detailRoom = (id) => detail.rooms.find((r) => r.id === id);

  // Every way to stay says what it costs, the one on the trip included.
  const priceText = (x) => (x.p.priced ? { text: fmtINR(x.p.total), tone: C.head } : { text: "On request", tone: C.wText });

  const card = (x, isCurrent = false, isMine = false, isLead = false) => {
    const chosen = x.key === selKey;
    const price = priceText(x);
    return (
      <div key={x.key} data-testid={`mv-split-${x.key}`} style={{
        padding: 11, borderRadius: R.card, background: C.white,
        border: `1px solid ${chosen ? A.pink : C.div}`,
        boxShadow: chosen ? "0 4px 18px rgba(253,1,79,0.14)" : SHADOW.card,
      }}>
        {(isCurrent || isMine || isLead) && <p style={{ margin: "0 0 9px", fontSize: 10.5, fontWeight: 800, letterSpacing: ".5px", color: isMine ? A.pink : C.sub }}>{isMine ? "YOUR COMBINATION" : isLead ? "PICKED FOR YOU" : "ON YOUR TRIP"}</p>}
        {legsOf(resort, x.split, ctx).map(({ room: rm, nights: n, stay }, i) => (
          <div key={rm.id} role="button" tabIndex={0} onClick={() => setRoom(detailRoom(rm.id))}
            style={{ display: "flex", gap: 12, padding: i ? "10px 0 0" : 0, marginTop: i ? 10 : 0, borderTop: i ? `1px solid ${C.bg}` : "none", cursor: "pointer" }}>
            <div style={{ position: "relative", width: 92, height: 80, flexShrink: 0 }}>
              <img src={rm.images[0]} alt="" style={{ width: "100%", height: "100%", borderRadius: R.well, objectFit: "cover", display: "block", background: A.photoBg }} />
              <span style={{ position: "absolute", bottom: 6, left: 6, background: "rgba(0,0,0,0.58)", color: "#fff", fontSize: 9.5, fontWeight: 600, borderRadius: 6, padding: "3px 7px" }}>{rm.images.length} photos</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <p style={{ ...T.h3, margin: 0, fontSize: 14, flex: 1, minWidth: 0 }}>{group ? `${stay?.count || 1} ${roomNames(rm.name, stay?.count || 1)}` : rm.name}</p>
                <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 800, color: C.head, background: C.bg, borderRadius: 6, padding: "3px 7px" }}>{n} night{n === 1 ? "" : "s"}</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "7px 0 0" }}>
                <Tag>{rm.size} m²</Tag>
                <Tag>{rm.view}</Tag>
              </div>
              {group && stay && (
                <p data-testid="mv-who" style={{ margin: "7px 0 0", fontSize: 12, color: C.head, lineHeight: "17px" }}>
                  {stay.rooms.map((s) => `Room ${s.no}: ${guestsLabel(s)}`).join("  ·  ")}
                </p>
              )}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 11, paddingTop: 10, borderTop: `1px solid ${C.bg}` }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: price?.tone || C.sub }}>{price?.text || ""}</span>
          {chosen ? (
            <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, background: A.pink, color: "#fff", borderRadius: R.pill, padding: "6px 12px", fontSize: 12, fontWeight: 700 }}>
              <Check size={13} strokeWidth={3} /> Selected
            </span>
          ) : (
            <button data-testid={`mv-pick-${x.key}`} onClick={() => pick(x)} style={{ flexShrink: 0, border: `1.5px solid ${A.pink}`, background: C.white, color: A.pink, borderRadius: R.pill, padding: "6px 16px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              Select
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Section title={currentKey ? "Your room split" : lead ? "Your room split" : "Select room split"}>
        {group && value.split && (
          <div data-testid="mv-rooms-needed" style={{ display: "flex", gap: 11, alignItems: "center", marginBottom: 14, padding: "12px 13px", borderRadius: R.card, border: `1px solid ${C.div}`, background: C.white }}>
            <span style={{ width: 34, height: 34, borderRadius: R.well, background: C.bg, flexShrink: 0, display: "grid", placeItems: "center" }}><Users size={17} color={C.head} /></span>
            <p style={{ ...T.h3, margin: 0, fontSize: 14 }}>{roomsCount(resort, value.split, ctx)} for {mvWho(ctx)}</p>
          </div>
        )}
        {note && <RoomsNote stayKey={noteKey} style={{ marginBottom: 14 }}>{note}</RoomsNote>}
        <div data-testid="mv-room-picker" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {mine && card(mine, false, true)}
          {current && card(current, true)}
          {lead && card(lead, false, false, true)}
          <span id="mv-more-options" style={{ height: 0, marginTop: current || mine || lead ? 6 : 0 }} />
          {(current || mine || lead) && top.length > 0 && (
            <h3 style={{ ...T.h3, margin: "0 0 0" }}>{current || lead ? "Other ways to stay" : "Top picks"}</h3>
          )}
          {chosenExtra && card(chosenExtra)}
          {top.map((x) => card(x))}
          {/* Every room at the resort, nights shared however they like. */}
          <button data-testid="mv-make-own" onClick={onCustom} style={{
            display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left", padding: 13,
            borderRadius: R.card, border: `1.5px dashed ${A.pink}`, background: C.white, cursor: "pointer", fontFamily: "inherit",
          }}>
            <span style={{ width: 36, height: 36, borderRadius: 10, background: C.p100, display: "grid", placeItems: "center", flexShrink: 0 }}><Shuffle size={17} color={A.pink} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 14, fontWeight: 700, color: C.head }}>Make your own combination</span>
              <span style={{ display: "block", fontSize: 12, color: C.sub, marginTop: 1 }}>Pick the rooms and the nights in each</span>
            </span>
            <ChevronRight size={18} color={A.pink} style={{ flexShrink: 0 }} />
          </button>
        </div>
      </Section>
      <RoomSheet room={room} chosen onClose={() => setRoom(null)} />
    </>
  );
}

// ─── Inclusions and exclusions ───
const GROUPS = [
  ["standard", "General inclusions"], ["special", "Special inclusions"], ["honeymoon", "Honeymoon specials"],
  ["birthday", "Birthday specials"], ["anniversary", "Anniversary specials"],
];
export function MvInclusions({ resort }) {
  const inc = mvInclusions(resort);
  const [open, setOpen] = useState("standard");
  const rows = GROUPS.filter(([k]) => inc[k]?.length);
  return (
    <Section title="Inclusions">
      <div style={{ border: `1px solid ${C.div}`, borderRadius: 14, overflow: "hidden" }}>
        {rows.map(([k, title], i) => (
          <div key={k} style={{ borderTop: i ? `1px solid ${C.bg}` : "none" }}>
            <button onClick={() => setOpen(open === k ? null : k)} style={{ display: "flex", alignItems: "center", width: "100%", padding: "13px 14px", border: "none", background: C.white, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
              <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: C.head }}>{title}</span>
              <ChevronDown size={16} color={C.sub} style={{ transform: open === k ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
            </button>
            {open === k && (
              <ul style={{ margin: 0, padding: "0 14px 12px 32px", listStyleType: "disc", fontSize: 12.5, color: C.sub, lineHeight: "20px" }}>
                {inc[k].map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

export function MvExclusions() {
  return (
    <Section title="Exclusions">
      <div style={{ border: `1px solid ${C.div}`, borderRadius: 14, padding: "12px 14px" }}>
        <ul style={{ margin: 0, padding: "0 0 0 18px", listStyleType: "disc", fontSize: 12.5, color: C.sub, lineHeight: "20px" }}>
          {mvExclusions().map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </Section>
  );
}
