// ─── The destination page, v7, for every country we sell ───
//
// Everything the page shows that the app did not already hold: the intro, the
// flights from Indian cities, the visa, the money, what travellers liked, the
// questions. Facts are as of November 2026 and are samples until the team
// checks them; visa rules in particular move often.
//
// Seasons, weather, areas, activities, trips and photos all come from the
// app's own data, so this page can never disagree with the planner.

import { destData, customerPhotos, maldivesImgs, allItineraries } from "../data";
import { destMeta, destAreas, cityCoords } from "./buildData";
import { JPSG_ROWS, JPSG_V7 } from "./japanSingapore";
import { JPSG_PHOTOS } from "./jpsgPhotos";
import { BOOKED_TRIPS } from "./bookedTrips";
import { activitiesFor } from "./discoverData";

const CDN = "https://cdn.30sundays.club/app_content";

export const AS_OF = "November 2026";

export const V7_DESTS = ["Bali", "Thailand", "Vietnam", "Maldives", "Sri Lanka", "Mauritius", "New Zealand", "Japan", "Singapore"];

// Mauritius has no planner metadata yet, so its seasons and areas live here.
const MAURITIUS_SEASONS = {
  peak: ["Sep", "Oct", "Nov", "Dec"],
  shoulder: ["Apr", "May", "Jun", "Jul", "Aug"],
};
const MAURITIUS_AREAS = [
  { city: "Grand Baie", n: 2, tag: "Beaches, boats and nightlife", lat: -20.0106, lng: 57.5800 },
  { city: "Belle Mare", n: 2, tag: "Long calm beach, big resorts", lat: -20.1900, lng: 57.7700 },
  { city: "Le Morne", n: 2, tag: "Mountain, lagoon, kitesurfing", lat: -20.4560, lng: 57.3100 },
  { city: "Flic en Flac", n: 2, tag: "Sunsets, dolphins, snorkelling", lat: -20.2740, lng: 57.3630 },
  { city: "Port Louis", n: 0, tag: "Markets and the waterfront", lat: -20.1609, lng: 57.5012 },
];

export function seasonsFor(dest) {
  if (dest === "Mauritius") return MAURITIUS_SEASONS;
  const m = destMeta[dest];
  return m ? { peak: m.peak, shoulder: m.shoulder } : { peak: [], shoulder: [] };
}

export function areasFor(dest) {
  if (dest === "Mauritius") return MAURITIUS_AREAS;
  return (destAreas[dest] || []).map((a) => ({
    city: a.city, n: a.n, tag: a.tag,
    lat: cityCoords[a.city]?.lat, lng: cityCoords[a.city]?.lng,
  }));
}

// Pictures we never show: we tell travellers to skip the Bali swing and the
// Handara gate, so neither appears anywhere on the page.
export const isBanned = (src = "") => /swing|handara/i.test(src);

