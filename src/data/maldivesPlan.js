import { getResortById } from "./resortData";
import { roomsOfOneType, roomsFor, isGroup, infantsIn, guestsLabel, roomsLabel, listOf } from "./rooms";

// ─── Maldives, planned like every other trip ───
//
// Bali, Vietnam and Thailand are built in the app and changed in the app. The
// Maldives used to be a form and a phone call: the consultant sent quotes, one
// per resort, and My Plans showed each quote as if it were its own trip.
//
// Here a Maldives plan is one itinerary, like the others. It has dates, nights,
// travellers, and a short list of resort options to choose between, each with
// its own rooms. Saving a change makes a new version, the same as everywhere
// else. The resorts are the offering, so they get the page the hotels get.

const IMG = (n) => `https://cdn.30sundays.club/app_content/hotels/maldives/hero-images/${n}_hero.webp`;
const DAY = 86400000;

// ─── Meal plans ───
// Per person, per night, on top of the resort's own base plan.
export const MEALS = {
  bo: "Breakfast only",
  hb: "Half board",
  fb: "Full board",
  fbp: "Full board plus",
  ai: "All inclusive",
  aip: "All inclusive premium",
};
export const MEAL_COVERS = {
  bo: "Breakfast every day. Lunch, dinner and drinks are extra.",
  hb: "Breakfast and dinner every day. Lunch and drinks are extra.",
  fb: "All three meals, with soft drinks at meals. Alcohol is extra.",
  fbp: "All three meals and a set list of drinks, some alcohol included.",
  ai: "All meals, snacks and house drinks all day, alcohol included.",
  aip: "Everything in all inclusive, plus premium drinks and the minibar.",
};

// The same in one short line, for a card.
export const MEAL_LINE = {
  bo: "Breakfast daily, other meals are extra",
  hb: "Breakfast and dinner daily, lunch extra",
  fb: "All three meals, soft drinks, no alcohol",
  fbp: "All three meals and some drinks",
  ai: "All meals, snacks and drinks, with alcohol",
  aip: "All inclusive, with premium drinks too",
};
// The same, as lists: what each plan gives you, and what it leaves out.
const MEAL_LISTS = {
  bo: { yes: ["Breakfast every day"], no: ["Lunch and dinner", "Drinks and snacks"] },
  hb: { yes: ["Breakfast and dinner every day"], no: ["Lunch", "Drinks and snacks"] },
  fb: { yes: ["Breakfast, lunch and dinner every day", "Soft drinks at meals"], no: ["Alcohol", "Snacks between meals"] },
  fbp: { yes: ["Breakfast, lunch and dinner every day", "A set list of drinks, some alcohol included"], no: ["Drinks outside the set list", "Snacks between meals"] },
  ai: { yes: ["All meals and snacks", "House drinks all day, alcohol included"], no: ["Premium drinks"] },
  aip: { yes: ["All meals and snacks", "House and premium drinks all day", "The minibar in your room"], no: [] },
};
export const mealLists = (id) => MEAL_LISTS[id] || MEAL_LISTS.fb;

// ─── A room, said with what it looks out on ───
// Whether the room gets the sunset, and its own pool or jacuzzi if it has
// one, go in brackets after the name: "Water Villa (Sunset view, Private pool)".
export function roomTags(room) {
  const a = room.amenities || [];
  const pool = a.includes("Private pool") ? "Private pool"
    : a.includes("Plunge pool") ? "Plunge pool"
    : a.some((x) => /jacuzzi/i.test(x)) ? "Jacuzzi" : null;
  return [room.sunset == null ? null : room.sunset ? "Sunset view" : "No sunset view", pool].filter(Boolean);
}

const TRANSFER = {
  speedboat: (min) => ({ type: "speedboat", label: `Speedboat · ${min} min`, minutes: min }),
  seaplane: (min) => ({ type: "seaplane", label: `Seaplane · ${min} min`, minutes: min }),
};

// What any resort's general inclusions fall back to.
const BASE_INCLUSIONS = {
  standard: ["Return transfers from Malé airport", "Meals as per your meal plan", "Welcome drink on arrival", "Snorkelling gear", "WiFi across the island", "Green tax and all resort taxes"],
  special: ["Room upgrade on arrival, if one is free", "Early check-in and late check-out on request"],
  honeymoon: ["Bed decoration on arrival", "A honeymoon cake", "Sparkling wine in the room"],
  birthday: ["Room decoration", "Birthday cake"],
  anniversary: ["Room decoration", "Anniversary cake", "Sparkling wine"],
};
// What no room includes. What the meal plan leaves out goes above these.
const BASE_EXCLUSIONS = ["Spa treatments and excursions not listed above", "Flights, unless you add them", "Travel insurance"];

