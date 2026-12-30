// ─── How many rooms a trip takes, and which ones ───
//
// Two questions, kept apart on purpose.
//
// 1. How many rooms does this group want? They set it on Who is travelling.
// 2. Can this hotel do it? That is different hotel by hotel: a villa in Ubud
//    sleeps four adults in one, a hotel in Seminyak needs two rooms for them.
//    Where a hotel cannot, it gets the fewest rooms that hold everyone, at the
//    lowest price, even when that means two different room types.
//
// A trip that never had a number set (a ready-made plan, somebody else's trip)
// is read with a usual number, never shown as advice. It follows what groups
// book with us (Bali and Thailand, June to
// December 2026): 3 adults take 1 room, 4 or 5 take 2, 6 or 7 take 3, and a
// room holds up to 4 people with children. A child under 2 shares a bed and
// does not count.

export const ROOM_MAX_GUESTS = 4;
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
      // The rooms they asked for. Empty on a trip where nobody was asked.
      rooms: p.rooms || null,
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
  return { adults: Math.max(1, Number(headCount) || 2), kids: 0, ages: [], rooms: null };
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

// Beds to find: everyone but the infants.
const sleepers = (party) => Math.max(1, party?.adults || 0) + bedded(party || {});

// We plan for two adults or more. One adult is stopped, with the reason.
export const isSolo = (party) => (party?.adults || 0) < 2;

// The usual number, for a trip where nobody was asked.
function usualRooms(party) {
  const adults = Math.max(1, party?.adults || 0);
  return Math.min(adults, Math.max(1, Math.floor(adults / 2), Math.ceil(sleepers(party) / ROOM_MAX_GUESTS)));
}

// The rooms this group wants. Never more than the adults: every room needs one.
export function roomsFor(party) {
  const adults = Math.max(1, party?.adults || 0);
  return Math.min(adults, Math.max(1, party?.rooms || usualRooms(party)));
}

// Who sleeps where, in rooms of a known size. Adults first, shared out evenly,
// then each child into the emptiest room with space, then infants. Returns
// null when these rooms cannot hold the group.
function seat(types, party) {
  const adults = Math.max(1, party?.adults || 0);
  const kids = bedded(party || {});
  if (types.length > adults) return null;
  if (types.reduce((n, t) => n + t.maxAdults, 0) < adults) return null;
  if (types.reduce((n, t) => n + t.maxGuests, 0) < adults + kids) return null;
  const seats = types.map((room) => ({ room, adults: 1, kids: 0, infants: 0 }));
  const least = (list, by) => list.reduce((best, r) => (by(r) < by(best) ? r : best), list[0]);
  for (let i = seats.length; i < adults; i += 1) {
    least(seats.filter((r) => r.adults < r.room.maxAdults), (r) => r.adults).adults += 1;
  }
  for (let i = 0; i < kids; i += 1) {
    least(seats.filter((r) => r.adults + r.kids < r.room.maxGuests), (r) => r.adults + r.kids).kids += 1;
  }
  for (let i = 0; i < infantsOf(party || {}); i += 1) least(seats, (r) => r.infants).infants += 1;
  return seats;
}

// "Ubud", "Ubud and Sanur", "Ubud, Sanur and Canggu". A city named once.
export const listOf = (names) => {
  const n = [...new Set(names)];
  return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
};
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

// ─── The rooms at one hotel ───

// "2 Deluxe Double Rooms", "1 Executive Suite".
const typeName = (name, count) => `${count} ${name}${count > 1 && !/s$/i.test(name) ? "s" : ""}`;