// ─── Per destination ───
//
// flights: one row per Indian city. kind is "Direct" or "1 layover". When no
// row is direct, the page says "No direct flights from India" above them.
// money: two conversions, written the way people say them.
export const V7 = {
  Bali: {
    rating: 4.6, reviews: "1,000+",
    intro: "Bali is one island with three holidays in it. Inland around Ubud it is rice terraces, temples and jungle villas. The south coast is beach clubs, surf and sunset dinners on the cliffs. A short boat ride away, Nusa Penida has the cliffs and clear water from the photos. Easy for first-timers, with vegetarian and Indian food everywhere.",
    vibes: [["Islands", `/vibes/bali-islands.jpg`, `${CDN}/bali/kelingking_beach_65.jpg`, `${CDN}/bali/tree_house_nusa_penida_3.jpg`], ["Temples", `/vibes/bali-temples.jpg`, `/vibes/bali-temples-2.jpg`, `/vibes/bali-temples-3.jpg`], ["Beaches", `/vibes/bali-beaches.jpg`, `/vibes/bali-beaches-2.jpg`], ["Rice terraces", `${CDN}/bali/tegallalang_rice_fields_4.jpg`, `/vibes/bali-rice-2.jpg`], ["Volcanoes", `/vibes/bali-volcanoes.jpg`], ["Nightlife", `/vibes/bali-nightlife.jpg`, `/vibes/bali-nightlife-2.jpg`, `/vibes/bali-nightlife-3.jpg`]],
    flights: [
      { city: "Delhi", code: "DEL", to: "DPS", kind: "Direct", time: "About 7 hrs" },
      { city: "Bengaluru", code: "BLR", to: "DPS", kind: "Direct", time: "About 7 hrs" },
      { city: "Mumbai", code: "BOM", to: "DPS", kind: "1 layover", time: "9 to 11 hrs" },
    ],
    flightNote: "Other cities connect through Singapore or Kuala Lumpur. We help you pick the flight.",
    airports: [{ name: "Denpasar (DPS)", note: "Bali's only international airport, in the south" }],
    visa: {
      stay: "Up to 30 days", short: "On arrival", title: "Visa on arrival",
      lines: ["Stay up to 30 days. You get it at the airport when you land, in a few minutes.",
              "Or get an e-Visa online before you fly. It takes 1 to 3 days."],
    },
    currency: { name: "Rupiah (IDR)", a: ["₹1", "Rp 188"], b: ["$1", "Rp 16,500"],
      note: "Rupees are not taken in Bali. Carry US dollars and change them at a money changer there." },
    liked: ["Ubud rice terraces", "Nusa Penida day trip", "Easy vegetarian food"],
    disliked: ["Long drives between areas", "Crowds at the popular spots"],
    peers: ["Thailand", "Vietnam"],
  },
  Thailand: {
    rating: 4.6, reviews: "1,000+",
    intro: "Thailand is two trips in one. Bangkok is temples, rooftop bars and night markets that run till late. The south is islands: Phuket and Krabi for long beaches, Phi Phi for the boat days and the clear water. It is close, easy to get around, and the food works for every kind of eater.",
    vibes: [["Islands", `${CDN}/thailand/pileh_lagoon_439.jpg`], ["Beaches", `${CDN}/thailand/long_beach_koh_phi_phi_468.jpg`], ["Temples", `${CDN}/thailand/big_buddha_temple_koh_samui_459.jpg`], ["Waterfalls", `${CDN}/thailand/angel_waterfall_park_493.jpg`]],
    flights: [
      { city: "Delhi", code: "DEL", to: "BKK", kind: "Direct", time: "About 4.5 hrs" },
      { city: "Mumbai", code: "BOM", to: "BKK", kind: "Direct", time: "About 4.5 hrs" },
      { city: "Kolkata", code: "CCU", to: "BKK", kind: "Direct", time: "About 2.5 hrs" },
      { city: "Bengaluru", code: "BLR", to: "BKK", kind: "Direct", time: "About 4 hrs" },
    ],
    flightNote: "Most Indian cities fly direct to Bangkok, some to Phuket too. We help you pick the flight.",
    airports: [
      { name: "Bangkok (BKK, DMK)", note: "Most flights from India land here" },
      { name: "Phuket (HKT)", note: "For the islands in the south" },
      { name: "Krabi (KBV)", note: "Close to Ao Nang and Railay" },
    ],
    visa: {
      stay: "Up to 30 days", short: "Visa-free", title: "Visa-free",
      lines: ["Stay up to 30 days for a holiday. Nothing to apply for in advance.",
              "Fill in the free digital arrival card online in the 3 days before you land."],
    },
    currency: { name: "Baht (THB)", a: ["฿1", "₹2.7"], b: ["$1", "฿32.5"],
      note: "Rupees are not taken. Carry US dollars or a forex card; exchange counters at the airport are fine." },
    liked: ["Phi Phi boat day", "Bangkok street food", "Easy to get around"],
    disliked: ["Busy beaches in season", "Long ferry queues"],
    peers: ["Bali", "Vietnam"],
  },
  Vietnam: {
    rating: 4.7, reviews: "800+",
    intro: "Vietnam runs north to south, and our trips do too. Hanoi is old streets and coffee, Ha Long Bay is a night on the water among limestone islands, Hoi An is lanterns and tailors. It is great value, the scenery changes every few days, and the food is a reason to go on its own.",
    vibes: [["Ha Long Bay", `${CDN}/vietnam/kayaking_halong_bay_500.jpg`, `${CDN}/vietnam/sunrise_tai_chi_ha_long_bay_499.jpg`], ["Mountains", `${CDN}/vietnam/sapa_valley_501.jpg`], ["Islands", `${CDN}/vietnam/fingernail_island_497.jpg`, `${CDN}/vietnam/xuong_island_496.jpg`], ["Food", `${CDN}/vietnam/nem_cuon_cooking_class_ha_long_bay_498.jpg`], ["Culture", `${CDN}/vietnam/hoi_an_memories_show_502.jpg`], ["Sunsets", `${CDN}/vietnam/kissing_bridge_495.jpg`]],
    flights: [
      { city: "Delhi", code: "DEL", to: "HAN", kind: "Direct", time: "About 5 hrs" },
      { city: "Mumbai", code: "BOM", to: "SGN", kind: "Direct", time: "About 5.5 hrs" },
      { city: "Kolkata", code: "CCU", to: "HAN", kind: "Direct", time: "About 3 hrs" },
    ],
    flightNote: "Trips usually fly into Hanoi and out of Ho Chi Minh City, or the other way round.",
    airports: [
      { name: "Hanoi (HAN)", note: "In the north, for Ha Long Bay" },
      { name: "Ho Chi Minh City (SGN)", note: "In the south, for the Mekong" },
      { name: "Da Nang (DAD)", note: "In the middle, for Hoi An" },
    ],
    visa: {
      stay: "Up to 90 days", short: "e-Visa", title: "e-Visa",
      lines: ["Stay up to 90 days. Apply online before you fly.",
              "It takes 3 to 7 working days, so apply at least 2 weeks ahead."],
    },
    currency: { name: "Dong (VND)", a: ["₹1", "₫300"], b: ["$1", "₫26,300"],
      note: "Rupees are not taken. US dollars change easily in Hanoi and Ho Chi Minh City." },
    liked: ["Ha Long Bay overnight", "Hoi An old town", "Great value"],
    disliked: ["Long transfer days", "Cold in the north in winter"],
    peers: ["Thailand", "Bali"],
  },
  Maldives: {
    rating: 4.8, reviews: "600+",
    intro: "The Maldives is a holiday you take at your resort. Each one sits on its own island, with a lagoon, a reef to snorkel and a villa over the water or on the beach. You fly into Malé and finish the journey by seaplane or speedboat. Short to reach from India, and as calm as a trip gets.",
    vibes: [["Overwater villas", `${CDN}/hotels/maldives/hero-images/3_hero.webp`, `${CDN}/hotels/maldives/hero-images/12_hero.webp`, `${CDN}/hotels/maldives/hero-images/37_hero.webp`], ["Lagoons", `${CDN}/hotels/maldives/hero-images/134_hero.webp`, `${CDN}/hotels/maldives/hero-images/13_hero.webp`], ["Private islands", `${CDN}/hotels/maldives/hero-images/48_hero.webp`, `${CDN}/hotels/maldives/hero-images/126_hero.webp`, `${CDN}/hotels/maldives/hero-images/16_hero.webp`], ["Sunsets", `${CDN}/hotels/maldives/hero-images/11_hero.webp`], ["Infinity pools", `${CDN}/hotels/maldives/hero-images/15_hero.webp`]],
    flights: [
      { city: "Bengaluru", code: "BLR", to: "MLE", kind: "Direct", time: "About 1.5 hrs" },
      { city: "Mumbai", code: "BOM", to: "MLE", kind: "Direct", time: "About 3 hrs" },
      { city: "Delhi", code: "DEL", to: "MLE", kind: "Direct", time: "About 4 hrs" },
      { city: "Kochi", code: "COK", to: "MLE", kind: "Direct", time: "About 1 hr" },
    ],
    flightNote: "Then a seaplane or speedboat to your resort. We time it with your flight.",
    airports: [{ name: "Malé (MLE)", note: "The international airport, on its own island" }],
    visa: {
      stay: "Up to 30 days", short: "Free on arrival", title: "Visa on arrival, free",
      lines: ["Stay up to 30 days. Stamped at the airport when you land.",
              "Fill in the arrival form online in the 4 days before you fly."],
    },
    currency: { name: "Rufiyaa (MVR)", a: ["Rf 1", "₹5.7"], b: ["$1", "Rf 15.4"],
      note: "Resorts charge in US dollars, so carry dollars or a card. You rarely need rufiyaa." },
    liked: ["Overwater villas", "House reef snorkelling", "Very easy trip"],
    disliked: ["Pricey food and drinks", "Little to do off the resort"],
    peers: ["Mauritius", "Bali"],
  },
  "Sri Lanka": {
    rating: 4.6, reviews: "500+",
    intro: "Sri Lanka packs a lot into a small island. Tea hills around Ella and Nuwara Eliya, the rock fort at Sigiriya, safaris at Yala, and a south coast of beaches and old Galle Fort. Distances are short, flights from India are quicker than most domestic ones, and the food feels close to home.",
    vibes: [["Wildlife", `${CDN}/srilanka/elephant_transit_home_udawalawe_SLA00070.jpg`], ["Beaches", `${CDN}/srilanka/taprobane_island_viewpoint_SLA00057.jpg`, `${CDN}/srilanka/cinnamon_island_bentota_SLA00063.jpg`], ["Ancient cities", `${CDN}/srilanka/hot_air_balloon_flight_sigiriya_SLA00062.jpg`, `${CDN}/srilanka/yatala_vehera_tissamaharama_SLA00067.jpg`], ["Temples", `${CDN}/srilanka/koneswaram_temple_trincomalee_SLA00071.jpg`, `${CDN}/srilanka/bhadrakali_amman_temple_trincomalee_SLA00072.jpg`, `${CDN}/srilanka/katharagama_temple_SLA00069.jpg`], ["Surfing", `${CDN}/srilanka/surfing_lessons_south_coast_SLA00061.jpg`], ["Hill country", `${CDN}/srilanka/victoria_lake_kandy_SLA00074.jpg`]],
    flights: [
      { city: "Chennai", code: "MAA", to: "CMB", kind: "Direct", time: "About 1.5 hrs" },
      { city: "Bengaluru", code: "BLR", to: "CMB", kind: "Direct", time: "About 1.5 hrs" },
      { city: "Mumbai", code: "BOM", to: "CMB", kind: "Direct", time: "About 2.5 hrs" },
      { city: "Delhi", code: "DEL", to: "CMB", kind: "Direct", time: "About 3.5 hrs" },
    ],
    flightNote: "Flights from most Indian metros are direct to Colombo.",
    airports: [
      { name: "Colombo (CMB)", note: "Almost every flight lands here" },
      { name: "Mattala (HRI)", note: "In the south, few flights" },
    ],
    visa: {
      stay: "Up to 30 days", short: "Free online ETA", title: "Online ETA, free",
      lines: ["Stay up to 30 days. Apply online before you fly; there is no fee.",
              "Approval usually comes in 1 to 3 days."],
    },
    currency: { name: "Rupee (LKR)", a: ["₹1", "Rs 3.4"], b: ["$1", "Rs 300"],
      note: "Indian rupees are not taken in shops. Carry US dollars and change them at a bank." },
    liked: ["The train to Ella", "Yala safari", "Food close to home"],
    disliked: ["Winding hill roads", "Hot in the cities"],
    peers: ["Maldives", "Thailand"],
  },
  Mauritius: {
    rating: 4.7, reviews: "400+",
    intro: "Mauritius is beaches with more to do than lie on them. Resorts sit on calm lagoons ringed by a reef, and inland there are mountains, waterfalls and the seven coloured earths. It feels easy for Indian travellers, with familiar food and Hindi widely understood, and it suits a slow trip as well as an active one.",
    vibes: [["Dolphins", `https://images.unsplash.com/photo-1607153333879-c174d265f1d2?w=900&q=80&auto=format&fit=crop`], ["Reefs", `https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=80&auto=format&fit=crop`], ["Waterfalls", `https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900&q=80&auto=format&fit=crop`], ["Resorts", `https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=900&q=80&auto=format&fit=crop`]],
    flights: [
      { city: "Mumbai", code: "BOM", to: "MRU", kind: "Direct", time: "About 6 hrs" },
      { city: "Delhi", code: "DEL", to: "MRU", kind: "Direct", time: "About 7.5 hrs" },
      { city: "Bengaluru", code: "BLR", to: "MRU", kind: "1 layover", time: "9 to 11 hrs" },
    ],
    flightNote: "Other cities connect through Mumbai or Dubai. We help you pick the flight.",
    airports: [{ name: "Plaisance (MRU)", note: "The only international airport, in the south east" }],
    visa: {
      stay: "Up to 90 days", short: "Visa-free", title: "Visa-free",
      lines: ["Stay up to 90 days. Stamped at the airport when you land.",
              "Keep your return ticket and hotel booking handy."],
    },
    currency: { name: "Rupee (MUR)", a: ["Rs 1", "₹1.9"], b: ["$1", "Rs 46"],
      note: "Indian rupees are not taken. Carry US dollars or a card; both work well." },
    liked: ["Catamaran day", "Calm lagoons", "Familiar food"],
    disliked: ["Long drives across the island", "Windy in July and August"],
    peers: ["Maldives", "Sri Lanka"],
  },
  "New Zealand": {
    rating: 4.8, reviews: "300+",
    intro: "New Zealand is a road trip through very big scenery. The North Island has Hobbiton, Rotorua's hot springs and Auckland's harbour. The South Island has Queenstown, the fiords at Milford Sound and the glaciers on the west coast. It is far and it is worth it; give it at least ten nights.",
    vibes: [["Mountains", `${CDN}/new_zealand/lake_matheson_NZA00064.jpg`], ["Self drive", `${CDN}/new_zealand/haast_pass_NZA00065.jpg`], ["Adventure", `${CDN}/new_zealand/aratiatia_rapids_NZA00057.jpg`], ["Lakes", `${CDN}/new_zealand/moke_lake_NZA00054.jpg`, `${CDN}/new_zealand/lake_taupo_NZA00055.jpg`, `${CDN}/new_zealand/lake_hawea_NZA00066.jpg`], ["Fiordland", `${CDN}/new_zealand/te_anau_NZA00060.jpg`], ["Coast", `${CDN}/new_zealand/hole_in_the_rock_NZA00061.jpg`, `${CDN}/new_zealand/roberton_island_NZA00062.jpg`]],
    flights: [
      { city: "Delhi", code: "DEL", to: "AKL", kind: "1 layover", time: "About 16 hrs" },
      { city: "Mumbai", code: "BOM", to: "AKL", kind: "1 layover", time: "About 17 hrs" },
      { city: "Bengaluru", code: "BLR", to: "AKL", kind: "1 layover", time: "About 16 hrs" },
    ],
    flightNote: "Flights connect through Singapore, Kuala Lumpur or Sydney. We help you pick the flight.",
    airports: [
      { name: "Auckland (AKL)", note: "Most flights from India land here" },
      { name: "Christchurch (CHC)", note: "For the South Island" },
      { name: "Queenstown (ZQN)", note: "Mostly flights from Australia" },
    ],
    visa: {
      stay: "Apply about 2 weeks ahead", short: "Visitor visa", title: "Visitor visa",
      lines: ["Apply online before you fly. Most are decided in about 2 weeks.",
              "Apply 6 to 8 weeks ahead to be safe."],
    },
    currency: { name: "NZ dollar (NZD)", a: ["NZ$1", "₹52"], b: ["$1", "NZ$1.7"],
      note: "Cards work almost everywhere. Carry a forex card rather than cash." },
    liked: ["Milford Sound", "Queenstown", "Easy, safe driving"],
    disliked: ["Long drives", "Expensive meals"],
    peers: ["Mauritius", "Vietnam"],
  },
  ...JPSG_V7,
};