// ─── The resorts ───
//
// Room prices are for two adults, per night, on the resort's base meal plan,
// before GST. Transfers are per person, return. A room with minNights cannot
// be booked for fewer nights than that, so a split that gives it less goes to
// the consultant to price.
//
// `sleeps` is the most adults in a room; one that takes three also takes a
// fourth guest who is a child, unless `maxGuests` says otherwise. `left` is how
// many are free on the dates (plenty, when it is not there). A `family` room is
// only offered to a group the other rooms cannot hold in the rooms they asked
// for, and its rate covers four adults (`ratedFor`). `minAge` is an adults-only resort. All sample data.
export const MV_RESORTS = [
  {
    id: "oblu-ailafushi", name: "OBLU Xperience Ailafushi", stars: 4, atoll: "North Malé Atoll",
    transfer: { ...TRANSFER.speedboat(20), perPerson: 9000 }, meal: "ai",
    meals: [{ id: "ai", delta: 0 }, { id: "aip", delta: 7500 }],
    google: 4.5, gCount: 2140, booking: 8.9, bCount: 1310,
    photos: [30, 36, 33, 14, 47, 12, 15],
    facts: ["Infinity pool", "Spa", "Water sports"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Infinity pool", "Spa", "Gym", "Minibar", "Water sports"],
    tags: ["All inclusive", "Close to the airport", "Lively"],
    blurb: "A big, bright island twenty minutes from Malé. All inclusive, a long pool, and the easiest way into the Maldives.",
    about: "OBLU Xperience Ailafushi sits on a long, narrow island in North Malé Atoll, twenty minutes by speedboat from the airport. Its beach villas line the lagoon side and the water villas run out on a jetty to the east, so most rooms get a sunrise. Every stay is all inclusive, and the drinks list runs from breakfast to midnight.",
    honestNote: "Lively, not secluded. Ask for a water villa at the far end of the jetty if you want it quiet.",
    honest: [
      { good: true, icon: "waves", title: "Twenty minutes from the airport", body: "No seaplane, no waiting. You can land at 5 pm and still be at dinner." },
      { good: true, icon: "utensils", title: "All inclusive really means all", body: "House drinks, snacks between meals and the minibar refills are covered. Couples rarely spend extra here." },
      { icon: "users", title: "It is a busy island", body: "Over 200 rooms. The pool and the main restaurant fill up from 11 am. Water villas at the jetty's end are the quiet ones." },
      { icon: "fish", title: "The house reef is ordinary", body: "Good for a first snorkel, not for divers. The resort runs a boat to a better reef twice a day." },
    ],
    rooms: [
      { id: "beach", name: "Beach Villa", sunset: true, short: "Steps from the sand, with an outdoor shower.", size: 62, sleeps: 3, view: "Beach view", perNight: 45000, images: [IMG(15), IMG(50)], amenities: ["King bed", "Outdoor shower", "Private deck", "Minibar", "Rain shower"] },
      { id: "water", name: "Water Villa", sunset: false, short: "Over the lagoon, with a ladder into the sea.", size: 70, sleeps: 3, view: "Lagoon view", perNight: 58500, minNights: 2, images: [IMG(12), IMG(47)], amenities: ["King bed", "Sea ladder", "Glass floor panel", "Sun deck", "Bathtub"] },
    ],
  },
  {
    id: "centara-mirage", name: "Centara Mirage Lagoon Maldives", stars: 4, atoll: "North Malé Atoll",
    transfer: { ...TRANSFER.speedboat(15), perPerson: 8500 }, meal: "ai",
    meals: [{ id: "ai", delta: 0 }, { id: "aip", delta: 6500 }],
    google: 4.6, gCount: 980, booking: 9.0, bCount: 640,
    photos: [9, 200, 53, 35, 31, 25],
    facts: ["Water park", "Spa", "Kids club"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Water park", "Pool", "Spa", "Kids club", "Minibar"],
    tags: ["All inclusive", "New", "Family friendly"],
    blurb: "A new, playful resort built around a lagoon, fifteen minutes from Malé. All inclusive, with a water park for the morning.",
    about: "Centara Mirage opened in 2023 on a reclaimed island in North Malé Atoll. The overwater villas curve round a shallow lagoon and face the sunrise, and the beachfront rooms have open-air baths in a walled garden. It is all inclusive, with five restaurants and a small water park.",
    honestNote: "New and fun, but it is a built island: more lawns and pools than palms.",
    honest: [
      { good: true, icon: "sun", title: "Every overwater villa faces the sunrise", body: "And has its own jacuzzi on the deck, which is the thing couples write about most." },
      { good: true, icon: "waves", title: "Fifteen minutes from the airport", body: "One of the closest resorts to Malé." },
      { icon: "trees", title: "Young island, young trees", body: "It was built in 2023. The palms are small and there is less shade than on older islands." },
      { icon: "users", title: "Families come for the water park", body: "Mornings near the pools can be loud in school holidays. The adults' pool is at the far end." },
    ],
    rooms: [
      { id: "beachfront", name: "Beachfront Room with Open-air Bath", sunset: true, short: "On the sand, with a bath in a walled garden.", size: 58, sleeps: 3, view: "Beach view", perNight: 41000, images: [IMG(200), IMG(53)], amenities: ["King bed", "Open-air bathtub", "Garden", "Minibar", "Coffee machine"] },
      { id: "overwater", name: "Overwater Sunrise Villa with Jacuzzi", left: 3, sunset: false, short: "Over the lagoon, with a jacuzzi on the deck.", size: 74, sleeps: 3, view: "Sunrise view", perNight: 62000, minNights: 2, images: [IMG(35), IMG(31)], amenities: ["King bed", "Deck jacuzzi", "Sea ladder", "Sun loungers", "Bathtub"] },
      { id: "family", name: "Family Beachfront Suite", family: true, sunset: true, short: "Two bedrooms on the sand, with one living room.", size: 112, sleeps: 4, maxGuests: 6, ratedFor: 4, left: 3, view: "Beach view", perNight: 79000, images: [IMG(53), IMG(25)], amenities: ["Two bedrooms", "Living area", "Open-air bathtub", "Minibar"] },
    ],
  },
  {
    id: "cocogiri", name: "Cocogiri Island Resort", stars: 4, atoll: "Vaavu Atoll",
    transfer: { ...TRANSFER.speedboat(70), perPerson: 11000 }, meal: "fb",
    meals: [{ id: "fb", delta: 0 }, { id: "fbp", delta: 4500 }, { id: "ai", delta: 8000 }],
    google: 4.6, gCount: 892, booking: 9.0, bCount: 412,
    photos: [11, 3, 24, 22, 17, 54],
    facts: ["House reef", "Dive centre", "Spa"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Pool", "Spa", "Dive centre", "Minibar"],
    tags: ["Quiet", "Great reef", "Indian food"],
    blurb: "A small island with about 40 villas and one of the best house reefs near Malé. Quiet, warm and good value.",
    about: "Cocogiri is a compact island in the untouched Vaavu Atoll, seventy minutes by speedboat from the airport. With around forty villas, it never feels full. The reef starts a few metres off the beach, and the dive centre is one of the best regarded in the atoll. Full board is included, and the kitchen cooks Indian food on request.",
    honestNote: "The speedboat is seventy minutes. On a rough day, take something for the sea.",
    honest: [
      { good: true, icon: "fish", title: "Snorkel straight off the jetty", body: "Turtles most mornings. Our travellers rate the reef here higher than at resorts twice the price." },
      { good: true, icon: "utensils", title: "Indian food, asked for nicely", body: "Dal, paneer and rotis at dinner if you tell them on day one." },
      { icon: "waves", title: "A long boat ride", body: "Seventy minutes each way. Between June and August the sea can be rough." },
      { icon: "sparkles", title: "Simple rooms", body: "Clean and comfortable, but not new. You come here for the island, not the interiors." },
    ],
    rooms: [
      { id: "beach", name: "Beach Villa", sunset: true, short: "A few steps from the water, shaded by palms.", size: 55, sleeps: 3, view: "Beach view", perNight: 34000, images: [IMG(13), IMG(23)], amenities: ["King bed", "Private terrace", "Outdoor shower", "Minibar"] },
      { id: "water", name: "Water Villa", sunset: true, short: "On stilts over the reef, with a sea ladder.", size: 60, sleeps: 2, view: "Ocean view", perNight: 42500, minNights: 2, images: [IMG(54), IMG(224)], amenities: ["King bed", "Sea ladder", "Sun deck", "Bathtub"] },
    ],
  },
  {
    id: "anantara-veli", name: "Anantara Veli", stars: 5, minAge: 16, atoll: "South Malé Atoll",
    transfer: { ...TRANSFER.speedboat(30), perPerson: 10000 }, meal: "hb",
    meals: [{ id: "hb", delta: 0 }, { id: "fb", delta: 3500 }, { id: "ai", delta: 9000 }],
    google: 4.6, gCount: 1530, booking: 9.1, bCount: 870,
    photos: [21, 16, 18, 343, 37],
    facts: ["Adults only", "Spa", "Overwater pool"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Overwater pool", "Spa", "Gym", "Minibar"],
    tags: ["Adults only", "Quiet", "Overwater only"],
    blurb: "Adults only, overwater only. Thirty minutes from Malé, with Indian chefs on the team.",
    about: "Anantara Veli is an adults-only island in South Malé Atoll, thirty minutes by speedboat from the airport. Every room is over the water. It shares a lagoon with two sister resorts, so you can eat at their restaurants too.",
    honestNote: "No beach villas here, and no children. That is the point.",
    honest: [
      { good: true, icon: "heart", title: "Adults only", body: "The quietest pool deck of any resort this close to Malé." },
      { good: true, icon: "utensils", title: "Three resorts' restaurants", body: "Dine at the two sister islands on the same plan, a short boat hop away." },
      { icon: "wallet", title: "Half board is the base", body: "Lunch is extra. Most couples add full board, which is the better deal." },
    ],
    rooms: [
      { id: "deluxe", name: "Deluxe Overwater Bungalow", sunset: false, short: "Over the lagoon, with a deck and a sea ladder.", size: 58, sleeps: 2, view: "Lagoon view", perNight: 41000, images: [IMG(34), IMG(32)], amenities: ["King bed", "Sea ladder", "Bathtub", "Sun deck"] },
      { id: "pool", name: "Overwater Pool Bungalow", left: 3, sunset: true, short: "The same, with a plunge pool on the deck.", size: 69, sleeps: 2, view: "Ocean view", perNight: 50500, minNights: 2, images: [IMG(134), IMG(36)], amenities: ["King bed", "Plunge pool", "Sea ladder", "Bathtub"] },
    ],
  },
  {
    id: "centara-grand", name: "Centara Grand Island Resort", stars: 4, atoll: "South Ari Atoll",
    transfer: { ...TRANSFER.seaplane(25), perPerson: 36000 }, meal: "fb",
    meals: [{ id: "fb", delta: 0 }, { id: "ai", delta: 6000 }, { id: "aip", delta: 11000 }],
    google: 4.5, gCount: 1210, booking: 8.8, bCount: 690,
    photos: [26, 28, 19, 29, 250],
    facts: ["Long beach", "Spa", "Whale sharks nearby"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Pool", "Spa", "Dive centre", "Kids club", "Minibar"],
    tags: ["Seaplane", "Indian food", "Good value"],
    blurb: "A seaplane resort at a sensible price. Big suites, a long white beach and an Indian chef.",
    about: "Centara Grand sits in South Ari Atoll, a 25 minute seaplane ride from Malé. The suites are larger than most at this price, the beach wraps round half the island, and South Ari is where whale sharks are seen all year.",
    honestNote: "Seaplanes fly in daylight only. Land after 3 pm and you spend the first night near Malé.",
    honest: [
      { good: true, icon: "plane", title: "The seaplane is the experience", body: "Twenty-five minutes over the atolls. Most couples call it the best part of the trip." },
      { good: true, icon: "fish", title: "Whale sharks nearby", body: "South Ari is the best place in the Maldives to see them, all year round." },
      { icon: "clock", title: "Daylight flights only", body: "If your flight lands after 3 pm, plan a night near Malé. Your consultant will add it." },
    ],
    rooms: [
      { id: "beach", name: "Beach Suite", sunset: true, short: "A large suite opening straight onto the sand.", size: 84, sleeps: 3, view: "Beach view", perNight: 43000, images: [IMG(50), IMG(13)], amenities: ["King bed", "Living area", "Outdoor shower", "Bathtub"] },
      { id: "water", name: "Overwater Suite", sunset: true, short: "Over the lagoon, with a big sun deck.", size: 90, sleeps: 3, view: "Ocean view", perNight: 57000, minNights: 2, images: [IMG(224), IMG(47)], amenities: ["King bed", "Sea ladder", "Sun deck", "Bathtub"] },
      { id: "family", name: "Two Bedroom Beach Suite", family: true, sunset: true, short: "Two bedrooms and a living room, on the beach.", size: 140, sleeps: 4, maxGuests: 6, ratedFor: 4, left: 2, view: "Beach view", perNight: 82000, images: [IMG(28), IMG(50)], amenities: ["Two bedrooms", "Living area", "Outdoor shower", "Bathtub"] },
    ],
  },
  {
    id: "ozen-life-maadhoo", name: "OZEN LIFE MAADHOO", stars: 5, atoll: "South Malé Atoll",
    transfer: { ...TRANSFER.speedboat(35), perPerson: 12000 }, meal: "ai",
    meals: [{ id: "ai", delta: 0 }, { id: "aip", delta: 12000 }],
    google: 4.7, gCount: 1890, booking: 9.2, bCount: 1120,
    photos: [32, 40, 48, 20, 10],
    facts: ["Private pools", "Underwater dining", "Spa"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Pool", "Spa", "Underwater restaurant", "Kids club", "Minibar"],
    tags: ["All inclusive", "Private pools", "Indian food"],
    blurb: "Every villa has its own pool, and the all inclusive plan includes a dinner under the sea.",
    about: "OZEN LIFE MAADHOO is in South Malé Atoll, 35 minutes by speedboat. Every villa, on the beach or over the water, has a private pool. The all inclusive plan covers fine dining, including one dinner at the underwater restaurant.",
    honestNote: "The underwater dinner is one sitting a night. Ask your consultant to book it the day you confirm.",
    honest: [
      { good: true, icon: "waves", title: "A pool in every villa", body: "Beach or water, you never need the main pool." },
      { good: true, icon: "utensils", title: "One underwater dinner included", body: "M6m, six metres under the sea. Couples call it the highlight." },
      { icon: "calendar", title: "Book the underwater dinner early", body: "There is one sitting a night and it fills up weeks ahead." },
    ],
    rooms: [
      { id: "earth", name: "Earth Villa with Pool", sunset: false, short: "On the beach, with a pool in the garden.", size: 120, sleeps: 3, view: "Beach view", perNight: 57000, images: [IMG(53), IMG(200)], amenities: ["King bed", "Private pool", "Garden", "Outdoor shower"] },
      { id: "wind", name: "Wind Villa with Pool", sunset: true, short: "Over the water, with a pool on the deck.", size: 135, sleeps: 3, view: "Ocean view", perNight: 76000, minNights: 2, images: [IMG(134), IMG(35)], amenities: ["King bed", "Private pool", "Sea ladder", "Bathtub"] },
      { id: "family", name: "Earth Family Villa with Pool", family: true, sunset: false, short: "Two bedrooms on the beach, sharing a pool.", size: 205, sleeps: 4, maxGuests: 6, ratedFor: 4, left: 2, view: "Beach view", perNight: 109000, images: [IMG(200), IMG(53)], amenities: ["Two bedrooms", "Private pool", "Garden", "Outdoor shower"] },
    ],
  },
  {
    id: "soneva-fushi", name: "Soneva Fushi", stars: 5, atoll: "Baa Atoll",
    transfer: { ...TRANSFER.seaplane(30), perPerson: 58000 }, meal: "fb",
    meals: [{ id: "fb", delta: 0 }, { id: "ai", delta: 18000 }],
    google: 4.8, gCount: 1460, booking: 9.4, bCount: 520,
    photos: [23, 6, 100, 267, 126],
    facts: ["Observatory", "Open-air cinema", "Spa"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Pool", "Spa", "Open-air cinema", "Observatory", "Minibar"],
    tags: ["Seaplane", "Ultra luxury", "Barefoot"],
    blurb: "Barefoot luxury in a UNESCO biosphere. Huge villas, an observatory and an open-air cinema.",
    about: "Soneva Fushi is a jungle island in Baa Atoll, a UNESCO biosphere reserve, thirty minutes by seaplane. Shoes come off on arrival. The villas are among the largest in the country, and the island has an observatory, an open-air cinema and a chocolate room.",
    honestNote: "No shoes, no rush, and nothing cheap. Worth it if you will use the island.",
    honest: [
      { good: true, icon: "sparkles", title: "Some of the biggest villas anywhere", body: "Most come with a bicycle, a butler and their own path to the beach." },
      { good: true, icon: "heart", title: "Hanifaru Bay is next door", body: "Manta rays gather there from June to November." },
      { icon: "wallet", title: "Extras add up", body: "Excursions and the spa are priced at the top end. Budget for them." },
    ],
    rooms: [
      { id: "beachpool", name: "Beach Villa with Pool", sunset: true, short: "A private villa in the jungle, opening onto the beach.", size: 240, sleeps: 3, view: "Beach view", perNight: 88000, images: [IMG(15), IMG(200)], amenities: ["King bed", "Private pool", "Bicycle", "Outdoor bath"] },
      { id: "water", name: "Water Retreat", sunset: true, short: "Over the lagoon, with a water slide off the deck.", size: 210, sleeps: 3, view: "Lagoon view", perNight: 104000, minNights: 2, images: [IMG(343), IMG(12)], amenities: ["King bed", "Water slide", "Private pool", "Sun deck"] },
      { id: "jungle", name: "Jungle Reserve", left: 2, sunset: false, short: "Deep in the trees, two floors and a pool.", size: 360, sleeps: 4, view: "Jungle view", perNight: 116000, minNights: 2, images: [IMG(16), IMG(23)], amenities: ["King bed", "Private pool", "Two floors", "Butler"] },
    ],
  },
  {
    id: "st-regis", name: "The St. Regis Maldives", stars: 5, atoll: "Dhaalu Atoll",
    transfer: { ...TRANSFER.seaplane(45), perPerson: 62000 }, meal: "hb",
    meals: [{ id: "hb", delta: 0 }, { id: "fb", delta: 8000 }, { id: "ai", delta: 22000 }],
    google: 4.9, gCount: 2010, booking: 9.5, bCount: 780,
    photos: [31, 29, 37, 40, 250],
    facts: ["Butler service", "Overwater spa", "Whale Bar"],
    // What the island has, as amenities. Not places nearby or things to see.
    amenities: ["Infinity pool", "Overwater spa", "Gym", "Butler service", "Minibar"],
    tags: ["Seaplane", "Ultra luxury", "Butler"],
    blurb: "A butler for every villa and a whale-shaped library over the lagoon. The Maldives at its most polished.",
    about: "The St. Regis Vommuli sits in Dhaalu Atoll, 45 minutes by seaplane. Every villa has a pool and a butler, and the restaurants are among the best in the country, including the overwater Orientale and the Whale Bar.",
    honestNote: "Seaplanes stop at sunset. Land after 3 pm and you spend the first night near Malé.",
    honest: [
      { good: true, icon: "sparkles", title: "A butler for every villa", body: "They unpack, book dinners and remember how you take your coffee." },
      { good: true, icon: "utensils", title: "The food is the best on our list", body: "Orientale is worth one dinner on any budget." },
      { icon: "clock", title: "Daylight seaplanes only", body: "Land after 3 pm and you need a night near Malé. Your consultant will add it." },
    ],
    rooms: [
      { id: "garden", name: "Garden Villa with Pool", sunset: false, short: "Among the trees, a minute from the beach.", size: 155, sleeps: 3, view: "Garden view", perNight: 118000, images: [IMG(21), IMG(13)], amenities: ["King bed", "Private pool", "Butler", "Outdoor shower"] },
      { id: "overwater", name: "Overwater Villa with Pool", sunset: true, short: "Over the lagoon, with a pool and a sea ladder.", size: 155, sleeps: 3, view: "Ocean view", perNight: 152000, minNights: 2, images: [IMG(47), IMG(134)], amenities: ["King bed", "Private pool", "Butler", "Sea ladder"] },
      { id: "family", name: "Two Bedroom Garden Villa with Pool", family: true, sunset: false, short: "Two bedrooms among the trees, with a pool.", size: 290, sleeps: 4, maxGuests: 6, ratedFor: 4, left: 2, view: "Garden view", perNight: 224000, images: [IMG(13), IMG(21)], amenities: ["Two bedrooms", "Private pool", "Butler", "Outdoor shower"] },
    ],
  },
];

// The trip's own photo, which no resort uses, so the top of the trip never
// looks like one of its options.
export const MV_TRIP_HERO = IMG(34);
export const mvResort = (id) => MV_RESORTS.find((r) => r.id === id) || null;
export const mvPhotos = (r) => (r?.photos || []).map(IMG);
export const mvHero = (r) => IMG(r?.photos?.[0] ?? 30);
const resortInclusions = (r) => getResortById(r?.id)?.inclusions || BASE_INCLUSIONS;

// ─── What a room package comes with ───
//
// A package is a stay at the resort: its rooms, with the nights shared between
// them, on one meal plan. Inclusions and exclusions are said once for it. The
// meals and what they leave out come from the plan, so changing the plan
// changes both lists; what is in the room is listed for each room.
const SAID_BY_MEALS = /meal|all-inclusive plan|dining across|beverages/i;
export function packageInclusions(r, split, planId) {
  const inc = resortInclusions(r);
  const meals = mealLists(planId);
  const rooms = splitRooms(r, split).map((x) => x.room);
  // The best room has nothing to be upgraded to.
  const top = r.rooms.filter((x) => !x.family).reduce((a, b) => (b.perNight > a.perNight ? b : a));
  const canUpgrade = rooms.some((x) => x.id !== top.id && !x.family);
  return {
    included: [
      { key: "meals", title: `Meals: ${MEALS[planId]}`, items: meals.yes },
      ...rooms.map((x) => ({ key: `room-${x.id}`, title: `In the ${x.name}`, items: x.amenities || [] })),
      { key: "standard", title: "General inclusions", items: (inc.standard || []).filter((t) => !SAID_BY_MEALS.test(t)) },
      { key: "special", title: "Special inclusions", items: (inc.special || []).filter((t) => canUpgrade || !/room upgrade/i.test(t)) },
      { key: "honeymoon", title: "Honeymoon specials", items: inc.honeymoon || [] },
      { key: "birthday", title: "Birthday specials", items: inc.birthday || [] },
      { key: "anniversary", title: "Anniversary specials", items: inc.anniversary || [] },
    ].filter((g) => g.items.length),
    excluded: [...meals.no, ...BASE_EXCLUSIONS],
  };
}

// The meal plan a package is on: the one chosen, or the resort's own.
export const mealFor = (r, opt) => (r.meals.some((m) => m.id === opt?.meal) ? opt.meal : r.meal);

export const mvFaqs = (r) => (getResortById(r?.id)?.faqs || []).map((f) => ({ q: f.question, a: f.answer }));

// ─── Splits ───
//
// A split is how the nights are shared between rooms: { beach: 2, water: 2 }.
// Rooms with no nights are left out. The display order is always the room
// order in the resort, which is also the order you stay in them.
export const splitKey = (split) => Object.entries(split || {}).filter(([, n]) => n > 0).sort().map(([k, n]) => `${k}${n}`).join("-");
export const splitNights = (split) => Object.values(split || {}).reduce((s, n) => s + n, 0);
export const splitRooms = (r, split) => (r?.rooms || []).filter((rm) => (split?.[rm.id] || 0) > 0).map((rm) => ({ room: rm, nights: split[rm.id] }));
export const splitLabel = (r, split) => splitRooms(r, split).map(({ room, nights }) => `${nights}N ${room.name}`).join(" + ");

// ─── The group ───
//
// A trip holds adults, children with ages, and the rooms they asked for. The
// rooms screens elsewhere read that as a party.
export const mvParty = (m) => ({ adults: m?.adults || 2, kids: m?.children || 0, ages: m?.childAges || [], rooms: m?.rooms || null });
// What every price and every split needs to know about the trip.
export const mvCtx = (mv) => ({ nights: mv?.nights || 4, adults: mv?.adults || 2, children: mv?.children || 0, childAges: mv?.childAges || [], rooms: mv?.rooms || null, start: mv?.start });
export const mvGroup = (ctx) => isGroup(mvParty(ctx));
export const mvWho = (ctx) => guestsLabel(mvParty(ctx));
export const mvWanted = (ctx) => roomsFor(mvParty(ctx));

// An adults-only resort is not offered to a trip with a child too young for it.
// An age nobody gave counts as too young.
export const mvAllows = (r, ctx) => !r.minAge || !(ctx.children > 0)
  || Array.from({ length: ctx.children }, (_, i) => ctx.childAges?.[i]).every((a) => a != null && a >= r.minAge);

// "Beach Villas", "Overwater Villas with Pool".
export const roomNames = (name, n) => {
  if (n < 2) return name;
  const [head, ...rest] = name.split(" with ");
  return [/s$/i.test(head) ? head : `${head}s`, ...rest].join(" with ");
};

// How many of this room the group takes, and who is in each.
export const roomStay = (room, ctx) => roomsOfOneType({
  ...room, maxAdults: room.sleeps, maxGuests: room.maxGuests ?? (room.sleeps > 2 ? room.sleeps + 1 : room.sleeps), pricePerNight: room.perNight,
}, mvParty(ctx));

// The rooms this group can be offered at a resort.
export function roomsOffered(r, ctx) {
  const usual = r.rooms.filter((rm) => !rm.family);
  if (!mvGroup(ctx) || usual.some((rm) => { const s = roomStay(rm, ctx); return s?.fits && !s.short; })) return usual;
  return r.rooms;
}

// Each part of a stay: the room, its nights, and how many of it for the group.
export const legsOf = (r, split, ctx) => splitRooms(r, split).map((x) => ({ ...x, stay: roomStay(x.room, ctx) }));
// The most rooms any part of the stay needs beyond what they asked for.
const extraRooms = (r, split, ctx) => Math.max(0, ...legsOf(r, split, ctx).map(({ stay }) => (stay ? stay.count - stay.wanted : 9)));
export const splitFits = (r, split, ctx) => extraRooms(r, split, ctx) === 0;
export const resortFits = (r, ctx) => allSplits(r, ctx.nights, ctx).some((sp) => splitFits(r, sp, ctx));
export const anyResortFits = (ctx) => MV_RESORTS.some((r) => mvAllows(r, ctx) && resortFits(r, ctx));

// "2 rooms", or "1 room, then 2 rooms" when the parts of the stay differ.
export const roomsCount = (r, split, ctx) => {
  const counts = legsOf(r, split, ctx).map((l) => l.stay?.count || 1);
  return new Set(counts).size === 1 ? roomsLabel(counts[0]) : counts.map(roomsLabel).join(", then ");
};
// The rooms of a stay in words. A couple keeps the short form they always had.
export const stayLabel = (r, split, ctx) => (mvGroup(ctx)
  ? legsOf(r, split, ctx).map(({ room, nights, stay }) => `${stay?.count || 1} ${roomNames(room.name, stay?.count || 1)} (${nights}N)`).join(" + ")
  : splitLabel(r, split));

// Said when the rooms are not what they asked for. Null when they are, and on
// a trip where nobody was asked for a number.
export function mvRoomsNote(r, split, ctx) {
  if (!ctx.rooms || !split) return null;
  const legs = legsOf(r, split, ctx);
  const over = legs.filter((l) => l.stay && !l.stay.fits);
  if (!over.length) return null;
  const cant = `can't fit ${mvWho(ctx)} in ${roomsLabel(mvWanted(ctx))}, so you get`;
  const count = roomsCount(r, split, ctx);
  if (!anyResortFits(ctx)) return `No resort fits ${mvWho(ctx)} in ${roomsLabel(mvWanted(ctx))}, so you get ${count}.`;
  if (!resortFits(r, ctx)) return `This resort ${cant} ${count}.`;
  const names = `The ${listOf(over.map((l) => l.room.name))}`;
  return over.length < legs.length ? `${names} ${cant} ${roomsLabel(over[0].stay.count)} for those nights.` : `${names} ${cant} ${count}.`;
}

// Can the resort price this split straight away?
export function splitStatus(r, split, ctx = null) {
  const used = splitRooms(r, split);
  if (used.length === 0) return { priced: false, reason: "Pick at least one room" };
  const full = ctx && used.map(({ room }) => roomShort(room, ctx)).find(Boolean);
  if (full) return { priced: false, unavailable: true, reason: full };
  if (used.length > 2) return { priced: false, reason: "Three rooms in one stay is priced by the resort on request" };
  const short = used.find(({ room, nights }) => room.minNights && nights < room.minNights);
  if (short) return { priced: false, reason: `${short.room.name} needs at least ${short.room.minNights} nights, so the resort prices this on request` };
  return { priced: true };
}
// Why a room cannot be given to this group at all, or null when it can.
export function roomShort(room, ctx) {
  const stay = roomStay(room, ctx);
  if (!stay) return "This room can't fit your group.";
  return stay.short ? `Only ${room.left} left on your dates. Your group needs ${stay.count}.` : null;
}

// Every way of sharing the nights between two rooms (and each room alone):
// for four nights, 4-0, 3-1, 2-2, 1-3 and 0-4.
export function pairSplits(r, nights, aId, bId) {
  const out = [];
  for (let a = nights; a >= 0; a -= 1) {
    const split = {};
    if (a > 0) split[aId] = a;
    if (nights - a > 0) split[bId] = nights - a;
    out.push(split);
  }
  return out;
}

// Every way to stay at a resort for these nights: each room on its own, every
// two rooms with the nights shared between them, and, where a resort has three
// room types, all three in one stay.
export function allSplits(r, nights, ctx) {
  const rooms = roomsOffered(r, ctx).filter((rm) => !roomShort(rm, ctx));
  const out = []; const seen = new Set();
  const push = (sp) => { const k = splitKey(sp); if (!seen.has(k)) { seen.add(k); out.push(sp); } };
  rooms.forEach((rm) => push({ [rm.id]: nights }));
  rooms.forEach((a, i) => rooms.slice(i + 1).forEach((b) => {
    for (let n = nights - 1; n >= 1; n -= 1) push({ [a.id]: n, [b.id]: nights - n });
  }));
  // Every room type in one stay, each for at least a night. Resorts price
  // these on request.
  if (rooms.length >= 3) {
    const [a, b, c] = rooms;
    for (let x = nights - 2; x >= 1; x -= 1) {
      for (let y = nights - x - 1; y >= 1; y -= 1) push({ [a.id]: x, [b.id]: y, [c.id]: nights - x - y });
    }
  }
  return out;
}

// The split a resort opens on: half and half between its first two rooms,
// the beach first, which is how most couples do it.
export function defaultSplit(r, nights) {
  const [a, b] = r.rooms;
  if (!b || nights < 2) return { [a.id]: nights };
  const second = Math.max(b.minNights || 1, Math.ceil(nights / 2));
  return { [a.id]: nights - second, [b.id]: second };
}

// How close a split is to the way most couples stay: the opening split first,
// then two rooms with the nights shared most evenly, then a room on its own.
export const splitScore = (r, nights, split) => {
  const n = Object.values(split);
  return (splitKey(split) === splitKey(defaultSplit(r, nights)) ? -100 : 0) + (n.length === 2 ? Math.abs(n[0] - n[1]) : n.length === 1 ? 20 : 50);
};
// The ways to stay the resort prices straight away, the ones in the rooms they
// asked for first, then the fewest extra rooms, then the usual order.
export function rankedSplits(r, ctx) {
  return allSplits(r, ctx.nights, ctx).filter((sp) => splitStatus(r, sp, ctx).priced)
    .map((split) => ({ split, extra: extraRooms(r, split, ctx), score: splitScore(r, ctx.nights, split) }))
    .sort((a, b) => a.extra - b.extra || a.score - b.score);
}
// The split a resort starts on for this group. For a couple, the opening split.
export const groupSplit = (r, ctx) => rankedSplits(r, ctx)[0]?.split || defaultSplit(r, ctx.nights);

// The cheapest way to stay that the resort prices straight away: the
// "Starting from" on a resort card, and the split chosen for you when you
// open a resort to add it. A way in the rooms they asked for comes before a
// cheaper one that needs more.
export function cheapestSplit(r, ctx, meal = r?.meal) {
  let best = null;
  for (const { split, extra } of rankedSplits(r, ctx)) {
    if (best && extra > best.extra) break;
    const p = priceOption({ resortId: r.id, split, meal }, ctx);
    if (!best || p.total < best.p.total) best = { split, p, extra };
  }
  return best || { split: defaultSplit(r, ctx.nights), p: priceOption({ resortId: r.id, split: defaultSplit(r, ctx.nights), meal }, ctx) };
}

// The same stay, stretched or shrunk to a new number of nights. Each room
// keeps its share as near as it can, and the extra night goes to (or comes off)
// the last room, which is usually the water villa people came for.
export function rescaleSplit(r, split, nights) {
  const used = splitRooms(r, split);
  if (!used.length) return defaultSplit(r, nights);
  const total = splitNights(split);
  const out = {};
  let left = nights;
  used.forEach(({ room, nights: n }, i) => {
    if (i === used.length - 1) { out[room.id] = left; return; }
    const v = Math.max(1, Math.min(left - (used.length - 1 - i), Math.round((n / total) * nights)));
    out[room.id] = v;
    left -= v;
  });
  // A water villa that needs two nights should not be cut to one: take the
  // night from a room that can spare it.
  used.forEach(({ room }) => {
    const need = (room.minNights || 1) - (out[room.id] || 0);
    for (let k = 0; k < need; k += 1) {
      const donor = used.find(({ room: d }) => d.id !== room.id && out[d.id] > (d.minNights || 1));
      if (!donor) break;
      out[donor.room.id] -= 1; out[room.id] += 1;
    }
  });
  return Object.fromEntries(Object.entries(out).filter(([, n]) => n > 0));
}

// ─── Prices ───
//
// Prices move with the season. Peak is December to April, the monsoon months
// are cheaper. A change of dates can move a price, which is why a saved version
// fetches them again.
export function seasonFactor(startISO) {
  const m = startISO ? new Date(startISO).getMonth() : 1;
  if ([11, 0, 1, 2, 3].includes(m)) return 1;
  if ([4, 9, 10].includes(m)) return 0.93;
  return 0.86;
}
export const GREEN_TAX_PP_NIGHT = 510;
export const GST_RATE = 0.05;

// One resort option, priced. `factor` is what the live price came back as
// against our estimate; an estimate has factor 1.
export function priceOption(opt, ctx) {
  const r = mvResort(opt.resortId);
  if (!r) return null;
  const { nights, children = 0, start } = ctx;
  // Children under 2 share a bed and are free of rooms, meals and transfers.
  const kids = children - infantsIn(mvParty(ctx));
  const people = (ctx.adults || 2) + kids;
  const season = seasonFactor(start);
  const factor = opt.factor || 1;
  const status = splitStatus(r, opt.split, ctx);
  // Each part of the stay, room by room: the rate is for two adults, more for
  // a third adult or a child in that room.
  let childRooms = 0;
  const roomLines = legsOf(r, opt.split, ctx).map(({ room, nights: n, stay }) => {
    const base = room.perNight * n * season * factor;
    const list = (stay?.rooms || []).map((x) => {
      childRooms += base * 0.15 * x.kids;
      return { ...x, amount: Math.round(base * (1 + 0.35 * Math.max(0, x.adults - (room.ratedFor || 2)) + 0.15 * x.kids)) };
    });
    return { room, nights: n, count: list.length, rooms: list, label: `${n}N ${room.name}`, amount: list.reduce((t, x) => t + x.amount, 0) };
  });
  childRooms = Math.round(childRooms);
  const rooms = roomLines.reduce((t, l) => t + l.amount, 0);
  const plan = r.meals.find((m) => m.id === mealFor(r, opt));
  const meal = Math.round(plan.delta * people * nights * season * factor);
  const transfers = Math.round(r.transfer.perPerson * people * factor);
  const green = GREEN_TAX_PP_NIGHT * people * nights;
  const gst = Math.round((rooms + meal + transfers) * GST_RATE);
  const total = rooms + meal + transfers + green + gst;
  // What the children add, out of rooms, meals and transfers, so the cost
  // breakdown can show it as its own row.
  const childMeal = Math.round(plan.delta * kids * nights * season * factor);
  const childTransfers = Math.round(r.transfer.perPerson * kids * factor);
  return {
    resort: r, priced: status.priced && !opt.requested, reason: status.reason, requested: !!opt.requested,
    roomLines, rooms, meal, mealName: MEALS[plan.id], transfers, green, gst, total,
    child: childRooms + childMeal + childTransfers, childRooms, childMeal, childTransfers,
  };
}

// ─── Flights ───
//
// The same flights go with every resort option. Prices are per person, return.
export const MV_CITIES = [
  { city: "Delhi", code: "DEL" }, { city: "Mumbai", code: "BOM" }, { city: "Bengaluru", code: "BLR" },
  { city: "Chennai", code: "MAA" }, { city: "Kochi", code: "COK" }, { city: "Hyderabad", code: "HYD" },
];
export const MV_FLIGHTS = {
  Delhi: [
    { id: "del-6e", airline: "IndiGo", code: "6E", pp: 29800, out: { no: "6E 1771", dep: "08:15", arr: "12:20", dur: "4h 05m", stops: 0 }, back: { no: "6E 1772", dep: "13:20", arr: "17:35", dur: "4h 15m", stops: 0 } },
    { id: "del-ai", airline: "Air India", code: "AI", pp: 26400, out: { no: "AI 2401", dep: "05:40", arr: "11:55", dur: "6h 15m", stops: 1, via: "BLR" }, back: { no: "AI 2402", dep: "12:50", arr: "20:10", dur: "7h 20m", stops: 1, via: "BLR" } },
    { id: "del-uk", airline: "Air India Express", code: "IX", pp: 24900, out: { no: "IX 1121", dep: "10:30", arr: "17:05", dur: "6h 35m", stops: 1, via: "COK" }, back: { no: "IX 1122", dep: "18:00", arr: "00:45", dur: "6h 45m", stops: 1, via: "COK" } },
  ],
  Mumbai: [
    { id: "bom-6e", airline: "IndiGo", code: "6E", pp: 24200, out: { no: "6E 1129", dep: "09:05", arr: "12:20", dur: "3h 15m", stops: 0 }, back: { no: "6E 1130", dep: "13:15", arr: "16:50", dur: "3h 35m", stops: 0 } },
    { id: "bom-ai", airline: "Air India", code: "AI", pp: 26100, out: { no: "AI 213", dep: "11:40", arr: "14:55", dur: "3h 15m", stops: 0 }, back: { no: "AI 214", dep: "15:55", arr: "19:30", dur: "3h 35m", stops: 0 } },
  ],
  Bengaluru: [
    { id: "blr-6e", airline: "IndiGo", code: "6E", pp: 17800, out: { no: "6E 1127", dep: "10:10", arr: "12:15", dur: "2h 05m", stops: 0 }, back: { no: "6E 1128", dep: "13:05", arr: "15:15", dur: "2h 10m", stops: 0 } },
    { id: "blr-ai", airline: "Air India", code: "AI", pp: 19300, out: { no: "AI 2235", dep: "07:00", arr: "09:05", dur: "2h 05m", stops: 0 }, back: { no: "AI 2236", dep: "10:05", arr: "12:15", dur: "2h 10m", stops: 0 } },
  ],
  Chennai: [
    { id: "maa-6e", airline: "IndiGo", code: "6E", pp: 18900, out: { no: "6E 1183", dep: "09:50", arr: "11:50", dur: "2h 00m", stops: 0 }, back: { no: "6E 1184", dep: "12:40", arr: "14:45", dur: "2h 05m", stops: 0 } },
  ],
  Kochi: [
    { id: "cok-6e", airline: "IndiGo", code: "6E", pp: 15400, out: { no: "6E 1105", dep: "11:20", arr: "12:40", dur: "1h 20m", stops: 0 }, back: { no: "6E 1106", dep: "13:30", arr: "14:55", dur: "1h 25m", stops: 0 } },
    { id: "cok-ix", airline: "Air India Express", code: "IX", pp: 13900, out: { no: "IX 271", dep: "08:45", arr: "10:05", dur: "1h 20m", stops: 0 }, back: { no: "IX 272", dep: "11:00", arr: "12:25", dur: "1h 25m", stops: 0 } },
  ],
  Hyderabad: [
    { id: "hyd-6e", airline: "IndiGo", code: "6E", pp: 21600, out: { no: "6E 1137", dep: "08:40", arr: "11:10", dur: "2h 30m", stops: 0 }, back: { no: "6E 1138", dep: "12:00", arr: "14:40", dur: "2h 40m", stops: 0 } },
  ],
};
export const cityCode = (city) => MV_CITIES.find((c) => c.city === city)?.code || "DEL";
export function flightOf(sel) {
  if (!sel) return null;
  const f = (MV_FLIGHTS[sel.city] || []).find((x) => x.id === sel.id);
  return f ? { ...f, city: sel.city, from: cityCode(sel.city) } : null;
}
export const flightsTotal = (sel, people, factor = 1) => {
  const f = flightOf(sel);
  return f ? Math.round(f.pp * people * factor) : 0;
};

// ─── A plan's numbers ───
//
// Everything the trip page, the cost breakdown and the My Plans card need, from
// one version (or the unsaved draft). The lowest priced option is what the
// card says "Starting from"; with one option, it is simply the price.
export function planNumbers(mv) {
  const people = (mv.adults || 2) + (mv.children || 0);
  const ctx = mvCtx(mv);
  const flights = flightsTotal(mv.flights, people, mv.flightsFactor || 1);
  const options = (mv.options || []).map((o, i) => {
    const p = priceOption(o, ctx);
    return { ...o, index: i, p, total: p?.priced ? p.total + flights : null };
  });
  const priced = options.filter((o) => o.total != null);
  const from = priced.length ? Math.min(...priced.map((o) => o.total)) : null;
  return { people, flights, options, from, single: options.length === 1, allRequested: priced.length === 0 };
}

export const fmtINR = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
export const endOf = (start, nights) => new Date(new Date(start).getTime() + nights * DAY).toISOString();
export const dayMonth = (iso) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");
export const dateRange = (start, nights) => {
  if (!start) return "";
  const a = new Date(start); const b = new Date(a.getTime() + nights * DAY);
  const mo = (d) => d.toLocaleDateString("en-IN", { month: "short" });
  return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${mo(a)}` : `${a.getDate()} ${mo(a)} – ${b.getDate()} ${mo(b)}`;
};

// ─── Versions and the draft ───
//
// A version is what was saved and priced. The draft is the changes made since,
// kept on the deal so they survive going to a resort page and back. Saving
// turns the draft into the next version, with live prices.
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
// What the live price came back as, against the estimate: within about 2%.
export const liveFactor = (seed) => 1 + ((hash(seed) % 41) - 20) / 1000;

export function makeVersion(dealId, num, mv, { createdAt = Date.now() } = {}) {
  const id = `${dealId}_v${num}`;
  const priced = {
    ...mv,
    options: mv.options.map((o) => ({ ...o, factor: o.requested ? 1 : liveFactor(`${id}${o.resortId}${splitKey(o.split)}`) })),
    flightsFactor: mv.flights ? liveFactor(`${id}flights`) : 1,
  };
  const n = planNumbers(priced);
  const perPerson = n.from ? Math.round(n.from / n.people) : 0;
  return {
    id, num, status: "quote", parentId: null, createdBy: "customer",
    destination: "Maldives", itineraryId: 16, title: "Maldives",
    customizations: { travelDates: { fromDate: mv.start, nights: mv.nights, travelers: n.people, kids: mv.children || 0 }, selectedDayOptions: {}, selectedHotels: {} },
    indicativePrice: perPerson, livePrice: perPerson, pricedAt: createdAt, createdAt,
    mv: priced,
  };
}

const optionOf = (resortId, nights, extra = {}) => {
  const r = mvResort(resortId);
  return { resortId, split: defaultSplit(r, nights), meal: r.meal, ...extra };
};

// The plan a new enquiry starts with: two resorts that suit most couples,
// each on its usual split for the nights asked for.
// The resorts a plan is built with, in the order they are offered. A new
// itinerary starts with the first three; when an itinerary is built again,
// the next ones on this list top it back up to three.
const STARTER_ORDER = ["oblu-ailafushi", "centara-mirage", "anantara-veli", "cocogiri", "centara-grand", "ozen-life-maadhoo", "st-regis", "soneva-fushi"];
export const OPTIONS_TARGET = 3;

// For a group, the resorts that can do it in the rooms they asked for come
// before the ones that need more. Adults-only resorts are left out when there
// are children.
const starterIds = (ctx) => {
  const ids = STARTER_ORDER.filter((id) => mvAllows(mvResort(id), ctx));
  const extra = new Map(ids.map((id) => [id, rankedSplits(mvResort(id), ctx)[0]?.extra ?? 99]));
  return ids.sort((a, b) => extra.get(a) - extra.get(b));
};
const groupOption = (id, ctx) => optionOf(id, ctx.nights, { split: groupSplit(mvResort(id), ctx) });

export function starterOptions(ctx) {
  return starterIds(ctx).slice(0, OPTIONS_TARGET).map((id) => groupOption(id, ctx));
}

// Rebuilt for new dates, nights or travellers: the resorts already chosen
// stay, with their rooms re-split for the nights, and if there are fewer than
// three, resorts are added to make three. A split the group no longer fits is
// worked out again, and an adults-only resort comes off when there are now
// children. Returns the options, how many were added, and the names that came
// off. `from` and `to` are the trip before and after.
export function rebuildOptions(options, from, to) {
  const ctx = mvCtx(to);
  const sameGroup = JSON.stringify(mvParty(from)) === JSON.stringify(mvParty(to));
  const gone = options.filter((o) => !mvAllows(mvResort(o.resortId), ctx));
  const kept = options.filter((o) => !gone.includes(o)).map((o) => {
    const r = mvResort(o.resortId);
    let split = from.nights === to.nights ? o.split : rescaleSplit(r, o.split, to.nights);
    if (splitStatus(r, split, ctx).unavailable || (!sameGroup && !splitFits(r, split, ctx))) split = groupSplit(r, ctx);
    return { ...o, split, requested: !splitStatus(r, split, ctx).priced };
  });
  const have = new Set(kept.map((o) => o.resortId));
  const added = starterIds(ctx).filter((id) => !have.has(id)).slice(0, Math.max(0, OPTIONS_TARGET - kept.length)).map((id) => groupOption(id, ctx));
  return { options: [...kept, ...added], added: added.length, removed: gone.map((o) => mvResort(o.resortId).name) };
}

export function newMaldivesDeal({ id = `mv_${Date.now()}`, name, adults, children, childAges = [], rooms = 1, start, nights }) {
  const now = Date.now();
  const trip = { start, nights, adults, children, childAges, rooms };
  const mv = { ...trip, options: starterOptions(mvCtx(trip)), flights: null };
  return {
    id, kind: "maldives", status: "active", dest: "Maldives", title: "Maldives", img: mvHero(mvResort("oblu-ailafushi")),
    itineraryId: 16, customItinerary: null, createdAt: now, traveller: { name },
    versions: [makeVersion(id, 1, mv, { createdAt: now })],
    draft: null,
  };
}

// ─── Demo plans for the lab ───
//
// One plan for each shape a Maldives plan can take in My Plans:
//   one version, one resort quote      (the card shows the price)
//   one version, several quotes        ("Starting from" the lowest)
//   several versions, several quotes   (V1 had three resorts, V2 has two)
//   several versions, one quote now    (V1 compared two, V2 kept one)
export const MV_DEMO_IDS = ["demo_mv", "demo_mv_single", "demo_mv_onev", "demo_mv_kept"];
export function mvDemoDeals() {
  const now = Date.now();
  const startIn = (days) => { const d = new Date(now + days * DAY); d.setHours(0, 0, 0, 0); return d.toISOString(); };
  const plan = (id, created, versions, name = "Ananya") => {
    const vs = versions.map((v, i) => makeVersion(id, i + 1, v.mv, { createdAt: now - v.ago * DAY }));
    const latest = vs[vs.length - 1].mv;
    return { id, kind: "maldives", status: "active", dest: "Maldives", title: "Maldives", img: mvHero(mvResort(latest.options[0].resortId)), itineraryId: 16, customItinerary: null, createdAt: now - created * DAY, traveller: { name }, versions: vs, draft: null };
  };
  const mv = (start, nights, ids, extra = {}) => ({ start, nights, adults: 2, children: 0, flights: null, options: ids.map((r) => optionOf(r, nights)), ...extra });

  const feb = startIn(88);
  return [
    // Several versions, several quotes.
    plan("demo_mv", 3, [
      { ago: 3, mv: mv(feb, 4, ["oblu-ailafushi", "centara-mirage", "cocogiri"]) },
      { ago: 1, mv: mv(feb, 4, ["oblu-ailafushi", "centara-mirage"], { flights: { city: "Delhi", id: "del-6e" } }) },
    ]),
    // One version, one quote.
    plan("demo_mv_single", 6, [
      { ago: 6, mv: mv(startIn(120), 5, ["st-regis"]) },
    ]),
    // One version, several quotes.
    plan("demo_mv_onev", 2, [
      { ago: 2, mv: mv(startIn(60), 4, ["centara-mirage", "ozen-life-maadhoo", "centara-grand"], { adults: 2, children: 1, childAges: [6], rooms: 1 }) },
    ]),
    // Several versions, one quote in the latest.
    plan("demo_mv_kept", 9, [
      { ago: 9, mv: mv(startIn(150), 3, ["cocogiri", "anantara-veli"]) },
      { ago: 5, mv: mv(startIn(150), 4, ["anantara-veli"]) },
    ]),
  ];
}

export const latestVersion = (deal) => [...(deal?.versions || [])].sort((a, b) => b.num - a.num)[0] || null;

// ─── What changed ───
//
// The changes since the version on screen, the way the trip page lists them
// for Bali or Vietnam: what changed, the detail, and how to undo it. Undo
// puts that one thing back as it was in the version.
export function changeItems(base, draft) {
  if (!base || !draft) return [];
  const out = [];
  const name = (id) => mvResort(id)?.name;
  const who = (m) => `${m.adults} adult${m.adults === 1 ? "" : "s"}${m.children ? `, ${m.children} child${m.children === 1 ? "" : "ren"}` : ""}`;
  const ctx = mvCtx(draft);
  if (base.start !== draft.start) out.push({ key: "start", title: "Travel dates", detail: `${dayMonth(base.start)} to ${dayMonth(draft.start)}`, undo: (m) => ({ ...m, start: base.start }) });
  if (base.nights !== draft.nights) out.push({ key: "nights", title: "Nights", detail: `${base.nights} to ${draft.nights} nights`, undoable: false });
  if (base.adults !== draft.adults || (base.children || 0) !== (draft.children || 0)) {
    out.push({ key: "who", title: "Travellers", detail: `${who(base)} to ${who(draft)}`, undo: (m) => ({ ...m, adults: base.adults, children: base.children }) });
  }
  const ids = (l) => l.map((o) => o.resortId);
  draft.options.filter((o) => !ids(base.options).includes(o.resortId)).forEach((o) => out.push({
    key: `add-${o.resortId}`, title: "Resort added", detail: name(o.resortId),
    undo: (m) => ({ ...m, options: m.options.filter((x) => x.resortId !== o.resortId) }),
  }));
  base.options.filter((o) => !ids(draft.options).includes(o.resortId)).forEach((o) => out.push({
    key: `rm-${o.resortId}`, title: "Resort removed", detail: name(o.resortId),
    undo: (m) => { const at = base.options.findIndex((x) => x.resortId === o.resortId); const list = [...m.options]; list.splice(Math.min(at, list.length), 0, o); return { ...m, options: list }; },
  }));
  draft.options.forEach((o) => {
    const b = base.options.find((x) => x.resortId === o.resortId);
    if (b) {
      const r = mvResort(o.resortId);
      const was = mealFor(r, b); const now = mealFor(r, o);
      if (was !== now) out.push({
        key: `meals-${o.resortId}`, title: `Meal plan at ${r.name}`, detail: `${MEALS[was]} to ${MEALS[now]}`,
        undo: (m) => ({ ...m, options: m.options.map((x) => (x.resortId === o.resortId ? { ...x, meal: b.meal } : x)) }),
      });
    }
    if (!b || base.nights !== draft.nights) return;
    if (splitKey(b.split) !== splitKey(o.split)) {
      const r = mvResort(o.resortId);
      out.push({
        key: `rooms-${o.resortId}`, title: `Rooms at ${name(o.resortId)}`, detail: `${stayLabel(r, b.split, ctx)} to ${stayLabel(r, o.split, ctx)}`,
        undo: (m) => ({ ...m, options: m.options.map((x) => (x.resortId === o.resortId ? { ...x, split: b.split, requested: b.requested } : x)) }),
      });
    }
  });
  const fk = (f) => (f ? `${f.city}${f.id}` : "");
  if (fk(base.flights) !== fk(draft.flights)) {
    const label = (sel) => { const f = flightOf(sel); return f ? `${f.airline}, from ${sel.city}` : "No flights"; };
    out.push({ key: "flights", title: draft.flights ? (base.flights ? "Flights changed" : "Flights added") : "Flights removed", detail: draft.flights ? label(draft.flights) : label(base.flights), undo: (m) => ({ ...m, flights: base.flights }) });
  }
  return out;
}

// The same, as one line each, for anything that only needs to know whether
// (or what) something changed.
export const describeChanges = (base, draft) => changeItems(base, draft).map((c) => `${c.title}: ${c.detail}`);

// The draft a change starts from: the open draft if there is one, else the
// version on screen.
const withoutLivePrice = (o) => { const copy = { ...o }; delete copy.factor; return copy; };
export const draftOf = (deal, version) => {
  if (deal?.draft?.mv) return deal.draft.mv;
  const copy = { ...version.mv, options: version.mv.options.map(withoutLivePrice) };
  delete copy.flightsFactor;
  return copy;
};

// Another meal plan for a package. Nothing else about the trip moves, so unlike
// other changes this keeps every price the version was saved at: the price goes
// up or down by exactly what the new plan costs.
export const withMeal = (deal, version, resortId, meal) => {
  const cur = deal.draft?.baseId === version.id ? deal.draft.mv : version.mv;
  return { ...cur, options: cur.options.map((o) => (o.resortId === resortId ? { ...o, meal } : o)) };
};

// The two-resort demo plan with some changes made and not yet saved: five
// nights instead of four, Cocogiri added, and flights from Mumbai.
export function mvDemoWithDraft() {
  const all = mvDemoDeals();
  const deal = all.find((d) => d.id === "demo_mv");
  const v2 = deal.versions.find((v) => v.num === 2);
  const base = draftOf(null, v2);
  const nights = 5;
  const options = [...base.options, { resortId: "cocogiri", split: defaultSplit(mvResort("cocogiri"), 4), meal: "fb" }]
    .map((o) => ({ ...o, split: rescaleSplit(mvResort(o.resortId), o.split, nights) }));
  return all.map((d) => (d.id === deal.id ? { ...deal, draft: { baseId: v2.id, mv: { ...base, nights, options, flights: { city: "Mumbai", id: "bom-6e" } } } } : d));
}
