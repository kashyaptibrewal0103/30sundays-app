import { useState } from "react";
import { BedDouble, ChevronDown, ChevronUp, Check, Users, X } from "lucide-react";
import { C } from "../data";
import { Sheet, Section, PAD } from "./hotel_refined/kit";
import { T, A, R, SHADOW } from "./hotel_refined/tokens";
import { RoomCard, RoomSheet } from "./hotel_refined/sections";
import { roomsLabel, guestsLabel, stayUnit } from "../data/rooms";

// ─── Rooms for more than two people ───
//
// A couple picks a room. A group picks a set of rooms: how many, of which
// type, and who is in each. These are the pieces that say so, shared by the
// trip, the change hotel list and the hotel page.

const money = (n) => `₹${Math.round(Math.abs(n)).toLocaleString("en-IN")}`;
// "Room 1: 2 adults · Room 2: 2 adults"
const whoLine = (rooms) => rooms.map((r) => `Room ${r.no}: ${guestsLabel(r)}`).join("  ·  ");

// ─── When the rooms are not what they asked for ───
//
// Said plainly, with both halves: what could not be done, and what they get.
// Only when they set a number. On a trip where nobody was asked, the room line
// already says how many it takes.
export function roomsNote({ stays, party, city, cityFits }) {
  if (!stays || stays.fits || !party.rooms) return null;
  const who = guestsLabel(party);
  return cityFits
    ? `This hotel can't fit ${who} in ${roomsLabel(stays.wanted)}, so you get ${roomsLabel(stays.count)}.`
    : `No hotel in ${city} fits ${who} in ${roomsLabel(stays.wanted)}, so you get ${roomsLabel(stays.count)}.`;
}

// Closing it closes it for good while the app is open: the trip and the hotel
// page say the same thing about the same stay, so once read it is gone from
// both. A different message (another group, another count) is a new one.
const closedNotes = new Set();

export function RoomsNote({ children, stayKey, style }) {
  const id = `${stayKey}:${children}`;
  const [, redraw] = useState(0);
  if (!children || closedNotes.has(id)) return null;
  return (
    <div data-testid="rooms-note" style={{
      display: "flex", alignItems: "flex-start", gap: 8,
      padding: "8px 10px", borderRadius: 9, background: "#FFFAEB", border: "1px solid #FEDF89", ...style,
    }}>
      <p style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 12, fontWeight: 600, color: "#93370D", lineHeight: "17px" }}>{children}</p>
      <button
        aria-label="Dismiss"
        data-testid="rooms-note-close"
        // The card under it is a link, so the tap stops here.
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); closedNotes.add(id); redraw((n) => n + 1); }}
        style={{ flexShrink: 0, margin: "-8px -10px -8px -4px", padding: "10px 10px 10px 6px", border: "none", background: "none", cursor: "pointer", display: "flex" }}
      >
        <X size={14} color="#B54708" />
      </button>
    </div>
  );
}

// "2 Deluxe Double Rooms", one line for each room type.
export function RoomsLine({ stay, meal = false }) {
  return (
    <div data-testid="rooms-line" style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
      <BedDouble size={14} color={C.head} style={{ flexShrink: 0, marginTop: 2 }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, lineHeight: "18px", color: C.head }}>
        {stay.groups.map((g) => (
          <b key={g.room.id} style={{ display: "block", fontWeight: 700 }}>
            {g.count} {g.room.name}{g.count > 1 ? "s" : ""}
          </b>
        ))}
        {meal && stay.mealPlan && <span style={{ color: C.sub }}>{stay.mealPlan}</span>}
      </span>
    </div>
  );
}