// The vibes: what each place is best known for, each with a photograph that
// actually shows it. Bali's come from the destination design; the rest from
// the app's own picture pools. A country with few real photos gets fewer vibes
// rather than a picture of something else.
// A vibe can hold more than one photograph of the same thing: shut its blind
// and open it again, and the next one is there.
export function tilesFor(dest) {
  return (V7[dest]?.vibes || []).map(([label, ...imgs]) => ({ label, img: imgs[0], imgs: imgs.filter((i) => !isBanned(i)) }))
    .filter((t) => t.img && !isBanned(t.img));
}

// The photographs for a destination: its hero, its activity pictures, then a
// few from travellers, never the banned ones.
export function galleryFor(dest) {
  const d = destData[dest] || {};
  const base = [d.hero, d.card, d.circle, ...(d.actImgs || []), ...(dest === "Maldives" ? maldivesImgs : [])];
  const cust = (customerPhotos[dest] || []).slice(0, 4);
  const vibes = (V7[dest]?.vibes || []).flatMap(([, ...imgs]) => imgs);
  // Mauritius's hero is a hotel room, so it opens on its first vibe instead.
  const first = dest === "Mauritius" ? [] : base.slice(0, 1);
  return [...new Set([...first, ...vibes, ...base.slice(1), ...cust].filter(Boolean))].filter((s) => !isBanned(s)).slice(0, 28);
}

// The five questions, answered for this destination.
export function faqFor(dest) {
  const v = V7[dest];
  return [
    { q: "Are flights and visa included in the price?",
      a: `Hotels, private transfers and activities are included. Flights are booked separately so you can pick the timing and airline you prefer; we help you choose. ${v.visa.title}: ${v.visa.lines[0].charAt(0).toLowerCase()}${v.visa.lines[0].slice(1)}` },
    { q: "Can I go solo, or with family and friends?",
      a: `Yes. Every ${dest} trip is planned around who is travelling, from one person to a big group.` },
    { q: "What kind of hotels can I expect?",
      a: "Four and five star stays, picked by our team. You see every hotel before you pay and can change any of them." },
    { q: "How do payments work?",
      a: "A part payment holds the trip, and the rest is due before you travel. You see the full price up front, taxes included." },
    { q: "Can I change the plan after booking?",
      a: "Yes. Tell your trip expert what you want to change and they rework the plan with you." },
  ];
}

// "48,998" -> "₹49K", "1,65,098" -> "₹1.65L"
export function priceShort(s = "") {
  const n = Number(String(s).replace(/[^0-9]/g, ""));
  if (!n) return "";
  if (n >= 100000) return `₹${(n / 100000).toFixed(2).replace(/0$/, "")}L`;
  return `₹${Math.round(n / 1000)}K`;
}

// ─── Itinerary rows, through the page ───
//
// Six rows, each placed beside the part of the page it belongs to, all in the
// trip card from the home page. Picked from what each country's trips actually
// include, so a row never promises something its cards do not have. A row with
// fewer than two trips is not shown.
//   after: facts | todo | places | school | compare  (the real-travellers row
//   sits after Getting there and comes from the booked trips)
const ROW_THEMES = {
  Bali: { act: ["ATV ride", /ATV/i], place: ["Gili Islands", /^Gili/] },
  Thailand: { act: ["Island hopping", /Island hop|Islands|Snorkel/i], place: ["Phi Phi", /^Phi Phi/] },
  Vietnam: { act: ["Snorkelling", /Snorkel/i], place: ["Hoi An", /^Hoi An/] },
  "Sri Lanka": { act: ["Safari", /safari/i], place: ["Ella", /^Ella/] },
  "New Zealand": { act: ["Fiord cruise", /Milford|Fiord/i], place: ["Queenstown", /^Queenstown/] },
  Mauritius: { act: ["Catamaran cruise", /Catamaran/i], place: ["Le Morne", /^Le Morne/] },
  Maldives: { act: ["Water villa", (it) => (it.villas || []).some((v) => /Water/.test(v.type))] },
  ...JPSG_ROWS,
};
const BOOKERS = [["Aanya", "3h ago"], ["Karan", "yesterday"], ["Meera", "2d ago"], ["Vivaan", "9h ago"], ["Tara", "4d ago"],
  ["Neil", "1w ago"], ["Naina", "yesterday"], ["Aditya", "6d ago"], ["Diya", "2w ago"], ["Kavya", "2d ago"], ["Aryan", "4d ago"], ["Sanya", "1w ago"]];
const amount = (p) => Number(String(p).replace(/[^0-9]/g, ""));
const okTrip = (it) => !/swing|handara/i.test(it.name);

function toCard(it, i, gallery) {
  const [who, when] = BOOKERS[i % BOOKERS.length];
  return {
    id: it.id, key: `r${it.id}-${i}`, target: `/real/${it.id}`, dest: it.dest, style: it.vibe,
    nights: it.nights, price: it.price, img: !it.img || isBanned(it.img) ? gallery[i % gallery.length] : it.img,
    legs: (it.route || []).map((r) => ({ city: r.city, n: r.n })), route: (it.route || []).map((r) => r.city),
    who, when, travellers: 2, adults: 2, kids: 0,
  };
}

