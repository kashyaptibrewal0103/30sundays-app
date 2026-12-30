import { recommendedRoute, routeNights, synthesizeItinerary } from "./buildData";
import { makeVersion, mvCtx, mvHero, mvResort, starterOptions, groupSplit } from "./maldivesPlan";

// ─── Demo trips for the rooms walkthrough ───
//
// The same Bali trip (Ubud, Seminyak, Sanur, Canggu), built for different
// groups and different numbers of rooms, so each case can be opened directly:
// a group that fits in one room in some cities and not in others, a stay in
// two room types, a family, and a couple. Fixed ids, so every step of the
// walkthrough opens the same trip every time.

const DAY = 86400000;
const num = (s) => Number(String(s).replace(/,/g, "")) || 0;

export const ROOM_CASES = [
  { key: "g4", name: "Aarav", party: { adults: 4, kids: 0, ages: [], rooms: 2 } },
  { key: "g31", name: "Meera", party: { adults: 3, kids: 1, ages: [8], rooms: 1 } },
  { key: "g6", name: "Kabir", party: { adults: 6, kids: 0, ages: [], rooms: 3 } },
  { key: "g2", name: "Ananya", party: { adults: 2, kids: 0, ages: [], rooms: 1 } },
  { key: "g42", name: "Rohan", party: { adults: 4, kids: 2, ages: [6, 9], rooms: 2 } },
  { key: "g41", name: "Ishaan", party: { adults: 4, kids: 0, ages: [], rooms: 1 } },
];

const idOf = (key) => 940000 + ROOM_CASES.findIndex((c) => c.key === key);
const dealOf = (key) => `demo_rooms_${key}`;
const verOf = (key) => `demo_rooms_${key}_v1`;

export function roomsDemoDeals() {
  const now = Date.now();
  const start = new Date(now + 75 * DAY); start.setHours(0, 0, 0, 0);
  const startDate = start.toISOString();
  return ROOM_CASES.map((c, i) => {
    const route = recommendedRoute("Bali", 7);
    const it = synthesizeItinerary({
      dest: "Bali", nights: routeNights(route), route, picksByCity: {}, vibes: [], startDate,
      party: c.party, id: idOf(c.key),
    });
    it._vibes = [];
    it.leadName = c.name;
    const customizations = {
      leadName: c.name, selectedDayOptions: {}, selectedHotels: {},
      travelDates: { fromDate: startDate, nights: it.nights, travelers: c.party.adults + c.party.kids },
      builtItinerary: it,
    };
    const price = num(it.price);
    return {
      id: dealOf(c.key), itineraryId: it.id, dest: "Bali",
      title: route.map((r) => r.city).join(" · "), img: it.img,
      customItinerary: it, createdAt: now - (i + 1) * 3600000,
      versions: [{
        id: verOf(c.key), num: 1, status: "quote", parentId: null, createdBy: "customer",
        customizations, committed: JSON.parse(JSON.stringify(customizations)),
        indicativePrice: price, livePrice: price, pricedAt: now - (i + 1) * 3600000, createdAt: now - (i + 1) * 3600000,
      }],
    };
  });
}

// Links into a demo trip: the trip, a hotel on it, the list of other hotels
// and one of them, each with whatever the step wants on the end. `stay` is
// which city: 0 Ubud, 1 Seminyak, 2 Sanur, 3 Canggu.
const qs = (key) => `dealId=${dealOf(key)}&versionId=${verOf(key)}`;
const hotelId = (stay, n) => encodeURIComponent(`${recommendedRoute("Bali", 7)[stay].city}-hotel-${n}`);
export const roomsLinks = {
  trip: (key, extra = "") => `/itinerary/${idOf(key)}?${qs(key)}${extra}`,
  hotel: (key, extra = "", stay = 0) => `/hotel-detail/${idOf(key)}/${stay}/${hotelId(stay, 0)}?current=${hotelId(stay, 0)}&${qs(key)}${extra}`,
  list: (key, extra = "", stay = 0) => `/hotels/${idOf(key)}/${stay}?current=${hotelId(stay, 0)}&${qs(key)}${extra}`,
  other: (key, extra = "", stay = 0, n = 2) => `/hotel-detail/${idOf(key)}/${stay}/${hotelId(stay, n)}?current=${hotelId(stay, 0)}&${qs(key)}${extra}`,
};

// ─── The same groups in the Maldives ───
//
// `resorts` names the options and, where it matters, the split; without it the
// trip starts on the resorts the app would pick for the group.
const MV_CASES = [
  { key: "g4", name: "Aarav", trip: { adults: 4, rooms: 2 } },
  { key: "g3", name: "Meera", trip: { adults: 3, rooms: 1 }, resorts: [["cocogiri", { beach: 2, water: 2 }], ["oblu-ailafushi"], ["centara-mirage"]] },
  { key: "g41", name: "Ishaan", trip: { adults: 4, rooms: 1 }, resorts: [["centara-mirage"], ["ozen-life-maadhoo"], ["oblu-ailafushi"]] },
  { key: "g51", name: "Kabir", trip: { adults: 5, rooms: 1 } },
  { key: "g8", name: "Vihaan", trip: { adults: 8, rooms: 4 } },
  { key: "g22", name: "Rohan", trip: { adults: 2, children: 2, childAges: [6, 9], rooms: 1 } },
  { key: "g2", name: "Ananya", trip: { adults: 2, rooms: 1 } },
];
const mvId = (key) => `demo_rooms_mv_${key}`;

export function mvRoomsDemoDeals() {
  const now = Date.now();
  const start = new Date(now + 75 * DAY); start.setHours(0, 0, 0, 0);
  return MV_CASES.map((c, i) => {
    const trip = { start: start.toISOString(), nights: 4, children: 0, childAges: [], ...c.trip };
    const ctx = mvCtx(trip);
    const options = c.resorts
      ? c.resorts.map(([id, split]) => ({ resortId: id, split: split || groupSplit(mvResort(id), ctx), meal: mvResort(id).meal }))
      : starterOptions(ctx);
    const createdAt = now - (i + 1) * 3600000;
    return {
      id: mvId(c.key), kind: "maldives", status: "active", dest: "Maldives", title: "Maldives",
      img: mvHero(mvResort(options[0].resortId)), itineraryId: 16, customItinerary: null, createdAt, traveller: { name: c.name },
      versions: [makeVersion(mvId(c.key), 1, { ...trip, options, flights: null }, { createdAt })], draft: null,
    };
  });
}
export const mvRoomsLinks = {
  trip: (key, q = "") => `/maldives/trip/${mvId(key)}${q}`,
  resort: (key, id, q = "") => `/maldives/trip/${mvId(key)}/resort/${id}?v=${mvId(key)}_v1${q}`,
  add: (key) => `/maldives/trip/${mvId(key)}/add?v=${mvId(key)}_v1`,
};