// ─── The room breakup ───
// `prices` shows what each room costs for the stay, and the total. `delta` is
// the difference from the hotel on the trip, when this is another hotel.
export function RoomBreakupSheet({ open, hotelName, stay, nights, prices = false, delta = null, onClose }) {
  if (!open || !stay) return null;
  return (
    <Sheet open title="Room breakup" onClose={onClose}>
      <div data-testid="room-breakup" style={{ padding: `14px ${PAD}px 18px` }}>
        <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.head }}>{hotelName}</p>
        <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.sub }}>{stayUnit(stay.count, nights)}{stay.mealPlan ? ` · ${stay.mealPlan}` : ""}</p>
        {stay.rooms.map((r) => (
          <div key={r.no} style={{ display: "flex", gap: 12, alignItems: "center", padding: "13px 0", borderBottom: r.no < stay.count ? `1px solid ${C.div}` : "none" }}>
            <img src={r.room.images?.[0]} alt="" style={{ width: 64, height: 56, borderRadius: 10, objectFit: "cover", flexShrink: 0, background: C.bg }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: C.head }}>Room {r.no}: {r.room.name}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.head }}>{guestsLabel(r)}</p>
              <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub }}>{r.room.bedType} · fits up to {r.room.maxGuests}</p>
            </div>
            {prices && <span style={{ fontSize: 13.5, fontWeight: 700, color: C.head, flexShrink: 0 }}>{money(r.room.pricePerNight * nights)}</span>}
          </div>
        ))}
        {prices && (
          <div data-testid="breakup-total" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, padding: "12px 0 0", borderTop: `1px solid ${C.div}` }}>
            <span style={{ fontSize: 13, color: C.sub }}>Total for {stayUnit(stay.count, nights)}</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: C.head }}>{money(stay.pricePerNight * nights)}</span>
          </div>
        )}
        {delta !== null && delta !== 0 && (
          <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 700, color: C.head }}>
            {money(delta)} {delta > 0 ? "more" : "less"} than your hotel now, for {stayUnit(stay.count, nights)}
          </p>
        )}
      </div>
    </Sheet>
  );
}

