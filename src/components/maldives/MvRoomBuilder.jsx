import { useEffect, useState } from "react";
import { ArrowLeft, AlertCircle, ChevronDown } from "lucide-react";
import { C } from "../../data";
import { RoomSheet } from "../hotel_refined/sections";
import { Tag } from "../hotel_refined/kit";
import { R, SHADOW, T, A } from "../hotel_refined/tokens";
import { splitNights, splitStatus, priceOption, fmtINR, stayLabel, roomsOffered, roomStay, roomShort, roomNames, mvGroup, mealFor, splitKey, MEALS } from "../../data/maldivesPlan";
import { guestsLabel } from "../../data/rooms";

// ─── Make your own combination ───
//
// Every room at the resort, one under the other, and nothing above them.
// Each room has one control: Select number of nights, a dropdown. Opening it
// on a room with no nights yet fills in every night still free. Asking for more nights than
// are free says so on the card and keeps what it had. Tapping a room opens its
// details in the room sheet the resort page uses.
//
// The rooms are all there is to choose. The meal plan, and what is included,
// are on the package once it is made, back on the resort page.
//
// No price until every night has a room. Then Fetch price asks for it, and
// once it is back, Select hands the combination to the resort page (added to
// the plan, or replacing the split there). Changing anything after the price
// came back means fetching it again.
const FETCH_MS = 1600;

