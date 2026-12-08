import { recommendedRoute, routeNights, synthesizeItinerary } from "./buildData";

// ─── Demo trips for the rooms walkthrough ───
//
// The same Bali trip, built for five different parties, so the rooms a party
// needs can be seen side by side: one room for a couple, two for three or four
// adults, three for six, and what children and an infant do to the count.
// Fixed ids, so every step of the walkthrough opens the same trip every time.

const DAY = 86400000;
const num = (s) => Number(String(s).replace(/,/g, "")) || 0;

export const ROOM_CASES = [
  { key: "g4", name: "Aarav", party: { adults: 4, kids: 0, ages: [] }, label: "4 adults" },
  { key: "g31", name: "Meera", party: { adults: 3, kids: 1, ages: [8] }, label: "3 adults, 1 child" },
  { key: "g6", name: "Kabir", party: { adults: 6, kids: 0, ages: [] }, label: "6 adults" },
  { key: "g2", name: "Ananya", party: { adults: 2, kids: 0, ages: [] }, label: "2 adults" },
  { key: "g22", name: "Rohan", party: { adults: 2, kids: 2, ages: [6, 1] }, label: "2 adults, 1 child, 1 infant" },
  { key: "g3", name: "Ishaan", party: { adults: 3, kids: 0, ages: [] }, label: "3 adults" },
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

// Links into a demo trip: the trip, its first hotel, the list of other hotels
// and one of them, each with whatever the step wants on the end.
const qs = (key) => `dealId=${dealOf(key)}&versionId=${verOf(key)}`;
const firstCity = () => recommendedRoute("Bali", 7)[0].city;
const hotelId = (n) => encodeURIComponent(`${firstCity()}-hotel-${n}`);
export const roomsLinks = {
  trip: (key, extra = "") => `/itinerary/${idOf(key)}?${qs(key)}${extra}`,
  hotel: (key, extra = "") => `/hotel-detail/${idOf(key)}/0/${hotelId(0)}?current=${hotelId(0)}&${qs(key)}${extra}`,
  list: (key, extra = "") => `/hotels/${idOf(key)}/0?current=${hotelId(0)}&${qs(key)}${extra}`,
  other: (key, extra = "", n = 2) => `/hotel-detail/${idOf(key)}/0/${hotelId(n)}?current=${hotelId(0)}&${qs(key)}${extra}`,
};