// The trips that stay in each place, for the row under Places to visit: it
// shows the trips of whichever place is in view. A route stop counts when it
// is the place or a part of it (Gili covers Gili Trawangan and Gili Air).
export function tripsByArea(dest, gallery) {
  const all = allItineraries.filter((it) => it.dest === dest && okTrip(it));
  let n = 0;
  return Object.fromEntries(areasFor(dest).map((a) => {
    const hit = (c = "") => c === a.city || c.startsWith(`${a.city} `) || a.city.startsWith(`${c} `);
    return [a.city, all.filter((it) => (it.route || []).some((r) => hit(r.city))).map((it) => toCard(it, n++, gallery))];
  }));
}

// The trips with each thing to do, for the row under Things to do. A trip has
// it when one of its days names it by a word that means something (Surf,
// Monkey Forest, Bay cruise; not "tour" or "beach"), and, when the activity
// is in a town the trips go to, the trip goes there.
const ACT_STOP = new Set(["tour", "trip", "visit", "with", "walk", "walking", "day", "class", "lesson", "ride", "party", "hike", "climb", "morning", "the", "and", "beach", "temple", "island", "town", "old"]);
const actWords = (t) => String(t).toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/)
  .filter((w) => w && !ACT_STOP.has(w)).map((w) => w.replace(/s$/, "")).filter((w) => w.length > 2 && !ACT_STOP.has(w));
export function tripsForActs(dest, gallery, acts) {
  const all = allItineraries.filter((it) => it.dest === dest && okTrip(it));
  const towns = new Set(all.flatMap((it) => (it.route || []).map((r) => r.city)));
  let n = 0;
  return acts.map((a) => {
    const want = new Set(actWords(a.name));
    if (!want.size) return [];
    const inTown = towns.has(a.city) ? (it) => (it.route || []).some((r) => r.city === a.city) : () => true;
    return all.filter((it) => inTown(it) && tokensOf(it).some((t) => actWords(t).some((w) => want.has(w))))
      .map((it) => toCard(it, n++, gallery));
  });
}

// Trip rows. A row with a choice keeps every option, each with its own trips,
// so the activity or place at the end of its title can be changed in place.
// Options are only things at least two of this country's trips include.
const tokensOf = (it) => (it.days || []).flatMap((d) => String(d.sub || "").split(/\s*·\s*/)).map((t) => t.trim()).filter(Boolean);
export function itineraryRows(dest, gallery) {
  const all = allItineraries.filter((it) => it.dest === dest && okTrip(it));
  const real = all.filter((it) => !it.sample);
  const th = ROW_THEMES[dest] || {};
  let n = 0;
  const cards = (list) => list.map((it) => toCard(it, n++, gallery));
  const fits = (test, it) => (typeof test === "function" ? test(it) : test.test(tokensOf(it).join(" · ")));
  const rows = [];
  rows.push({ after: "facts", title: "Most loved trips", cards: cards(real.slice(0, 4)) });

  if (th.act) {
    const first = { label: th.act[0], cards: cards(all.filter((it) => fits(th.act[1], it))) };
    const count = new Map();
    all.forEach((it) => new Set(tokensOf(it)).forEach((t) => count.set(t, [...(count.get(t) || []), it])));
    const more = [...count.entries()]
      .filter(([t, list]) => list.length >= 2 && t.toLowerCase() !== th.act[0].toLowerCase())
      .sort((a, b) => b[1].length - a[1].length).slice(0, 9)
      .map(([t, list]) => ({ label: t, cards: cards(list) }));
    rows.push({ after: "todo", title: "Trips with", choices: [first, ...more].filter((c) => c.cards.length >= 2) });
  }

  {
    const count = new Map();
    all.forEach((it) => new Set((it.route || []).map((r) => r.city)).forEach((c) => count.set(c, [...(count.get(c) || []), it])));
    const first = th.place ? [{ label: th.place[0], cards: cards(all.filter((it) => (it.route || []).some((r) => th.place[1].test(r.city)))) }] : [];
    const more = [...count.entries()]
      .filter(([c, list]) => list.length >= 2 && list.length < all.length && !(th.place && th.place[1].test(c)))
      .sort((a, b) => b[1].length - a[1].length).slice(0, 9)
      .map(([c, list]) => ({ label: c, cards: cards(list) }));
    rows.push({ after: "places", title: "Trips with", choices: [...first, ...more].filter((c) => c.cards.length >= 2) });
  }

  const relaxed = real.filter((it) => it.vibe === "Relaxed");
  rows.push(relaxed.length >= 2
    ? { after: "school", title: "Relaxed trips", cards: cards(relaxed) }
    : { after: "school", title: "Explorer trips", cards: cards(real.filter((it) => it.vibe === "Explorer")) });
  const byPrice = [...real].sort((a, b) => amount(a.price) - amount(b.price));
  if (byPrice.length >= 3) {
    const cap = Math.ceil((amount(byPrice[2].price) + 1) / 10000) * 10000;
    const label = cap >= 100000 ? `₹${(cap / 100000).toFixed(1).replace(/\.0$/, "")}L` : `₹${cap / 1000}K`;
    rows.push({ after: "compare", title: `Trips under ${label}`, cards: cards(byPrice.filter((it) => amount(it.price) < cap)) });
  }
  return rows.filter((r) => (r.choices ? r.choices.length > 0 : r.cards.length >= 2));
}

// ─── Trip rows, v14 ───
// Every row is the Recently booked row: same card, who booked and when, the
// route, the price and the nights. Bali's rows use routes we actually sell
// (Seminyak > Ubud is bought most, then with Nusa Penida, then with Gili T,
// then Kuta or Nusa Dua > Ubud), priced from what that length and hotel level
// costs per person, flights not included. A trip opens the catalogue trip
// that shares most of its places. Other countries read their rows off the
// catalogue, as before.
const SOLD = {
  Bali: {
    // The eight routes sold most, most first.
    most: [[[["Seminyak", 3], ["Ubud", 3]], "48,498"], [[["Seminyak", 2], ["Nusa Penida", 1], ["Ubud", 3]], "49,998"],
      [[["Seminyak", 2], ["Nusa Penida", 1], ["Gili Trawangan", 2], ["Ubud", 2]], "58,498"], [[["Seminyak", 2], ["Gili Trawangan", 2], ["Ubud", 3]], "57,998"],
      [[["Kuta", 2], ["Ubud", 3]], "39,898"], [[["Ubud", 3], ["Seminyak", 3]], "48,498"],
      [[["Nusa Dua", 3], ["Ubud", 3]], "54,998"], [[["Ubud", 3], ["Nusa Penida", 1], ["Seminyak", 2]], "48,998"]],
    recent: [[[["Seminyak", 2], ["Ubud", 3]], "39,998"], [[["Kuta", 2], ["Ubud", 3]], "38,498"],
      [[["Seminyak", 3], ["Nusa Penida", 2], ["Ubud", 3]], "67,998"], [[["Nusa Dua", 3], ["Ubud", 3]], "54,998"],
      [[["Ubud", 2], ["Gili Trawangan", 2], ["Seminyak", 2]], "48,498"], [[["Kuta", 2], ["Nusa Penida", 1], ["Ubud", 3]], "47,998"],
      [[["Nusa Dua", 2], ["Gili Trawangan", 2], ["Ubud", 3]], "58,398"], [[["Canggu", 3], ["Ubud", 3]], "48,998"]],
    relaxed: [[[["Seminyak", 3], ["Ubud", 4]], "56,998"], [[["Nusa Dua", 3], ["Ubud", 3]], "54,998"],
      [[["Seminyak", 2], ["Gili Trawangan", 3], ["Ubud", 3]], "66,998"], [[["Seminyak", 3], ["Ubud", 3]], "48,498"],
      [[["Ubud", 4], ["Seminyak", 3]], "58,398"], [[["Ubud", 3], ["Nusa Dua", 4]], "59,998"],
      [[["Canggu", 3], ["Ubud", 4]], "57,998"], [[["Kuta", 3], ["Ubud", 4]], "55,998"]],
    offbeat: [[[["Nusa Dua", 2], ["Gili Trawangan", 2], ["Ubud", 3]], "62,998"], [[["Kuta", 2], ["Nusa Penida", 2], ["Ubud", 3]], "57,498"],
      [[["Canggu", 3], ["Ubud", 3]], "47,498"], [[["Seminyak", 2], ["Nusa Penida", 2], ["Gili Trawangan", 2], ["Ubud", 2]], "68,998"]],
    budget: [[[["Kuta", 2], ["Ubud", 2]], "29,998"], [[["Ubud", 2], ["Kuta", 2]], "30,498"],
      [[["Seminyak", 2], ["Ubud", 2]], "32,498"], [[["Ubud", 2], ["Seminyak", 2]], "32,998"],
      [[["Canggu", 2], ["Ubud", 2]], "33,498"], [[["Kuta", 2], ["Ubud", 3]], "35,498"],
      [[["Seminyak", 2], ["Ubud", 3]], "36,998"], [[["Ubud", 3], ["Kuta", 2]], "37,498"]],
  },
};