// `saved` is the stay on the trip: put together again here, it costs what it
// costs there. `meal` is the plan the combination is priced on.
export default function MvRoomBuilder({ resort, detail, nights, ctx, saved = null, initial, meal, onBack, onDone }) {
  const [split, setSplit] = useState(() => ({ ...(initial || {}) }));
  const [sheet, setSheet] = useState(null); // room id whose details are open
  const [error, setError] = useState(null); // { id, text } on the card that asked for too much
  const [fetchState, setFetchState] = useState("idle"); // idle | fetching | done

  const used = splitNights(split);
  const left = nights - used;
  const complete = used === nights;
  const status = splitStatus(resort, split, ctx);
  const group = mvGroup(ctx);
  const option = { resortId: resort.id, split, meal, factor: saved && splitKey(saved.split) === splitKey(split) ? saved.factor : 1 };
  const p = complete ? priceOption(option, { ...ctx, nights }) : null;

  // Any change to the rooms means the price has to be fetched again.
  const change = (next) => { setSplit(next); setFetchState("idle"); };
  useEffect(() => {
    if (fetchState !== "fetching") return undefined;
    const t = setTimeout(() => setFetchState("done"), FETCH_MS);
    return () => clearTimeout(t);
  }, [fetchState]);

  const add = (id) => {
    setError(null);
    if (left <= 0) { setError({ id, text: "Every night already has a room. Take a night off another room first." }); return; }
    change({ ...split, [id]: left });
  };
  const setNights = (id, n) => {
    const free = left + (split[id] || 0);
    if (n > free) {
      setError({ id, text: free ? `Only ${free} night${free === 1 ? "" : "s"} left for this room.` : "Every night already has a room. Take a night off another room first." });
      return;
    }
    setError(null);
    change({ ...split, [id]: n });
  };
  const remove = (id) => {
    setError(null);
    const next = { ...split };
    delete next[id];
    change(next);
  };

  const btn = (on) => ({
    flexShrink: 0, padding: "0 18px", height: 46, borderRadius: 12, border: "none", background: on ? "#FD014F" : C.inact,
    color: "#fff", fontSize: 14, fontWeight: 700, cursor: on ? "pointer" : "default", fontFamily: "inherit",
  });

  return (
    <div data-testid="mv-room-builder" style={{ position: "absolute", inset: 0, zIndex: 880, background: C.white, display: "flex", flexDirection: "column" }}>
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 8, padding: "12px 14px 10px", borderBottom: `1px solid ${C.div}` }}>
        <button onClick={onBack} aria-label="Back" style={{ width: 38, height: 38, borderRadius: 12, border: "none", background: "transparent", display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={20} color={C.head} />
        </button>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.head }}>Make your own combination</p>
          <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nights} nights at {resort.name}</p>
        </div>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "14px 16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
        {roomsOffered(resort, ctx).map((rm) => {
          const n = split[rm.id] || 0;
          const err = error?.id === rm.id ? error.text : null;
          const stay = group ? roomStay(rm, ctx) : null; // how many of it the group takes
          const full = roomShort(rm, ctx); // too few left for the group
          return (
            <div key={rm.id} data-testid={`mv-build-room-${rm.id}`} style={{
              padding: 11, borderRadius: R.card, background: C.white,
              border: `1px solid ${err ? "#FDA29B" : n ? A.pink : C.div}`, boxShadow: n ? "0 4px 18px rgba(253,1,79,0.12)" : SHADOW.card,
            }}>
              <div role="button" tabIndex={0} data-testid={`mv-build-details-${rm.id}`} onClick={() => setSheet(rm.id)} style={{ display: "flex", gap: 12, cursor: "pointer" }}>
                <img src={rm.images[0]} alt="" style={{ width: 96, height: 82, borderRadius: R.well, objectFit: "cover", flexShrink: 0, background: A.photoBg }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...T.h3, margin: 0, fontSize: 14 }}>{stay ? `${stay.count} ${roomNames(rm.name, stay.count)}` : rm.name}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0 0" }}>
                    <Tag>{rm.size} m²</Tag>
                    <Tag>{rm.view}</Tag>
                  </div>
                  {stay && <p style={{ margin: "7px 0 0", fontSize: 12, color: C.head, lineHeight: "17px" }}>{stay.rooms.map((s) => `Room ${s.no}: ${guestsLabel(s)}`).join("  ·  ")}</p>}
                </div>
              </div>

              {/* Nights, straight from a dropdown. Opening it on a room with no
                  nights yet fills in every night still free; None takes the
                  room out. */}
              {full ? (
                <p data-testid={`mv-build-full-${rm.id}`} style={{ margin: "10px 0 0", paddingTop: 10, borderTop: `1px solid ${C.bg}`, fontSize: 12.5, color: C.wText }}>{full}</p>
              ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.bg}` }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.head }}>Select number of nights</span>
                <span style={{ position: "relative", display: "inline-flex" }}>
                  <select data-testid={`mv-build-nights-${rm.id}`} value={String(n)}
                    onFocus={() => { if (!n) add(rm.id); }}
                    onChange={(e) => { const k = Number(e.target.value); if (k) setNights(rm.id, k); else remove(rm.id); }}
                    style={{
                      appearance: "none", WebkitAppearance: "none", minWidth: 112, padding: "8px 32px 8px 12px", borderRadius: 10,
                      border: `1.5px solid ${n ? A.pink : C.div}`, background: C.white, fontFamily: "inherit", fontSize: 13.5, fontWeight: 700,
                      color: n ? A.pink : C.inact, cursor: "pointer", outline: "none",
                    }}>
                    <option value="0">{n ? "None" : "Select"}</option>
                    {Array.from({ length: nights }, (_, i) => i + 1).map((k) => <option key={k} value={k}>{k} night{k === 1 ? "" : "s"}</option>)}
                  </select>
                  <ChevronDown size={15} color={n ? A.pink : C.sub} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                </span>
              </div>
              )}
              {err && (
                <p data-testid="mv-build-error" style={{ margin: "8px 0 0", display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#D92D20" }}>
                  <AlertCircle size={14} style={{ flexShrink: 0 }} /> {err}
                </p>
              )}
              {!err && n > 0 && rm.minNights && n < rm.minNights && (
                <p style={{ margin: "8px 0 0", fontSize: 12, color: C.wText }}>This room needs {rm.minNights} nights, so the resort prices it on request.</p>
              )}
            </div>
          );
        })}
      </div>

      {/* What is chosen, then Fetch price, then Select. */}
      <div data-testid="mv-build-bar" style={{ flexShrink: 0, borderTop: `1px solid ${C.div}`, padding: "12px 16px 14px", background: C.white, boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {used ? stayLabel(resort, split, ctx) : "No rooms added yet"}
            </p>
            {fetchState === "done" && p ? (
              <p data-testid="mv-build-price" style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 800, color: status.priced ? C.head : C.wText }}>
                {status.priced ? fmtINR(p.total) : "On request"}
              </p>
            ) : fetchState === "fetching" ? (
              <p data-testid="mv-build-price" style={{ margin: "3px 0 0", display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: C.head }}>
                <span style={{ width: 15, height: 15, borderRadius: "50%", border: `2px solid ${C.p100}`, borderTopColor: C.p600, animation: "spin 0.8s linear infinite" }} />
                Fetching price…
              </p>
            ) : (
              <p data-testid="mv-build-price" style={{ margin: "2px 0 0", fontSize: 14, fontWeight: 700, color: complete ? C.head : C.sub }}>
                {complete ? `All ${nights} nights chosen` : `${used} of ${nights} nights chosen`}
              </p>
            )}
          </div>
          {fetchState === "done" ? (
            <button data-testid="mv-build-select" onClick={() => onDone(split, mealFor(resort, option))} style={btn(true)}>Select</button>
          ) : (
            <button data-testid="mv-build-fetch" disabled={!complete || fetchState === "fetching"} onClick={() => { setError(null); setFetchState("fetching"); }} style={btn(complete && fetchState !== "fetching")}>
              Fetch price
            </button>
          )}
        </div>
      </div>

      <RoomSheet room={sheet ? { ...detail.rooms.find((r) => r.id === sheet), mealPlan: MEALS[mealFor(resort, option)] } : null} chosen onClose={() => setSheet(null)} />
    </div>
  );
}