// One way of housing the group at a hotel: which rooms, who is in each, and
// what a night of all of them costs. Same room type twice is one group of two.
function asStay(types, party) {
  const seats = seat(types, party);
  if (!seats) return null;
  const rooms = seats.map((r, i) => ({ ...r, no: i + 1 }));
  const groups = [];
  rooms.forEach((r) => {
    const g = groups.find((x) => x.room.id === r.room.id);
    if (g) { g.count += 1; g.rooms.push(r); } else groups.push({ room: r.room, count: 1, rooms: [r] });
  });
  const count = types.length;
  const meals = [...new Set(types.map((t) => t.mealPlan))];
  return {
    id: types.map((t) => t.id).join(","),
    count, rooms, groups,
    mixed: groups.length > 1,
    pricePerNight: types.reduce((n, t) => n + t.pricePerNight, 0),
    // One room keeps its plain name, as a couple has always seen it.
    label: count === 1 ? types[0].name : groups.map((g) => typeName(g.room.name, g.count)).join(" + "),
    mealPlan: meals.length === 1 ? meals[0] : null,
    img: types[0].images?.[0],
  };
}

// Every choice of `n` rooms at this hotel that holds the group, cheapest
// first. A room type only appears as many times as the hotel has it left.
function staysOf(hotel, party, n) {
  const guests = sleepers(party);
  const types = [...(hotel.rooms || []), ...(guests > 2 ? hotel.familyRooms || [] : [])];
  const out = [];
  const pick = (from, chosen) => {
    if (chosen.length === n) { const s = asStay(chosen, party); if (s) out.push(s); return; }
    for (let i = from; i < types.length; i += 1) {
      if (chosen.filter((t) => t.id === types[i].id).length < (types[i].left ?? 99)) pick(i, [...chosen, types[i]]);
    }
  };
  pick(0, []);
  return out.sort((a, b) => a.pricePerNight - b.pricePerNight || a.groups.length - b.groups.length);
}

// What this hotel can offer the group. `best` is the stay we put forward,
// `options` the others worth choosing between: each room type on its own, and
// a mix only for a room type that cannot house everyone alone. `fits` says
// whether it is the number of rooms they asked for. Null when the hotel has
// no room for the group at all.
export function hotelStays(hotel, party) {
  if (!hotel) return null;
  const wanted = roomsFor(party);
  const most = Math.max(1, party?.adults || 0);
  for (let n = wanted; n <= most; n += 1) {
    const all = staysOf(hotel, party, n);
    if (all.length) {
      const options = [all[0]];
      const covered = () => new Set(options.flatMap((o) => o.groups.map((g) => g.room.id)));
      all.filter((s) => !s.mixed && s !== all[0]).forEach((s) => options.push(s));
      all.filter((s) => s.mixed).forEach((s) => {
        const have = covered();
        if (s.groups.some((g) => !have.has(g.room.id))) options.push(s);
      });
      options.sort((a, b) => a.pricePerNight - b.pricePerNight);
      return { best: all[0], options, count: n, wanted, fits: n === wanted };
    }
  }
  return null;
}

// The fewest rooms of one type that hold the group, never fewer than they asked
// for. The Maldives uses this: a stay there moves from one room type to another,
// and the group stays together in each. `short` says the resort has too few
// left. Null when the type cannot hold them in any number of rooms.
export function roomsOfOneType(type, party) {
  const wanted = roomsFor(party);
  const most = Math.max(1, party?.adults || 0);
  for (let n = wanted; n <= most; n += 1) {
    const stay = asStay(Array(n).fill(type), party);
    if (stay) return { ...stay, wanted, fits: n === wanted, short: n > (type.left ?? 99) };
  }
  return null;
}

// The stay already chosen at a hotel, or the one we would pick for them.
export const chosenStay = (stays, id) => stays?.options.find((s) => s.id === id) || stays?.best || null;

// More than a couple: the screens start saying rooms, who is in each, and which
// hotels can do it. A couple sees what a couple always has.
export const isGroup = (party) => sleepers(party) > 2 || roomsFor(party) > 1;
export const infantsIn = (party) => infantsOf(party || {});

// Everything a screen needs about the rooms on a trip, in one call.
export function tripRooms(itinerary, opts) {
  const party = tripParty(itinerary, opts);
  return {
    party,
    travellers: party.adults + party.kids,
    rooms: roomsFor(party),
    group: isGroup(party),
    guests: guestsLabel(party),
  };
}