// The islands take a boat, and the boats are rougher in the wet months, so
// trips for the rains stay on the mainland and the island trips are for the
// dry ones.
const ISLANDS = /Nusa Penida|Gili|Lembongan/;

// A card's photo is of a place on its route: an island stop if it has one,
// else where it ends. Never a customer's own photo.
function photoFor(dest, gallery, cities, i) {
  const acts = activitiesFor(dest, 60).filter((a) => a.img && !isBanned(a.img));
  const own = new Set(customerPhotos[dest] || []);
  const order = [...cities.filter((c) => ISLANDS.test(c)), ...[...cities].reverse()];
  const near = order.flatMap((c) => acts.filter((a) => a.city === c || a.city.startsWith(`${c} `) || c.startsWith(`${a.city} `)).map((a) => a.img));
  // Its own places first, then the country's photos, so a row never repeats one.
  const pool = [...new Set([...near.slice(0, 2), ...gallery.filter((g) => !own.has(g))])];
  return pool[i % pool.length];
}

function soldCard(dest, gallery, [legs, price], i) {
  const all = allItineraries.filter((it) => it.dest === dest && okTrip(it) && !it.sample);
  const cities = legs.map(([c]) => c);
  const near = [...all].sort((a, b) => cities.filter((c) => b.route.some((r) => r.city === c)).length - cities.filter((c) => a.route.some((r) => r.city === c)).length)[0];
  const [who, when] = BOOKERS[i % BOOKERS.length];
  return {
    id: near?.id ?? null, key: `s${dest}${i}`, target: near ? `/real/${near.id}` : `/destination/${encodeURIComponent(dest)}`, dest,
    nights: legs.reduce((s, [, n]) => s + n, 0), price, img: photoFor(dest, gallery, cities, i),
    legs: legs.map(([city, n]) => ({ city, n })), route: cities, who, when, travellers: 2, adults: 2, kids: 0,
  };
}

// Every row holds up to eight trips.
const ROW = 8;

// Every row for one country, keyed by row. Rows with fewer than two trips are
// left empty, and an empty row is not shown.
export function tripRows(dest, gallery) {
  const sold = SOLD[dest];
  let n = 0;
  if (sold) {
    const make = (list) => list.map((t) => soldCard(dest, gallery, t, n++));
    const rows = Object.fromEntries(Object.entries(sold).map(([k, list]) => [k, make(list)]));
    rows.most = rows.most.map((t, i) => ({ ...t, rank: i + 1, since: SINCE_MAY[dest]?.[i] }));
    const pool = [...rows.most, ...rows.recent, ...rows.relaxed, ...rows.budget].filter((t, i, a) => a.findIndex((x) => x.route.join() === t.route.join()) === i);
    const wet = pool.filter((t) => !t.route.some((c) => ISLANDS.test(c)));
    const dry = pool.filter((t) => t.route.some((c) => ISLANDS.test(c)));
    return { ...rows, pool, season: { peak: dry, shoulder: dry, off: wet } };
  }
  const all = allItineraries.filter((it) => it.dest === dest && okTrip(it));
  const real = all.filter((it) => !it.sample);
  const cards = (list) => list.map((it) => toCard(it, n++, gallery));
  const byPrice = [...real].sort((a, b) => amount(a.price) - amount(b.price));
  const most = cards(real.slice(0, ROW));
  const ok = (list) => (list.length >= 2 ? list : []);
  const pool = cards(real);
  // A row is topped up to eight from the country's other trips, never repeating a route.
  const fill = (list, from = pool) => {
    const seen = new Set(list.map((t) => (t.route || t.legs.map((l) => l.city)).join()));
    return [...list, ...from.filter((t) => !seen.has(t.route.join()) && seen.add(t.route.join()))].slice(0, ROW);
  };
  // Relaxed: three nights or more a stop, on average.
  const slow = pool.filter((t) => t.nights / t.legs.length >= 3);
  return {
    most: most.map((t, i) => ({ ...t, rank: i + 1, since: NO_SALES.includes(dest) ? undefined : SAMPLE_SINCE[i] })),
    recent: fill(BOOKED_TRIPS.filter((t) => t.dest === dest)),
    relaxed: ok(fill(cards(real.filter((it) => it.vibe === "Relaxed")), slow)),
    offbeat: ok(cards(real.filter((it) => it.vibe === "Offbeat"))),
    budget: ok(cards(byPrice.slice(0, ROW))),
    // No catalogue trip says its hotel level yet, so only sold 5-star routes make a luxury row.
    luxury: [],
    pool: cards(all),
    season: { peak: most, shoulder: most, off: most },
  };
}

// ─── Most booked: how many trips each route sold since May ───
// Bali's are the 18-month sales of each route scaled to the 7 months since
// May. The other countries' are samples until their sales are in.
const SINCE_MAY = { Bali: [920, 340, 230, 200, 70, 60, 40, 30] };
// New countries: no trips sold to count, so no number.
const NO_SALES = ["Japan", "Singapore"];
const SAMPLE_SINCE = [410, 260, 180, 120, 90, 70, 50, 40];

