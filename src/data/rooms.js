// ─── How many rooms a party needs ───
//
// A couple takes one room, and that was the only trip the app could build. Any
// party can be built now, so every hotel on the trip has to say how many rooms
// it is holding, and every hotel price has to be for all of them.
//
// The rule, in one place so the trip, the hotel page and the hotel list can
// never disagree:
//   - a room takes up to 3 guests: 2 adults and 1 child, or 1 adult and 2 children
//   - a child under 2 shares a bed, so does not count towards the 3
//   - every room has at least one adult in it
//
// So 2 adults is 1 room, 3 or 4 adults is 2 rooms, 5 or 6 adults is 3 rooms.
// Every hotel on a trip holds the same number of rooms, and every room at a
// hotel is the same room type.

export const ROOM_MAX_GUESTS = 3;
export const ROOM_MAX_ADULTS = 2;
export const INFANT_UNDER = 2; // years

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Whoever is on the trip, as adults and children with ages. A trip built in
// the app carries its party; an older or curated one only knows a head count,
// and that is read as adults.
export function tripParty(itinerary, { travelDates, inDeal = false, count } = {}) {
  const p = itinerary?.partySize;
  const fromParty = p && (p.adults != null || p.couples != null)
    ? {
      adults: Math.max(1, (p.couples || 0) * 2 + (p.adults || 0)),
      kids: p.kids || 0,
      ages: Array.isArray(p.ages) ? p.ages.slice(0, p.kids || 0) : [],
    }
    : null;
  const known = count
    ?? travelDates?.travelers
    ?? (Number.isFinite(itinerary?.travellers) ? itinerary.travellers : null)
    ?? p?.travellers
    ?? null;
  // The party is the truth while it still adds up to the head count. A count
  // changed later (the adults picker on a curated plan) wins over it.
  if (fromParty && (known == null || fromParty.adults + fromParty.kids === known)) return fromParty;
  const headCount = known ?? (inDeal ? 2 + (itinerary?.veg ? 0 : 1) : 2);
  return { adults: Math.max(1, Number(headCount) || 2), kids: 0, ages: [] };
}

// Children under 2, who share a bed. An age not given yet counts as a child.
const infantsOf = (party) => {
  const ages = party.ages || [];
  let n = 0;
  for (let i = 0; i < (party.kids || 0); i += 1) {
    const a = ages[i];
    if (a !== null && a !== undefined && a < INFANT_UNDER) n += 1;
  }
  return n;
};
// Children who need a bed of their own.
const bedded = (party) => (party.kids || 0) - infantsOf(party);

export function roomsFor(party) {
  const adults = Math.max(1, party?.adults || 0);
  const kids = bedded(party || {});
  const byAdults = Math.ceil(adults / ROOM_MAX_ADULTS);
  const byGuests = Math.ceil((adults + kids) / ROOM_MAX_GUESTS);
  // Never more rooms than adults: a room of children alone is not a room we book.
  return Math.max(1, Math.min(adults, Math.max(byAdults, byGuests)));
}

// Who sleeps where: adults shared out evenly, then each child into the room
// with the fewest people in it.
export function roomSplit(party) {
  const n = roomsFor(party);
  const adults = Math.max(1, party?.adults || 0);
  const rooms = Array.from({ length: n }, (_, i) => ({
    adults: Math.floor(adults / n) + (i < adults % n ? 1 : 0),
    kids: 0,
    infants: 0,
  }));
  for (let k = 0; k < bedded(party || {}); k += 1) {
    const to = rooms.reduce((best, r) => (r.adults + r.kids < best.adults + best.kids ? r : best), rooms[0]);
    to.kids += 1;
  }
  // An infant goes where there are fewest already, starting with the first room.
  for (let k = 0; k < infantsOf(party || {}); k += 1) {
    const to = rooms.reduce((best, r) => (r.infants < best.infants ? r : best), rooms[0]);
    to.infants += 1;
  }
  return rooms;
}

export const roomsLabel = (n) => plural(n, "room", "rooms");
// "3 adults, 1 child, 1 infant". Takes a party (children with ages) or one
// room of a split (children and infants already counted apart).
export const guestsLabel = (g = {}) => {
  const infants = g.infants ?? infantsOf(g);
  const kids = g.infants != null ? (g.kids || 0) : (g.kids || 0) - infants;
  return [
    g.adults ? plural(g.adults, "adult", "adults") : null,
    kids ? plural(kids, "child", "children") : null,
    infants ? plural(infants, "infant", "infants") : null,
  ].filter(Boolean).join(", ");
};
// "2 rooms, 3 nights": what a hotel price on this trip is for.
export const stayUnit = (rooms, nights) => `${roomsLabel(rooms)}, ${plural(nights, "night", "nights")}`;

// Everything a screen needs about the rooms on a trip, in one call.
export function tripRooms(itinerary, opts) {
  const party = tripParty(itinerary, opts);
  return {
    party,
    travellers: party.adults + party.kids,
    rooms: roomsFor(party),
    split: roomSplit(party),
    guests: guestsLabel(party),
  };
}