// ─── The rooms section of the hotel page, for a group ───
//
// `mine` is the set already on the trip: one card for each room type in it, so
// two room types read as two cards. Everything else on offer is a set of its
// own, picked whole, with one price for all of it.
// `readOnly` is a trip being read, or a hotel already booked: the rooms it
// holds, with nothing to choose and no prices.
export function GroupRoomsSection({ stays, mine, selected, onSelect, nights, party, toRoom, note, stayKey, readOnly = false }) {
  const [detail, setDetail] = useState(null);
  const [open, setOpen] = useState(!!mine && selected.id !== mine.id);
  const base = mine || stays.options[0];
  const others = mine ? stays.options.filter((o) => o.id !== mine.id) : stays.options;
  const unit = stayUnit(stays.count, nights);

  if (readOnly) {
    return (
      <>
        <Section title={selected.count > 1 ? "The rooms on this trip" : "The room on this trip"}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {selected.groups.map((g) => (
              <RoomCard key={g.room.id} r={toRoom(g.room)} readOnly tag={roomsLabel(g.count)} who={whoLine(g.rooms)} onOpen={setDetail} />
            ))}
          </div>
        </Section>
        <RoomSheet room={detail} chosen onClose={() => setDetail(null)} />
      </>
    );
  }

  return (
    <>
      <Section title={mine ? "Your rooms" : "Select your rooms"} sub={mine ? null : `Each price is for all of it: ${unit}.`}>
        <div data-testid="rooms-needed" style={{ display: "flex", gap: 11, alignItems: "center", marginBottom: 14, padding: "12px 13px", borderRadius: R.card, border: `1px solid ${C.div}`, background: C.white }}>
          <span style={{ width: 34, height: 34, borderRadius: R.well, background: C.bg, flexShrink: 0, display: "grid", placeItems: "center" }}>
            <Users size={17} color={C.head} />
          </span>
          <p style={{ ...T.h3, margin: 0, fontSize: 14 }}>{roomsLabel(stays.count)} for {guestsLabel(party)}</p>
        </div>
        {note && <RoomsNote stayKey={stayKey} style={{ marginBottom: 14 }}>{note}</RoomsNote>}

        {mine && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {mine.groups.map((g) => (
              <RoomCard
                key={g.room.id} r={toRoom(g.room)} chosen={selected.id === mine.id} hidePrice testId="your-room"
                tag={roomsLabel(g.count)} who={whoLine(g.rooms)} onOpen={setDetail} onPick={() => onSelect(mine)}
              />
            ))}
          </div>
        )}

        {mine && others.length > 0 && !open && (
          <button data-testid="show-more-rooms" onClick={() => setOpen(true)} style={moreBtn}>
            Show {others.length} more {others.length === 1 ? "option" : "options"} <ChevronDown size={16} strokeWidth={2.4} />
          </button>
        )}

        {(!mine || (open && others.length > 0)) && (
          <div style={{ marginTop: mine ? 22 : 0 }}>
            {mine && (
              <>
                <h3 style={{ ...T.h3, margin: 0 }}>Other rooms for your group</h3>
                <p style={{ ...T.meta, margin: "4px 0 12px" }}>Prices are the difference from your rooms, for {unit}.</p>
              </>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {others.map((o) => (
                <StayOption
                  key={o.id} stay={o} chosen={o.id === selected.id} delta={(o.pricePerNight - base.pricePerNight) * nights}
                  onPick={() => onSelect(o)} onRoom={(room) => setDetail(toRoom(room))}
                />
              ))}
            </div>
            {mine && selected.id === mine.id && (
              <button onClick={() => setOpen(false)} style={{ ...moreBtn, border: "none" }}>
                Show fewer options <ChevronUp size={16} strokeWidth={2.4} />
              </button>
            )}
          </div>
        )}
      </Section>
      {/* Details only: rooms are picked as a set, on the card. */}
      <RoomSheet room={detail} chosen onClose={() => setDetail(null)} />
    </>
  );
}

const moreBtn = {
  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12, padding: "12px 0",
  borderRadius: R.card, border: `1px solid ${C.div}`, background: C.white, color: A.pink, cursor: "pointer",
  fontFamily: "inherit", fontSize: 13.5, fontWeight: 700,
};

// One set of rooms. Each room type in it has its own row, which opens it.
function StayOption({ stay, chosen, delta, onPick, onRoom }) {
  return (
    <div data-testid="stay-option" style={{ borderRadius: R.card, background: C.white, border: `1px solid ${chosen ? A.pink : C.div}`, boxShadow: SHADOW.card, padding: "2px 11px 11px" }}>
      {stay.groups.map((g, i) => (
        <button key={g.room.id} onClick={() => onRoom(g.room)} style={{ display: "flex", gap: 12, width: "100%", padding: "10px 0", border: "none", borderTop: i ? `1px solid ${C.div}` : "none", background: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
          <img src={g.room.images?.[0]} alt="" style={{ width: 84, height: 74, borderRadius: R.well, objectFit: "cover", flexShrink: 0, background: A.photoBg }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14.5, fontWeight: 700, color: C.head, lineHeight: "19px" }}>{g.count} {g.room.name}{g.count > 1 ? "s" : ""}</span>
            <span style={{ display: "block", marginTop: 2, fontSize: 12, color: C.sub, lineHeight: "17px" }}>{g.room.bedType} · {g.room.mealPlan}</span>
            <span style={{ display: "block", marginTop: 2, fontSize: 12, color: C.head, lineHeight: "17px" }}>{whoLine(g.rooms)}</span>
          </span>
        </button>
      ))}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, borderTop: `1px solid ${C.div}`, paddingTop: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: delta ? C.head : C.sub }}>
          {delta > 0 ? `+ ${money(delta)}` : delta < 0 ? `− ${money(delta)}` : "No extra cost"}
        </span>
        {chosen ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: A.pink, color: "#fff", borderRadius: R.pill, padding: "6px 12px", fontSize: 12, fontWeight: 700 }}>
            <Check size={13} strokeWidth={3} /> Selected
          </span>
        ) : (
          <button onClick={onPick} style={{ border: `1.5px solid ${A.pink}`, background: C.white, color: A.pink, borderRadius: R.pill, padding: "6px 16px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Select</button>
        )}
      </div>
    </div>
  );
}