// ─── Offbeat: towns most trips skip ───
// Stays sold in the last 18 months, out of 6,053 Bali trips: Sidemen 72,
// Selat 59, Sebatu 11, Kintamani 8, Nusa Lembongan 7, Munduk 6, Amed 2, Lovina 2. Each route is one we have sold.
const OFFBEAT = {
  Bali: {
    towns: [
      { name: "Sidemen", img: "/vibes/bali-rice-2.jpg", fresh: true },
      { name: "Munduk", img: "/vibes/bali-temples.jpg", fresh: true },
      { name: "Selat", img: "/vibes/bali-temples-3.jpg" },
      { name: "Sebatu", img: "/vibes/bali-temples-2.jpg" },
      { name: "Kintamani", img: "/vibes/bali-volcanoes.jpg" },
      { name: "Nusa Lembongan", img: `${CDN}/bali/tree_house_nusa_penida_3.jpg` },
      { name: "Amed", img: "/vibes/bali-beaches.jpg" },
      { name: "Lovina", img: "/vibes/bali-beaches-2.jpg" },
    ],
    trips: [
      { town: "Sidemen", tag: "1 in 84 Bali trips", line: "Rice valley under Mount Agung, with almost no tour buses.", legs: [["Seminyak", 3], ["Sidemen", 2], ["Ubud", 2]], price: "58,498" },
      { town: "Munduk", tag: "Only 6 trips in 18 months", line: "Lake temples, twin waterfalls and cool highland air.", legs: [["Ubud", 2], ["Munduk", 2], ["Seminyak", 2]], price: "48,498" },
      { town: "Selat", tag: "1 in 100 Bali trips", line: "A hill village with wide views of Mount Agung.", legs: [["Seminyak", 2], ["Ubud", 3], ["Selat", 2]], price: "58,498" },
      { town: "Sebatu", tag: "Only 11 trips in 18 months", line: "A spring-fed water temple in the jungle north of Ubud.", legs: [["Seminyak", 3], ["Sebatu", 3]], price: "48,498" },
      { town: "Kintamani", tag: "Only 8 trips in 18 months", line: "Sunrise over Mount Batur and its crater lake.", legs: [["Seminyak", 2], ["Ubud", 3], ["Kintamani", 1]], price: "48,498" },
      { town: "Nusa Lembongan", tag: "Only 7 trips in 18 months", line: "The small island next door, with mangroves and calm coves.", legs: [["Seminyak", 2], ["Nusa Lembongan", 2], ["Ubud", 3]], price: "58,398" },
      { town: "Amed", tag: "Only 2 trips in 18 months", line: "Black-sand bays and a shipwreck you can snorkel to.", legs: [["Ubud", 2], ["Sidemen", 2], ["Amed", 2], ["Nusa Dua", 2]], price: "67,998" },
      { town: "Lovina", tag: "Only 2 trips in 18 months", line: "The quiet north coast, with dolphins at dawn.", legs: [["Lovina", 2], ["Ubud", 3], ["Kuta", 2]], price: "58,398" },
    ],
    quote: { text: "They don't suggest over touristy places. Their offbeat Bali itinerary was a revelation!", by: "Nishant & Priya" },
  },
  // Out of 4,303 Thailand trips: Koh Samui 227 stays, Chiang Mai 113, Ko Yao Yai 24.
  Thailand: {
    towns: [
      { name: "Chiang Mai", img: `${CDN}/thailand/angel_waterfall_park_493.jpg`, fresh: true },
      { name: "Ko Yao Yai", img: `${CDN}/thailand/pileh_lagoon_439.jpg`, fresh: true },
      { name: "Koh Samui", img: `${CDN}/thailand/big_buddha_temple_koh_samui_459.jpg` },
    ],
    trips: [
      { town: "Chiang Mai", tag: "1 in 38 Thailand trips", line: "Old city temples, night markets and cooler hill air.", legs: [["Bangkok", 2], ["Chiang Mai", 3], ["Phuket", 3]], price: "77,498" },
      { town: "Ko Yao Yai", tag: "Only 24 trips in 18 months", line: "A quiet island between Phuket and Krabi, barely built on.", legs: [["Ko Yao Yai", 3], ["Phuket", 3]], price: "54,198" },
      { town: "Koh Samui", tag: "1 in 19 Thailand trips", line: "The calmer island across the gulf, with long empty beaches.", legs: [["Krabi", 3], ["Koh Samui", 3], ["Phuket", 2]], price: "77,498" },
    ],
  },
  // Out of 5,022 Vietnam trips: Ninh Binh 12 stays, Da Lat 9, Cat Ba Island 3.
  Vietnam: {
    towns: [
      { name: "Ninh Binh", img: `${CDN}/vietnam/kayaking_halong_bay_500.jpg`, fresh: true },
      { name: "Cat Ba", img: `${CDN}/vietnam/fingernail_island_497.jpg`, fresh: true },
      { name: "Da Lat", img: `${CDN}/vietnam/sapa_valley_501.jpg` },
    ],
    trips: [
      { town: "Ninh Binh", tag: "Only 12 trips in 18 months", line: "Limestone peaks and rice rivers you row through by boat.", legs: [["Hanoi", 2], ["Ninh Binh", 1], ["Da Nang", 3]], price: "59,998" },
      { town: "Cat Ba", tag: "Only 3 trips in 18 months", line: "The quieter side of the bay, with far fewer boats.", legs: [["Hanoi", 2], ["Sapa", 2], ["Cat Ba Island", 2]], price: "59,998" },
      { town: "Da Lat", tag: "Only 9 trips in 18 months", line: "A cool hill town of pine forests and flower farms.", legs: [["Hanoi", 2], ["Da Lat", 2], ["Da Nang", 2], ["Phu Quoc", 3]], price: "90,398" },
    ],
  },
  // Out of 319 New Zealand trips: Fox Glacier 5 stays, Akaroa 5, Mount Cook 4.
  "New Zealand": {
    towns: [
      { name: "Fox Glacier", img: `${CDN}/new_zealand/lake_matheson_NZA00064.jpg`, fresh: true },
      { name: "Mount Cook", img: `${CDN}/new_zealand/lake_hawea_NZA00066.jpg`, fresh: true },
      { name: "Akaroa", img: `${CDN}/new_zealand/roberton_island_NZA00062.jpg` },
    ],
    trips: [
      { town: "Fox Glacier", tag: "Only 5 trips in 18 months", line: "Rainforest walks to the ice, and a lake that mirrors the peaks.", legs: [["Christchurch", 2], ["Fox Glacier", 2], ["Queenstown", 3], ["Lake Tekapo", 2]], price: "2,17,698" },
      { town: "Mount Cook", tag: "Only 4 trips in 18 months", line: "New Zealand's highest peak, under the darkest night skies.", legs: [["Queenstown", 3], ["Wanaka", 2], ["Mount Cook", 1], ["Lake Tekapo", 1], ["Christchurch", 1]], price: "2,48,398" },
      { town: "Akaroa", tag: "Only 5 trips in 18 months", line: "A French harbour town where dolphins swim in the bay.", legs: [["Queenstown", 3], ["Fairlie", 1], ["Akaroa", 2], ["Christchurch", 1]], price: "1,86,998" },
    ],
  },
  // No sales by town yet, so the trips are the catalogue's offbeat ones.
  "Sri Lanka": {
    catalogue: true,
    towns: [
      { name: "Trincomalee", img: `${CDN}/srilanka/koneswaram_temple_trincomalee_SLA00071.jpg`, fresh: true, line: "Cliff temples and calm east-coast bays." },
      { name: "Jaffna", img: `${CDN}/srilanka/bhadrakali_amman_temple_trincomalee_SLA00072.jpg`, fresh: true, line: "The Tamil north, its temples and its food." },
      { name: "Arugam Bay", img: `${CDN}/srilanka/surfing_lessons_south_coast_SLA00061.jpg`, line: "A surf village at the end of the road." },
    ],
  },
  // Maldives, Mauritius, Japan and Singapore: no sales by town here yet, so no
  // counts on the cards, and `sample` keeps the band from calling them trips
  // we have sold.
  Maldives: {
    sample: true,
    towns: [
      { name: "Fuvahmulah", img: `${CDN}/hotels/maldives/hero-images/267_hero.webp` },
      { name: "Addu", img: `${CDN}/hotels/maldives/hero-images/343_hero.webp` },
      { name: "Dhigurah", img: `${CDN}/hotels/maldives/hero-images/47_hero.webp` },
    ],
    trips: [
      { town: "Fuvahmulah", line: "One island on its own in the deep south, known for tiger shark dives.", legs: [["Malé", 2], ["S.Ari", 3], ["Fuvahmulah", 2]], price: "95,498" },
      { town: "Addu", line: "The southern tip, with islands joined by road and old wrecks to dive.", legs: [["Malé", 2], ["Addu", 3]], price: "89,998" },
      { town: "Dhigurah", line: "A long local island where whale sharks pass all year.", legs: [["Malé", 1], ["Dhigurah", 3]], price: "82,998" },
    ],
  },
  Mauritius: {
    sample: true,
    towns: [
      { name: "Chamarel", img: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900&q=80&auto=format&fit=crop" },
      { name: "South Coast", img: "https://images.unsplash.com/photo-1607153333879-c174d265f1d2?w=900&q=80&auto=format&fit=crop" },
      { name: "Trou aux Biches", img: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=80&auto=format&fit=crop" },
    ],
    trips: [
      { town: "Chamarel", line: "A hill village with a tall waterfall and seven-coloured earth.", legs: [["Grand Baie", 2], ["Chamarel", 2], ["Le Morne", 3]], price: "94,998" },
      { town: "South Coast", line: "Cliffs, big waves and far fewer hotels.", legs: [["Trou aux Biches", 3], ["South Coast", 4]], price: "96,998" },
      { town: "Trou aux Biches", line: "Calm, shallow water a short drive from busy Grand Baie.", legs: [["Trou aux Biches", 3], ["Belle Mare", 3]], price: "88,998" },
    ],
  },
  Japan: {
    sample: true,
    towns: [
      { name: "Hiroshima", img: JPSG_PHOTOS.jp_miyajima.src },
      { name: "Fujikawaguchiko", img: JPSG_PHOTOS.jp_chureito.src },
      { name: "Hakone", img: JPSG_PHOTOS.jp_hakone.src },
    ],
    trips: [
      { town: "Hiroshima", line: "The peace park, then a ferry to the shrine gate in the sea.", legs: [["Tokyo", 3], ["Kyoto", 3], ["Hiroshima", 2]], price: "1,78,998" },
      { town: "Fujikawaguchiko", line: "A lake town with Mount Fuji outside the window.", legs: [["Tokyo", 3], ["Fujikawaguchiko", 2], ["Kyoto", 2]], price: "1,54,998" },
      { town: "Hakone", line: "Hot springs, a lake cruise and a night in a traditional inn.", legs: [["Tokyo", 2], ["Hakone", 2], ["Kyoto", 3]], price: "1,42,998" },
    ],
  },
  Singapore: {
    sample: true,
    towns: [
      { name: "Kampong Glam", img: JPSG_PHOTOS.sg_hajilane.src },
      { name: "Chinatown", img: JPSG_PHOTOS.sg_buddha.src },
      { name: "Little India", img: JPSG_PHOTOS.sg_littleindia.src },
    ],
    trips: [
      { town: "Kampong Glam", line: "Painted lanes, small shops and the gold dome of Sultan Mosque.", legs: [["Kampong Glam", 2], ["Chinatown", 1], ["Marina Bay", 2]], price: "78,498" },
      { town: "Chinatown", line: "Temples, shophouses and the best-value street food in the city.", legs: [["Chinatown", 2], ["Sentosa", 2]], price: "68,998" },
      { town: "Little India", line: "Flower garlands, dosa at midnight and the brightest streets in town.", legs: [["Little India", 2], ["Marina Bay", 2]], price: "66,998" },
    ],
  },
};

export function offbeatFor(dest, gallery) {
  const o = OFFBEAT[dest];
  if (!o) return null;
  const img = Object.fromEntries(o.towns.map((t) => [t.name, t.img]));
  if (o.catalogue) {
    // Each catalogue trip goes with the first of its stops that is one of the towns.
    const trips = tripRows(dest, gallery).offbeat.map((c) => {
      const town = c.route.map((r) => o.towns.find((t) => t.name === r)).find(Boolean);
      return town && { ...c, town: town.name, line: town.line, img: town.img, who: null };
    }).filter(Boolean);
    return trips.length >= 2 ? { ...o, towns: o.towns.filter((t) => trips.some((c) => c.town === t.name)), trips } : null;
  }
  const trips = o.trips.map((t, i) => ({ ...soldCard(dest, gallery, [t.legs, t.price], 40 + i), town: t.town, tag: t.tag, line: t.line, img: img[t.town], sample: o.sample }));
  return { ...o, trips };
}

// ─── Luxury: a 5-star hotel at every stop ───
// Eight routes a country, each stop with a 5-star hotel in that town. The
// hotels are samples until each trip carries its hotel level; prices follow
// the 5-star price band for that length where we have one.
const UNSPLASH = (id) => `https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`;
const RESORT = ["1582719478250-c89cae4dc85b", "1566073771259-6a8506099945", "1571896349842-33c89424de2d",
  "1571003123894-1f0594d2b5d9", "1590490360182-c33d57733427", "1445019980597-93fa8acb246c"].map(UNSPLASH);
const MV = (n) => `${CDN}/hotels/maldives/hero-images/${n}_hero.webp`;
const LUXURY = {
  Bali: [
    [[["Seminyak", 3], ["Ubud", 2]], "48,998", ["The Light Exclusive Villas & Spa", "Asvara Villa Ubud"]],
    [[["Nusa Dua", 3], ["Ubud", 3]], "54,998", ["The Mulia, Nusa Dua", "Bidadari Private Villas"]],
    [[["Seminyak", 3], ["Ubud", 4]], "69,498", ["W Bali, Seminyak", "Hanging Gardens of Bali"]],
    [[["Uluwatu", 3], ["Ubud", 3]], "54,998", ["Six Senses Uluwatu", "Mandapa, a Ritz-Carlton Reserve"]],
    [[["Nusa Dua", 3], ["Ubud", 4]], "69,498", ["The St. Regis Bali", "Capella Ubud"]],
    [[["Seminyak", 2], ["Nusa Penida", 1], ["Ubud", 3]], "54,998", ["Alila Seminyak", "Maua Nusa Penida", "Viceroy Bali"]],
    [[["Canggu", 3], ["Ubud", 3]], "54,998", ["COMO Uma Canggu", "COMO Shambhala Estate"]],
    [[["Jimbaran", 3], ["Ubud", 3]], "56,998", ["Four Seasons Jimbaran Bay", "Four Seasons Sayan"]],
  ],
  Thailand: [
    [[["Phuket", 3], ["Krabi", 3]], "62,698", ["Trisara, Phuket", "Rayavadee, Krabi"]],
    [[["Bangkok", 2], ["Phuket", 3]], "54,198", ["The Siam, Bangkok", "Keemala, Phuket"]],
    [[["Krabi", 3], ["Koh Samui", 3]], "62,698", ["Phulay Bay, Krabi", "Four Seasons Koh Samui"]],
    [[["Bangkok", 2], ["Chiang Mai", 3]], "54,198", ["Mandarin Oriental, Bangkok", "Four Seasons Chiang Mai"]],
    [[["Chiang Mai", 3], ["Phuket", 3]], "62,698", ["137 Pillars House", "Rosewood Phuket"]],
    [[["Bangkok", 2], ["Koh Samui", 4]], "62,698", ["Capella Bangkok", "Six Senses Samui"]],
    [[["Phuket", 4], ["Krabi", 3]], "79,698", ["Banyan Tree Phuket", "Banyan Tree Krabi"]],
    [[["Bangkok", 2], ["Krabi", 3], ["Phuket", 2]], "79,698", ["The Peninsula Bangkok", "Rayavadee, Krabi", "Trisara, Phuket"]],
  ],
  Vietnam: [
    [[["Hanoi", 2], ["Da Nang", 3]], "57,798", ["Capella Hanoi", "InterContinental Danang Sun Peninsula"]],
    [[["Da Nang", 3], ["Phu Quoc", 3]], "85,798", ["Four Seasons The Nam Hai", "JW Marriott Phu Quoc Emerald Bay"]],
    [[["Hanoi", 2], ["Phu Quoc", 4]], "85,798", ["Sofitel Legend Metropole Hanoi", "Regent Phu Quoc"]],
    [[["Hanoi", 2], ["Hoi An", 3]], "57,798", ["Capella Hanoi", "Anantara Hoi An Resort"]],
    [[["Hoi An", 3], ["Phu Quoc", 3]], "85,798", ["Four Seasons The Nam Hai", "Regent Phu Quoc"]],
    [[["Hanoi", 2], ["Sapa", 2], ["Phu Quoc", 3]], "1,08,398", ["Sofitel Legend Metropole Hanoi", "Hotel de la Coupole, Sapa", "JW Marriott Phu Quoc Emerald Bay"]],
    [[["Hanoi", 2], ["Da Nang", 2], ["Phu Quoc", 3]], "1,08,398", ["Capella Hanoi", "InterContinental Danang Sun Peninsula", "Regent Phu Quoc"]],
    [[["Hanoi", 3], ["Hoi An", 3]], "85,798", ["Sofitel Legend Metropole Hanoi", "Four Seasons The Nam Hai"]],
  ],
  Maldives: [
    [[["Baa Atoll", 4]], "1,49,998", ["Soneva Fushi"], MV(13)],
    [[["Laamu Atoll", 4]], "1,64,998", ["Six Senses Laamu"], MV(3)],
    [[["North Malé Atoll", 4]], "1,89,998", ["Gili Lankanfushi"], MV(12)],
    [[["North Malé Atoll", 4]], "1,79,998", ["One&Only Reethi Rah"], MV(37)],
    [[["South Malé Atoll", 4]], "1,69,998", ["Waldorf Astoria Ithaafushi"], MV(134)],
    [[["Ari Atoll", 4]], "1,54,998", ["Conrad Maldives Rangali Island"], MV(48)],
    [[["Baa Atoll", 4]], "1,74,998", ["Four Seasons Landaa Giraavaru"], MV(126)],
    [[["Raa Atoll", 4]], "1,84,998", ["Joali Being"], MV(224)],
  ],
  "Sri Lanka": [
    [[["Sigiriya", 2], ["Galle", 3]], "89,998", ["Water Garden Sigiriya", "Amangalla, Galle"]],
    [[["Kandy", 2], ["Weligama", 3]], "94,998", ["Santani Wellness Resort", "Cape Weligama"]],
    [[["Colombo", 1], ["Sigiriya", 2], ["Galle", 3]], "99,998", ["Shangri-La Colombo", "Water Garden Sigiriya", "Jetwing Lighthouse"]],
    [[["Kandy", 2], ["Tangalle", 3]], "94,998", ["The Kandy House", "Amanwella, Tangalle"]],
    [[["Sigiriya", 2], ["Yala", 2], ["Weligama", 3]], "1,09,998", ["Water Garden Sigiriya", "Wild Coast Tented Lodge", "Cape Weligama"]],
    [[["Colombo", 2], ["Galle", 3]], "84,998", ["Shangri-La Colombo", "Amangalla, Galle"]],
    [[["Kandy", 2], ["Galle", 4]], "99,998", ["Santani Wellness Resort", "Jetwing Lighthouse"]],
    [[["Sigiriya", 2], ["Kandy", 2], ["Tangalle", 3]], "1,09,998", ["Water Garden Sigiriya", "The Kandy House", "Amanwella, Tangalle"]],
  ],
  Mauritius: [
    [[["Belle Mare", 3], ["Le Morne", 3]], "1,29,998", ["LUX* Belle Mare", "Dinarobin Beachcomber"]],
    [[["Grand Baie", 3], ["Le Morne", 3]], "1,34,998", ["Royal Palm Beachcomber", "Paradis Beachcomber"]],
    [[["Belle Mare", 4], ["Le Morne", 3]], "1,49,998", ["Constance Prince Maurice", "The St. Regis Le Morne"]],
    [[["Belle Mare", 3], ["Grand Baie", 3]], "1,39,998", ["One&Only Le Saint Géran", "LUX* Grand Baie"]],
    [[["Flic en Flac", 3], ["Belle Mare", 3]], "1,29,998", ["Sugar Beach", "LUX* Belle Mare"]],
    [[["Le Morne", 3], ["Grand Baie", 3]], "1,34,998", ["The St. Regis Le Morne", "Royal Palm Beachcomber"]],
    [[["Belle Mare", 6]], "1,24,998", ["Constance Prince Maurice"]],
    [[["Le Morne", 6]], "1,19,998", ["Dinarobin Beachcomber"]],
  ],
  "New Zealand": [
    [[["Queenstown", 4], ["Rotorua", 2], ["Auckland", 1]], "1,98,198", ["Eichardt's Private Hotel", "Treetops Lodge", "Park Hyatt Auckland"]],
    [[["Christchurch", 2], ["Queenstown", 5]], "1,98,198", ["The George, Christchurch", "Matakauri Lodge"]],
    [[["Auckland", 2], ["Queenstown", 5]], "1,98,198", ["Park Hyatt Auckland", "Eichardt's Private Hotel"]],
    [[["Auckland", 2], ["Rotorua", 2], ["Queenstown", 4]], "2,48,198", ["SO/ Auckland", "Solitaire Lodge", "Matakauri Lodge"]],
    [[["Rotorua", 3], ["Queenstown", 4]], "1,98,198", ["Treetops Lodge", "Sofitel Queenstown"]],
    [[["Christchurch", 2], ["Queenstown", 4], ["Auckland", 1]], "1,98,198", ["The George, Christchurch", "Matakauri Lodge", "Park Hyatt Auckland"]],
    [[["Queenstown", 5], ["Auckland", 2]], "1,98,198", ["Sofitel Queenstown", "SO/ Auckland"]],
    [[["Auckland", 1], ["Rotorua", 3], ["Queenstown", 3], ["Christchurch", 1]], "2,48,198", ["Park Hyatt Auckland", "Solitaire Lodge", "Eichardt's Private Hotel", "The George, Christchurch"]],
  ],
  // City hotels, so the photo is of the place rather than a beach resort.
  Japan: [
    [[["Tokyo", 3], ["Kyoto", 3]], "2,64,998", ["The Peninsula Tokyo", "The Ritz-Carlton, Kyoto"], JPSG_PHOTOS.jp_tokyotower.src],
    [[["Tokyo", 3], ["Hakone", 1], ["Kyoto", 3]], "3,24,998", ["Palace Hotel Tokyo", "Gora Kadan, Hakone", "Park Hyatt Kyoto"], JPSG_PHOTOS.jp_hakone.src],
    [[["Tokyo", 3], ["Osaka", 3]], "2,44,998", ["Mandarin Oriental, Tokyo", "The St. Regis Osaka"], JPSG_PHOTOS.jp_dotonbori.src],
    [[["Kyoto", 4], ["Osaka", 2]], "2,54,998", ["Four Seasons Kyoto", "Conrad Osaka"], JPSG_PHOTOS.jp_kiyomizu.src],
    [[["Tokyo", 3], ["Fujikawaguchiko", 2], ["Kyoto", 3]], "3,44,998", ["Aman Tokyo", "Hoshinoya Fuji", "Aman Kyoto"], JPSG_PHOTOS.jp_chureito.src],
    [[["Tokyo", 5]], "2,14,998", ["The Peninsula Tokyo"], JPSG_PHOTOS.jp_shinjuku.src],
  ],
  Singapore: [
    [[["Marina Bay", 2], ["Sentosa", 2]], "1,24,998", ["Marina Bay Sands", "Capella Singapore"], JPSG_PHOTOS.sg_mbs.src],
    [[["Marina Bay", 3]], "1,04,998", ["The Fullerton Bay Hotel"], JPSG_PHOTOS.sg_bay.src],
    [[["Orchard", 2], ["Sentosa", 3]], "1,34,998", ["Four Seasons Hotel Singapore", "Sofitel Singapore Sentosa"], JPSG_PHOTOS.sg_orchard.src],
    [[["Marina Bay", 2], ["Orchard", 2]], "1,18,998", ["The Ritz-Carlton, Millenia", "The St. Regis Singapore"], JPSG_PHOTOS.sg_helix.src],
    [[["Kampong Glam", 2], ["Marina Bay", 2]], "1,12,998", ["Andaz Singapore", "Mandarin Oriental, Singapore"], JPSG_PHOTOS.sg_sultan.src],
    [[["Sentosa", 4]], "1,28,998", ["Capella Singapore"], JPSG_PHOTOS.sg_sentosa.src],
  ],
};

export function luxuryFor(dest, gallery) {
  return (LUXURY[dest] || []).map(([legs, price, hotels, img], i) => ({
    ...soldCard(dest, gallery, [legs, price], 50 + i), img: img || RESORT[i % RESORT.length], hotels,
  }));
}

// ─── Budget: price filters ───
// Up to four price ranges for the budget row that never overlap, so a trip
// sits under exactly one: "Under ₹40K", "₹40-50K", "₹50-60K" and so on. Steps are ₹10K,
// ₹50K once trips pass ₹1L. A range with fewer than two trips joins the next
// one ("₹30-50K"); the last range takes whatever is left. Cheapest first.
const short = (n) => (n >= 100000 ? `${(n / 100000).toFixed(1).replace(/\.0$/, "")}L` : `${n / 1000}K`);
const rangeLabel = (lo, hi) => {
  const a = short(lo);
  const b = short(hi);
  return a.slice(-1) === b.slice(-1) ? `₹${a.slice(0, -1)}-${b}` : `₹${a}-${b}`;
};
export function budgetFilters(dest, gallery) {
  const { pool, budget } = tripRows(dest, gallery);
  const seen = new Set();
  const all = [...budget, ...pool]
    .filter((t) => { const k = t.legs.map((l) => `${l.city}${l.n}`).join(); return !seen.has(k) && seen.add(k); })
    .sort((a, b) => amount(a.price) - amount(b.price));
  if (all.length < 2) return [];
  const step = amount(all[0].price) >= 100000 ? 50000 : 10000;
  const bands = [];
  let lo = Math.floor(amount(all[0].price) / step) * step;
  let left = all;
  while (left.length) {
    let hi = lo + step;
    // Widen until the range holds two trips, or everything that is left.
    while (left.filter((t) => amount(t.price) < hi).length < Math.min(2, left.length)) hi += step;
    // The fourth range takes the rest.
    if (bands.length === 3) hi = Math.ceil((amount(left.at(-1).price) + 1) / step) * step;
    const trips = left.filter((t) => amount(t.price) < hi);
    bands.push({ lo, hi, trips });
    left = left.slice(trips.length);
    lo = hi;
  }
  // A last range of one trip folds into the one before it.
  if (bands.length > 1 && bands.at(-1).trips.length < 2) {
    const last = bands.pop();
    const prev = bands.pop();
    bands.push({ lo: prev.lo, hi: last.hi, trips: [...prev.trips, ...last.trips] });
  }
  // The first range reads "Under ₹40K": its low end is only where the cheapest trip happens to fall.
  return bands.map((x, i) => ({ cap: x.hi, label: i ? rangeLabel(x.lo, x.hi) : `Under ₹${short(x.hi)}`, trips: x.trips.slice(0, ROW) }));
}

// The highest price in a row, rounded up to the next ₹10K: "under ₹40K".
export function underLabel(cards) {
  const top = Math.max(0, ...cards.map((t) => amount(t.price)));
  const cap = Math.ceil((top + 1) / 10000) * 10000;
  return cap >= 100000 ? `₹${(cap / 100000).toFixed(1).replace(/\.0$/, "")}L` : `₹${cap / 1000}K`;
}

// The places and activities rows, for countries whose rows are sold routes:
// a trip goes with a place or an activity when it stays in that town.
export function soldByTown(dest, gallery, towns) {
  if (!SOLD[dest]) return null;
  const { pool } = tripRows(dest, gallery);
  const same = (a, b) => a === b || a.startsWith(`${b} `) || b.startsWith(`${a} `);
  return towns.map((town) => pool.filter((t) => t.route.some((c) => same(c, town))));
}
