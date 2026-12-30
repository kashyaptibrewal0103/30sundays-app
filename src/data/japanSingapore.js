// ─── Japan and Singapore ───
//
// Two countries we sell through the travel team, not the trip builder: a
// customer sends a request, a consultant makes the plan, and it turns up in My
// Plans to read. Everything the app shows about them lives here, once, and the
// other data files fold it in, so adding a place means editing one entry.
//
// Japan's facts follow our Trailix page (bases, seasons, flights, visa, things
// to know). Singapore has no Trailix page read yet, so its text is a starting
// point. Prices in both are samples until the team sets them.

import { JPSG_PHOTOS } from "./jpsgPhotos";

const P = (key) => JPSG_PHOTOS[key]?.src;

// ─── Who makes the plan ───
//
// For these four the travel team makes every itinerary. Planning one goes to
// the request form, and a finished plan can be read but not changed.
export const LEAD_DESTS = ["Mauritius", "New Zealand", "Japan", "Singapore"];
export const isLeadDest = (dest) => LEAD_DESTS.includes(dest);

// ─── Places ───
//
// acts: [name, one line about it, lat, lng, photo]. Grouped three to a kind of
// day, which is how the planner and the city pages read them.
const PLACES = {
  Japan: [
    {
      city: "Tokyo", emoji: "🗼", n: 3, crowd: "High", at: [35.6812, 139.7671], photo: "jp_tokyotower",
      tag: "Neon nights, temples and food",
      blurb: "Old temples, neon streets and the best food city anywhere.",
      pros: ["Something for every taste", "Easy trains everywhere"], cons: ["Busy stations at rush hour"],
      days: [
        ["The Classic", "balanced", 5, 1, "high", [
          ["Senso-ji and Asakusa walk", "Tokyo's oldest temple, and the snack street leading up to it.", 35.7148, 139.7967, "jp_sensoji"],
          ["Shibuya Crossing and Hachiko", "The famous crossing, best seen from above and then walked.", 35.6595, 139.7005, "jp_shibuya"],
          ["Tokyo Skytree", "634 metres up, with Mount Fuji on a clear morning.", 35.7101, 139.8107, "jp_tokyotower"]]],
        ["Culture Deep Dive", "relaxed", 4, 1, "moderate", [
          ["teamLab digital art", "Rooms of light and water that you walk through.", 35.6492, 139.7899, "jp_teamlab"],
          ["Meiji Shrine and Harajuku", "A quiet forest shrine, then Tokyo's loudest street.", 35.6764, 139.6993, "jp_street"],
          ["Akihabara arcades", "Games, anime and seven floors of claw machines.", 35.6984, 139.7731, "jp_akihabara"]]],
        ["Foodie Trail", "relaxed", 4, 1, "high", [
          ["Shinjuku food alleys at night", "Tiny counters and neon signs, on foot after dark.", 35.6938, 139.7034, "jp_shinjuku"],
          ["Tsukiji Outer Market breakfast", "Go early and eat as you walk.", 35.6654, 139.7707, "jp_sushi"],
          ["Tokyo DisneySea", "The Disney park that only Japan has.", 35.6267, 139.8851, "jp_disney"]]],
      ],
    },
    {
      city: "Hakone", emoji: "♨️", n: 2, crowd: "Mixed", at: [35.2324, 139.1069], photo: "jp_hakone",
      tag: "Hot springs, lake and Fuji views",
      blurb: "Hot spring inns, a crater lake and Fuji on a clear day.",
      pros: ["Private hot spring baths", "85 minutes from Tokyo"], cons: ["Fuji hides behind cloud in summer"],
      days: [
        ["The Classic", "balanced", 5, 1.5, "moderate", [
          ["Lake Ashi cruise", "Across the crater lake, past the red gate in the water.", 35.2047, 139.0250, "jp_hakone"],
          ["Owakudani ropeway", "Over a steaming volcanic valley, with Fuji behind it.", 35.2444, 139.0197, "jp_owakudani"],
          ["Hakone Open-Air Museum", "Sculpture on a hillside, and a foot bath at the end.", 35.2447, 139.0514, "jp_hakone"]]],
        ["Chill & Scenic", "relaxed", 3, 0.5, "low", [
          ["Private onsen evening", "A hot spring bath of your own, booked by the hour.", null, null, "jp_onsen"],
          ["Hakone Shrine gate walk", "Cedar steps down to the gate that stands in the lake.", 35.2048, 139.0256, "jp_hakone"],
          ["Ryokan dinner", "A slow meal of many small dishes at your inn.", null, null, "jp_sushi"]]],
      ],
    },
    {
      city: "Kyoto", emoji: "⛩️", n: 3, crowd: "High", at: [35.0116, 135.7681], photo: "jp_fushimi",
      tag: "Shrines, bamboo and old streets",
      blurb: "Orange shrine gates, bamboo paths and quiet old streets.",
      pros: ["The Japan from the photos", "Nara is an easy day trip"], cons: ["Crowded in blossom and leaf season"],
      days: [
        ["Culture Deep Dive", "balanced", 5, 1, "high", [
          ["Fushimi Inari gates", "Thousands of orange gates up a hill. Go before eight.", 34.9671, 135.7727, "jp_fushimi"],
          ["Kiyomizu temple and Higashiyama", "A wooden temple on stilts, and the old lanes below it.", 34.9949, 135.7850, "jp_kiyomizu"],
          ["Golden Pavilion", "A gold temple over a still pond.", 35.0394, 135.7292, "jp_kinkaku"]]],
        ["Chill & Scenic", "relaxed", 4, 1, "moderate", [
          ["Arashiyama bamboo grove", "Tall bamboo on both sides, and a river to walk along after.", 35.0170, 135.6713, "jp_bamboo"],
          ["Gion evening walk", "Wooden tea houses and lanterns, at dusk.", 35.0037, 135.7751, "jp_gion"],
          ["Tea ceremony", "An hour with someone who has done it for years.", null, null, "jp_kiyomizu"]]],
        ["Off the Beaten Path", "balanced", 5, 2, "moderate", [
          ["Nara deer park day trip", "Friendly deer, and a giant bronze Buddha.", 34.6851, 135.8430, "jp_nara"],
          ["Nishiki Market tasting", "Five narrow blocks of small bites.", 35.0050, 135.7649, "jp_street"],
          ["Kimono walk", "Dress up and walk the old streets for photos.", 35.0009, 135.7800, "jp_gion"]]],
      ],
    },
    {
      city: "Osaka", emoji: "🏯", n: 2, crowd: "High", at: [34.6937, 135.5023], photo: "jp_dotonbori",
      tag: "Street food, castle and theme park",
      blurb: "Street food, neon canals and Universal Studios.",
      pros: ["Best street food in Japan", "Fly home from here"], cons: ["Universal Studios needs a full day"],
      days: [
        ["Foodie Trail", "relaxed", 4, 0.5, "high", [
          ["Dotonbori street food walk", "Takoyaki, okonomiyaki and the big neon signs.", 34.6687, 135.5013, "jp_dotonbori"],
          ["Kuromon Market", "A covered market where you eat as you go.", 34.6654, 135.5063, "jp_street"],
          ["Ramen workshop", "Make your own bowl, then eat it.", null, null, "jp_ramen"]]],
        ["Adventure Day", "active", 8, 1, "high", [
          ["Universal Studios Japan", "Super Nintendo World and Harry Potter. Give it a full day.", 34.6654, 135.4323, "jp_usj"],
          ["Osaka Castle", "White walls, gold trim and a big moat.", 34.6873, 135.5262, "jp_osakacastle"],
          ["Umeda Sky Building at sunset", "A rooftop walkway between two towers.", 34.7053, 135.4906, "jp_dotonbori"]]],
      ],
    },
    {
      city: "Fujikawaguchiko", emoji: "🗻", n: 1, crowd: "Mixed", at: [35.4973, 138.7553], photo: "jp_fuji",
      tag: "Mount Fuji, lakes and pagoda",
      blurb: "The closest you can sleep to Mount Fuji, by the lake.",
      pros: ["Fuji from your window", "Under 2 hours from Tokyo"], cons: ["Cloud can hide Fuji all day"],
      days: [
        ["The Classic", "balanced", 5, 1.5, "moderate", [
          ["Mount Fuji viewpoints", "The lake edge at sunrise, before the cloud comes in.", 35.5171, 138.7518, "jp_fuji"],
          ["Chureito Pagoda", "398 steps to the red pagoda with Fuji behind it.", 35.5012, 138.8014, "jp_chureito"],
          ["Lake Kawaguchi boat ride", "Twenty minutes on the water, Fuji on one side.", 35.4983, 138.7689, "jp_fuji"]]],
      ],
    },
    {
      city: "Hiroshima", emoji: "🕊️", n: 1, crowd: "Low", at: [34.3853, 132.4553], photo: "jp_miyajima",
      tag: "Peace park and island shrine",
      blurb: "A moving peace park, and the island with the floating gate.",
      pros: ["Miyajima island is beautiful", "Fewer crowds"], cons: ["85 minutes past Osaka by bullet train"],
      days: [
        ["Culture Deep Dive", "balanced", 5, 1.5, "moderate", [
          ["Miyajima island and floating gate", "A ferry to the gate that stands in the sea at high tide.", 34.2960, 132.3198, "jp_miyajima"],
          ["Peace Memorial Park", "Quiet, and worth the time it asks for.", 34.3955, 132.4536, "jp_dome"],
          ["Hiroshima okonomiyaki lunch", "The layered pancake this city is known for.", 34.3914, 132.4617, "jp_street"]]],
      ],
    },
  ],
  Singapore: [
    {
      city: "Marina Bay", emoji: "🌃", n: 2, crowd: "High", at: [1.2834, 103.8607], photo: "sg_mbs",
      tag: "Skyline, gardens and light shows",
      blurb: "The skyline, the Supertrees and a free light show each night.",
      pros: ["Walk to the big sights", "Best evening views"], cons: ["The priciest hotels in the city"],
      days: [
        ["The Classic", "balanced", 5, 0.5, "high", [
          ["Gardens by the Bay", "Giant steel trees, and a light show after dark.", 1.2816, 103.8636, "sg_gardens"],
          ["Marina Bay Sands SkyPark", "The view from the top of the three towers.", 1.2834, 103.8607, "sg_mbs"],
          ["Merlion Park", "The lion fountain, with the whole bay behind it.", 1.2868, 103.8545, "sg_skyline"]]],
        ["Chill & Scenic", "relaxed", 3, 0.5, "moderate", [
          ["Cloud Forest dome", "An indoor waterfall and a cool mist walk.", 1.2839, 103.8660, "sg_dome"],
          ["Singapore River cruise", "Forty minutes past the old and new city.", 1.2906, 103.8465, "sg_clarke"],
          ["Singapore Flyer", "A slow half hour on the big wheel, best at sunset.", 1.2893, 103.8631, "sg_flyer"]]],
      ],
    },
    {
      city: "Sentosa", emoji: "🏖️", n: 2, crowd: "Mixed", at: [1.2494, 103.8303], photo: "sg_sentosa",
      tag: "Beaches and theme parks",
      blurb: "The beach and theme park island, 15 minutes from the city.",
      pros: ["Beach and city in one trip", "Universal Studios next door"], cons: ["Weekends get busy"],
      days: [
        ["Adventure Day", "active", 7, 0.5, "high", [
          ["Universal Studios Singapore", "Small enough to do properly in one day.", 1.2540, 103.8238, "sg_uss"],
          ["Sentosa cable car", "Over the harbour from Mount Faber.", 1.2554, 103.8170, "sg_cable"],
          ["Skyline Luge", "A downhill cart ride, and a chairlift back up.", 1.2546, 103.8178, "sg_sentosa"]]],
        ["Chill & Scenic", "relaxed", 3, 0.5, "moderate", [
          ["Siloso Beach afternoon", "Soft sand, cafes and bikes to rent.", 1.2560, 103.8106, "sg_sentosa"],
          ["Palawan Beach rope bridge", "Walk across to a tiny island.", 1.2487, 103.8230, "sg_palawan"],
          ["Wings of Time night show", "Light, water and fire on the beach.", 1.2517, 103.8175, "sg_palawan"]]],
      ],
    },
    {
      city: "Orchard", emoji: "🛍️", n: 2, crowd: "High", at: [1.3048, 103.8318], photo: "sg_orchard",
      tag: "Shopping, gardens and zoo",
      blurb: "The shopping street, with the gardens and zoo in easy reach.",
      pros: ["Great hotels for the price", "Metro to everything"], cons: ["Little to see on the street itself"],
      days: [
        ["The Classic", "balanced", 6, 1, "moderate", [
          ["Singapore Zoo and Night Safari", "Open enclosures by day, a tram ride after dark.", 1.4043, 103.7930, "sg_zoo"],
          ["River Wonders pandas", "Giant pandas and a slow boat ride.", 1.4030, 103.7900, "sg_river"],
          ["Jewel Changi waterfall", "The indoor waterfall at the airport. Go before your flight.", 1.3602, 103.9896, "sg_jewel"]]],
        ["Chill & Scenic", "relaxed", 3, 0.5, "low", [
          ["Singapore Botanic Gardens", "An old green park, and an orchid garden inside it.", 1.3138, 103.8159, "sg_botanic"],
          ["Orchard Road shopping", "Two kilometres of malls, all air conditioned.", 1.3048, 103.8318, "sg_orchard"],
          ["Peranakan houses of Joo Chiat", "Pastel shophouses, and a good breakfast nearby.", 1.3137, 103.9017, "sg_peranakan"]]],
      ],
    },
    {
      city: "Chinatown", emoji: "🏮", n: 1, crowd: "Mixed", at: [1.2836, 103.8443], photo: "sg_chinatown",
      tag: "Temples, hawker food and lanes",
      blurb: "Temples, lantern streets and the best cheap food.",
      pros: ["Hawker food on your doorstep", "Walk to the bay"], cons: ["Smaller rooms"],
      days: [
        ["Culture Deep Dive", "relaxed", 4, 0.5, "moderate", [
          ["Buddha Tooth Relic Temple", "Five red and gold floors, with a roof garden.", 1.2815, 103.8443, "sg_buddha"],
          ["Chinatown heritage walk", "Lantern streets, tea shops and old shophouses.", 1.2836, 103.8443, "sg_chinatown"],
          ["Hawker centre dinner", "Pick a stall, share a table, eat well for little.", 1.2807, 103.8504, "sg_hawker"]]],
      ],
    },
    {
      city: "Kampong Glam", emoji: "🕌", n: 1, crowd: "Mixed", at: [1.3021, 103.8593], photo: "sg_hajilane",
      tag: "Street art, mosque and cafes",
      blurb: "Street art, small shops, and Little India around the corner.",
      pros: ["Indian food in walking distance", "Good cafes and bars"], cons: ["Lively at night"],
      days: [
        ["Off the Beaten Path", "relaxed", 4, 0.5, "moderate", [
          ["Haji Lane street art", "One narrow lane of murals, cafes and small shops.", 1.3009, 103.8589, "sg_hajilane"],
          ["Sultan Mosque visit", "The gold dome at the heart of the quarter.", 1.3023, 103.8590, "sg_sultan"],
          ["Little India food walk", "Dosa, sweets and flower garlands, on foot.", 1.3066, 103.8518, "sg_littleindia"]]],
      ],
    },
  ],
};

const all = Object.entries(PLACES).flatMap(([dest, list]) => list.map((p) => ({ dest, ...p })));
const actRows = all.flatMap((p) => p.days.flatMap((d) => d[5].map((a) => ({ city: p.city, dest: p.dest, a }))));

// The planner's areas, city coordinates, and the kinds of day in each place.
export const JPSG_AREAS = Object.fromEntries(Object.entries(PLACES).map(([dest, list]) => [dest,
  list.map(({ city, emoji, n, crowd, tag, blurb }) => ({ city, emoji, n, crowd, tag, blurb }))]));
export const JPSG_COORDS = Object.fromEntries(all.map((p) => [p.city, { lat: p.at[0], lng: p.at[1] }]));
export const JPSG_VIBES = Object.fromEntries(all.map((p) => [p.city, p.days.map(([vibe, pace, activityHours, travelHours, crowdLevel, acts]) => (
  { vibe, activities: acts.map((a) => a[0]), pace, activityHours, travelHours, crowdLevel }))]));
export const JPSG_LINES = Object.fromEntries(actRows.map(({ a }) => [a[0], a[1]]));
export const JPSG_SIGHTS = Object.fromEntries(actRows.filter(({ a }) => a[2] != null).map(({ a }) => [a[0], { lat: a[2], lng: a[3] }]));
// Every activity here has its own photo, so no screen has to borrow one.
const ACT_PHOTO = Object.fromEntries(actRows.map(({ a }) => [a[0], P(a[4])]));
export const actPhoto = (name) => ACT_PHOTO[name] || null;
// And each place its own photo, so Tokyo never shows Kyoto.
const CITY_PHOTO = Object.fromEntries(all.map((p) => [p.city, P(p.photo)]));
export const cityPhoto = (city) => CITY_PHOTO[city] || null;

export const JPSG_META = {
  Japan: {
    tagline: "Old temples and neon lights in a clean, safe country.",
    whoFor: "Couples who want culture, food and scenery, with trains that run on time.",
    minNights: 6, defaultNights: 8,
    peak: ["Mar", "Apr", "Sep", "Oct", "Nov"], shoulder: ["Dec", "Jan", "Feb", "May"],
  },
  Singapore: {
    tagline: "Gardens, skyline and food, all in one easy city.",
    whoFor: "Couples who want a short, easy city break.",
    minNights: 3, defaultNights: 4,
    peak: ["Feb", "Mar", "Jun", "Jul", "Aug"], shoulder: ["Jan", "Apr", "May", "Sep", "Oct"],
  },
};
export const JPSG_CAPTIONS = {
  Japan: "Old temples, neon streets and Mount Fuji. Culture, food and scenery in a clean, safe country.",
  Singapore: "Skyline, gardens and beaches. A short, easy break for couples who like cities and food.",
};
export const JPSG_WEATHER = {
  // Japan is Tokyo and Kyoto together; the highs and lows are Trailix's.
  Japan: { high: [10, 11, 14, 19, 24, 26, 30, 31, 27, 22, 17, 12], low: [2, 3, 5, 10, 15, 19, 23, 24, 21, 16, 10, 5], rain: [48, 45, 85, 90, 95, 170, 155, 145, 110, 85, 45, 42] },
  Singapore: { high: [30, 31, 32, 32, 32, 31, 31, 31, 31, 31, 31, 30], low: [24, 24, 25, 25, 26, 26, 25, 25, 25, 25, 24, 24], rain: [220, 105, 150, 160, 165, 130, 145, 145, 155, 165, 250, 320] },
};

export const JPSG_DEST = {
  Japan: {
    name: "Japan", flag: "🇯🇵", startPrice: "1,24,998",
    circle: P("jp_fushimi"), card: P("jp_chureito"), hero: P("jp_fuji"),
    visa: "Visa required (apply through VFS before you fly)",
    flights: "Direct flights from Delhi, Mumbai and Bengaluru (Air India, ANA, JAL)",
    bestMonths: "Go March to April for cherry blossom, or October and November for autumn leaves. Skip June to August, wet and then very hot.",
    idealNights: "7 to 10 nights for Tokyo, Hakone, Kyoto and Osaka",
    activities: ["Fushimi Inari gates", "Mount Fuji viewpoints", "Shibuya Crossing and Hachiko", "Universal Studios Japan", "Private onsen evening", "teamLab digital art"],
  },
  Singapore: {
    name: "Singapore", flag: "🇸🇬", startPrice: "62,998",
    circle: P("sg_gardens"), card: P("sg_mbs"), hero: P("sg_bay"),
    visa: "E-Visa required (apply through an authorised agent)",
    flights: "Direct flights from Delhi, Mumbai, Bengaluru, Chennai and Kolkata",
    bestMonths: "Go February to August for drier days. November to January is the wettest stretch.",
    idealNights: "4 to 5 nights for the city and Sentosa",
    activities: ["Gardens by the Bay", "Universal Studios Singapore", "Marina Bay Sands SkyPark", "Singapore Zoo and Night Safari", "Sentosa cable car", "Hawker centre dinner"],
  },
};
Object.entries(JPSG_DEST).forEach(([dest, d]) => {
  d.actImgs = d.activities.map(actPhoto).filter(Boolean);
  d.stayAreas = PLACES[dest].map((p) => ({ name: p.city, img: P(p.photo), pros: p.pros, cons: p.cons }));
});

// ─── Hotels ───
//
// One real hotel per place, so a plan names somewhere you could look up. The
// photo is a stand-in until we have the hotel's own.
const HOTELS = {
  Tokyo: ["THE KNOT Tokyo Shinjuku", 4, 8.6], Hakone: ["Hakone Kowakien Tenyu", 5, 9.0], Kyoto: ["Hotel Granvia Kyoto", 4, 8.8],
  Osaka: ["Cross Hotel Osaka", 4, 8.7], Fujikawaguchiko: ["Fuji Lake Hotel", 4, 8.4], Hiroshima: ["Sheraton Grand Hiroshima", 5, 8.9],
  "Marina Bay": ["PARKROYAL COLLECTION Marina Bay", 5, 8.8], Sentosa: ["Village Hotel Sentosa", 4, 8.4], Orchard: ["Hilton Singapore Orchard", 5, 8.7],
  Chinatown: ["PARKROYAL COLLECTION Pickering", 5, 9.0], "Kampong Glam": ["Village Hotel Bugis", 4, 8.2],
};
export const jpsgHotel = (city) => (HOTELS[city] ? { name: HOTELS[city][0], stars: HOTELS[city][1], rating: HOTELS[city][2] } : null);
// Named by city, so a Kyoto stay never offers a Tokyo hotel. First is the one
// the itineraries use.
export const JPSG_CITY_HOTELS = {
  Tokyo: ["THE KNOT Tokyo Shinjuku", "Park Hotel Tokyo", "Hotel Gracery Shinjuku", "Shibuya Stream Hotel", "Asakusa View Hotel", "Keio Plaza Hotel Tokyo"],
  Hakone: ["Hakone Kowakien Tenyu", "The Prince Hakone Lake Ashinoko", "Hyatt Regency Hakone", "Hotel Indigo Hakone Gora", "Yumoto Fujiya Hotel"],
  Kyoto: ["Hotel Granvia Kyoto", "The Thousand Kyoto", "Kyoto Century Hotel", "Hotel Kanra Kyoto", "Cross Hotel Kyoto", "Rihga Royal Hotel Kyoto"],
  Osaka: ["Cross Hotel Osaka", "Swissotel Nankai Osaka", "Hotel Nikko Osaka", "Hotel Granvia Osaka", "Conrad Osaka", "Hotel Monterey Grasmere Osaka"],
  Fujikawaguchiko: ["Fuji Lake Hotel", "Fujikawaguchiko Resort Hotel", "Kozantei Ubuya", "Hotel Regina Kawaguchiko", "Shuhokaku Kogetsu"],
  Hiroshima: ["Sheraton Grand Hiroshima", "Hotel Granvia Hiroshima", "Rihga Royal Hotel Hiroshima", "Hilton Hiroshima", "ANA Crowne Plaza Hiroshima"],
  "Marina Bay": ["PARKROYAL COLLECTION Marina Bay", "Pan Pacific Singapore", "Mandarin Oriental Singapore", "Conrad Centennial Singapore", "Marina Bay Sands", "The Fullerton Bay Hotel"],
  Sentosa: ["Village Hotel Sentosa", "Shangri-La Rasa Sentosa", "The Outpost Hotel Sentosa", "Amara Sanctuary Sentosa", "Sofitel Singapore Sentosa", "Oasia Resort Sentosa"],
  Orchard: ["Hilton Singapore Orchard", "Pullman Singapore Orchard", "YOTEL Singapore Orchard Road", "Grand Hyatt Singapore", "Concorde Hotel Singapore", "Four Seasons Hotel Singapore"],
  Chinatown: ["PARKROYAL COLLECTION Pickering", "Amara Singapore", "Dorsett Singapore", "Furama City Centre", "The Clan Hotel", "Hotel Mono"],
  "Kampong Glam": ["Village Hotel Bugis", "Andaz Singapore", "The Sultan", "InterContinental Singapore", "PARKROYAL on Beach Road", "Hotel NuVe"],
};
export const JPSG_HOODS = {
  Japan: { Tokyo: ["Shinjuku", "Asakusa", "Shibuya", "Ginza"], Kyoto: ["Kyoto Station", "Gion", "Kawaramachi"], Osaka: ["Namba", "Umeda", "Shinsaibashi"], Hakone: ["Gora", "Hakone-Yumoto", "Lake Ashi"], Fujikawaguchiko: ["Lakefront", "Kawaguchiko Station"], Hiroshima: ["Hiroshima Station", "Peace Park"] },
  Singapore: { "Marina Bay": ["Marina Square", "Bayfront", "Esplanade"], Sentosa: ["Imbiah", "Siloso", "Harbourfront"], Orchard: ["Orchard Road", "Somerset", "Tanglin"], Chinatown: ["Chinatown", "Tanjong Pagar", "Clarke Quay"], "Kampong Glam": ["Bugis", "Arab Street", "Little India"] },
};

// ─── Getting between places ───
//
// Japan moves by train. [minutes, what the train is], either way round.
const TRAINS = {
  "Tokyo|Hakone": [85, "Romancecar express train"],
  "Tokyo|Fujikawaguchiko": [115, "Fuji Excursion train"],
  "Tokyo|Kyoto": [135, "Bullet train"],
  "Tokyo|Osaka": [150, "Bullet train"],
  "Hakone|Kyoto": [150, "Local train to Odawara, then bullet train"],
  "Hakone|Osaka": [170, "Local train to Odawara, then bullet train"],
  "Kyoto|Osaka": [30, "Express train"],
  "Kyoto|Hiroshima": [105, "Bullet train"],
  "Osaka|Hiroshima": [85, "Bullet train"],
  "Tokyo|Hiroshima": [240, "Bullet train"],
};
export const trainBetween = (a, b) => TRAINS[`${a}|${b}`] || TRAINS[`${b}|${a}`] || null;
const spell = (m) => {
  const h = Math.floor(m / 60), r = m % 60;
  return [h ? `${h} hr${h > 1 ? "s" : ""}` : "", r ? `${r} min` : ""].filter(Boolean).join(" ");
};
const AIRPORT = {
  Tokyo: "Tokyo Haneda Airport", Hakone: "Tokyo Haneda Airport", Fujikawaguchiko: "Tokyo Haneda Airport",
  Kyoto: "Osaka Kansai Airport", Osaka: "Osaka Kansai Airport", Hiroshima: "Osaka Kansai Airport",
};
const airportOf = (city) => AIRPORT[city] || "Singapore Changi Airport";
const hotelOf = (city) => HOTELS[city][0];
const CAR_INC = ["Meet and greet at the pickup point", "Air-conditioned private car", "All tolls, parking and taxes"];
const TRAIN_INC = ["Reserved seats, side by side", "Tickets in the app before you travel", "Station and platform notes for the day"];

function airportRun(city, leaving) {
  const a = airportOf(city), h = hotelOf(city);
  const duration = { Kyoto: "1 hr 40 min", Osaka: "1 hr", Tokyo: "45 min" }[city] || "30 min";
  return { from: leaving ? h : a, to: leaving ? a : h, vehicle: "car", sharing: "Private", duration, included: CAR_INC,
    name: leaving ? "Drop at the airport" : "Airport pickup", img: P(city in AIRPORT ? "jp_tokyotower" : "sg_jewel"),
    desc: leaving ? "Private car, in time for your flight home." : `Private car straight to your ${city} hotel.` };
}
function hop(a, b) {
  const t = trainBetween(a, b);
  if (t) {
    return { from: a, to: b, vehicle: "train", sharing: "Reserved seats", duration: spell(t[0]), included: TRAIN_INC,
      name: `Train to ${b}`, img: P("jp_shinkansen"), desc: `${t[1]}, about ${spell(t[0])}.` };
  }
  return { from: hotelOf(a), to: hotelOf(b), vehicle: "car", sharing: "Private", duration: "20 min", included: CAR_INC,
    name: `Transfer to ${b}`, img: P("sg_helix"), desc: "Private car between your hotels, about 20 minutes." };
}

// ─── Itineraries ───
//
// plan: one line per night, naming what that day holds. Arrival, hotel moves
// and the flight home are worked out from the route.
function trip({ id, dest, vibe, name, price, route, plan, img, pace, crowds = "Mixed", veg = false, vegFood }) {
  const nights = route.reduce((s, r) => s + r[1], 0);
  const cityOf = route.flatMap(([c, n]) => Array(n).fill(c));
  const card = (t) => ({ name: t, img: actPhoto(t) });
  const dayMeta = {};
  plan.forEach((acts, i) => {
    const m = { activities: acts.map(card) };
    if (i === 0) m.transfers = [airportRun(cityOf[0], false)];
    else if (cityOf[i] !== cityOf[i - 1]) m.transfers = [hop(cityOf[i - 1], cityOf[i])];
    if (i === nights - 1) { m.departure = true; m.transfers = [...(m.transfers || []), airportRun(cityOf[i], true)]; }
    if (!acts.length && i < nights - 1) {
      m.leisure = true;
      m.ideas = JPSG_VIBES[cityOf[i]].slice(0, 3).map((v) => ({ title: v.activities[1] || v.activities[0], caption: `In and around ${cityOf[i]}`, photo: actPhoto(v.activities[1] || v.activities[0]) }));
    }
    dayMeta[i + 1] = m;
  });
  let at = 0;
  const days = route.map(([city, n]) => {
    const names = [...new Set(plan.slice(at, at + n).flat())].slice(0, 3);
    at += n;
    return { city, n, sub: (names.length ? names : JPSG_VIBES[city][0].activities).join(" · ") };
  });
  return { id, dest, vibe, name, nights, price, route: route.map(([city, n]) => ({ city, n })), days, dayMeta, veg, img: P(img),
    pace, crowds, vegFood: vegFood || (dest === "Japan" ? "Low" : "High") };
}

export const JPSG_ITINERARIES = [
  trip({ id: 600, dest: "Japan", vibe: "Explorer", name: "Tokyo, Fuji & Kyoto", price: "1,64,998", img: "jp_fuji", pace: "Balanced",
    route: [["Tokyo", 3], ["Hakone", 1], ["Kyoto", 3], ["Osaka", 1]],
    plan: [[], ["Senso-ji and Asakusa walk", "Shibuya Crossing and Hachiko"], ["teamLab digital art", "Shinjuku food alleys at night"],
      ["Lake Ashi cruise", "Owakudani ropeway"], ["Gion evening walk"], ["Fushimi Inari gates", "Arashiyama bamboo grove"], ["Nara deer park day trip"],
      ["Dotonbori street food walk"]] }),
  trip({ id: 601, dest: "Japan", vibe: "Relaxed", name: "Hot Springs & Old Streets", price: "1,42,998", img: "jp_hakone", pace: "Unhurried",
    route: [["Tokyo", 2], ["Hakone", 2], ["Kyoto", 3]],
    plan: [[], ["Meiji Shrine and Harajuku", "Shibuya Crossing and Hachiko"], ["Private onsen evening"], ["Lake Ashi cruise", "Hakone Open-Air Museum"],
      ["Gion evening walk"], ["Kiyomizu temple and Higashiyama", "Tea ceremony"], []] }),
  trip({ id: 602, dest: "Japan", vibe: "Explorer", name: "City Lights & Theme Parks", price: "1,24,998", img: "jp_shibuya", pace: "Active", crowds: "High",
    route: [["Tokyo", 3], ["Osaka", 3]],
    plan: [[], ["Tokyo DisneySea"], ["Akihabara arcades", "Shibuya Crossing and Hachiko"], ["Dotonbori street food walk"], ["Universal Studios Japan"], ["Osaka Castle"]] }),
  trip({ id: 603, dest: "Japan", vibe: "Offbeat", name: "Temples to Miyajima", price: "1,98,498", img: "jp_miyajima", pace: "Balanced",
    route: [["Tokyo", 3], ["Fujikawaguchiko", 1], ["Kyoto", 3], ["Hiroshima", 1], ["Osaka", 2]],
    plan: [[], ["Senso-ji and Asakusa walk", "Tokyo Skytree"], ["teamLab digital art"], ["Chureito Pagoda", "Mount Fuji viewpoints"],
      [], ["Fushimi Inari gates", "Golden Pavilion"], ["Arashiyama bamboo grove", "Nishiki Market tasting"], ["Miyajima island and floating gate"],
      ["Dotonbori street food walk"], ["Osaka Castle"]] }),
  trip({ id: 700, dest: "Singapore", vibe: "Explorer", name: "City & Sentosa", price: "72,998", img: "sg_mbs", pace: "Balanced", veg: true,
    route: [["Marina Bay", 2], ["Sentosa", 2]],
    plan: [[], ["Gardens by the Bay", "Marina Bay Sands SkyPark"], ["Sentosa cable car", "Siloso Beach afternoon"], ["Universal Studios Singapore"]] }),
  trip({ id: 701, dest: "Singapore", vibe: "Relaxed", name: "Skyline Long Weekend", price: "62,998", img: "sg_gardens", pace: "Unhurried", veg: true,
    route: [["Marina Bay", 3]],
    plan: [["Merlion Park"], ["Gardens by the Bay", "Cloud Forest dome"], ["Singapore River cruise"]] }),
  trip({ id: 702, dest: "Singapore", vibe: "Explorer", name: "Zoo, Food & Beaches", price: "94,998", img: "sg_zoo", pace: "Balanced", veg: true,
    route: [["Orchard", 3], ["Sentosa", 3]],
    plan: [[], ["Singapore Zoo and Night Safari"], ["Singapore Botanic Gardens", "Orchard Road shopping"], ["Siloso Beach afternoon"], ["Universal Studios Singapore"], ["Wings of Time night show"]] }),
  trip({ id: 703, dest: "Singapore", vibe: "Offbeat", name: "Old Quarters & Street Food", price: "78,498", img: "sg_hajilane", pace: "Unhurried", veg: true,
    route: [["Kampong Glam", 2], ["Chinatown", 1], ["Marina Bay", 2]],
    plan: [["Haji Lane street art"], ["Little India food walk", "Sultan Mosque visit"], ["Buddha Tooth Relic Temple", "Hawker centre dinner"], ["Gardens by the Bay", "Merlion Park"], ["Singapore Flyer"]] }),
];

// ─── The destination page ───
const vibe = (label, ...keys) => [label, ...keys.map(P)];
export const JPSG_V7 = {
  Japan: {
    intro: "Japan puts old and new side by side. Tokyo is neon streets, food counters and digital art. Two hours away by bullet train, Kyoto is shrine gates, bamboo and wooden tea houses. Between them sit Mount Fuji and the hot spring towns. It is clean, safe and easy to get around by train.",
    vibes: [vibe("Fuji views", "jp_fuji", "jp_chureito"), vibe("Ancient shrines", "jp_fushimi", "jp_kinkaku", "jp_sensoji"), vibe("Seasonal colours", "jp_sakura", "jp_autumn"),
      vibe("Neon nights", "jp_shibuya", "jp_shinjuku", "jp_dotonbori"), vibe("Street food", "jp_street", "jp_ramen", "jp_sushi"), vibe("Theme parks", "jp_usj", "jp_disney"),
      vibe("Pop culture", "jp_akihabara", "jp_teamlab"), vibe("Hot springs", "jp_onsen", "jp_owakudani")],
    flights: [
      { city: "Delhi", code: "DEL", to: "HND", kind: "Direct", time: "About 8 hrs" },
      { city: "Mumbai", code: "BOM", to: "HND", kind: "Direct", time: "About 8.5 hrs" },
      { city: "Bengaluru", code: "BLR", to: "NRT", kind: "Direct", time: "About 8.5 hrs" },
    ],
    flightNote: "Land in Tokyo and fly home from Osaka, so you never double back.",
    airports: [
      { name: "Tokyo Haneda (HND)", note: "Closest to the city" },
      { name: "Tokyo Narita (NRT)", note: "About an hour from the city by train" },
      { name: "Osaka Kansai (KIX)", note: "For Osaka and Kyoto" },
    ],
    visa: {
      stay: "Apply 4 to 6 weeks ahead", short: "Visa via VFS", title: "Tourist visa",
      lines: ["Apply through a VFS centre before you fly. There is no visa on arrival.",
              "It takes 5 to 7 working days, and up to 15 in busy months. Apply 4 to 6 weeks ahead."],
    },
    currency: { name: "Yen (JPY)", a: ["₹1", "¥1.7"], b: ["$1", "¥155"],
      note: "Cities take cards. Small eateries, temples and rural places want cash, so carry some yen." },
    peers: ["Vietnam", "Singapore"],
  },
  Singapore: {
    intro: "Singapore is an easy first trip abroad. The flight is short, everyone speaks English and the metro goes everywhere. Spend two days on the skyline, the gardens and the food, then two on Sentosa for the beach and Universal Studios. Indian and vegetarian food is easy to find.",
    vibes: [vibe("Skyline", "sg_mbs", "sg_skyline", "sg_helix"), vibe("Gardens", "sg_gardens", "sg_botanic"), vibe("Theme parks", "sg_uss"),
      vibe("Beaches", "sg_sentosa", "sg_palawan"), vibe("Hawker food", "sg_hawker", "sg_food"), vibe("Old quarters", "sg_chinatown", "sg_hajilane", "sg_littleindia"), vibe("Wildlife", "sg_zoo", "sg_river")],
    flights: [
      { city: "Chennai", code: "MAA", to: "SIN", kind: "Direct", time: "About 4.5 hrs" },
      { city: "Bengaluru", code: "BLR", to: "SIN", kind: "Direct", time: "About 5 hrs" },
      { city: "Mumbai", code: "BOM", to: "SIN", kind: "Direct", time: "About 5.5 hrs" },
      { city: "Delhi", code: "DEL", to: "SIN", kind: "Direct", time: "About 6 hrs" },
      { city: "Kolkata", code: "CCU", to: "SIN", kind: "Direct", time: "About 4.5 hrs" },
    ],
    flightNote: "Several direct flights a day. We help you pick the flight.",
    airports: [{ name: "Changi (SIN)", note: "About 30 minutes from the city" }],
    visa: {
      stay: "Apply about 2 weeks ahead", short: "e-Visa", title: "e-Visa",
      lines: ["Apply before you fly, through an authorised agent. There is no visa on arrival.",
              "It takes 3 to 5 working days. Fill the free SG Arrival Card in the 3 days before you land."],
    },
    currency: { name: "Singapore dollar (SGD)", a: ["S$1", "₹69"], b: ["$1", "S$1.29"],
      note: "Cards and tap to pay work almost everywhere. Keep a little cash for hawker stalls." },
    peers: ["Thailand", "Japan"],
  },
};
export const JPSG_ROWS = {
  Japan: { act: ["Hot springs", /onsen/i], place: ["Kyoto", /^Kyoto/] },
  Singapore: { act: ["Theme parks", /Universal/i], place: ["Sentosa", /^Sentosa/] },
};
export const JPSG_INSIGHTS = {
  Japan: { title: "Old and new, side by side", blurb: "Shrines, neon and mountain views, joined up by fast trains.", photogenic: "High",
    highlights: ["Kyoto's shrine gates early in the morning.", "A hot spring evening with Mount Fuji close by."],
    headsUp: ["You will walk a lot, so pack good shoes.", "Vegetarian meals need checking. Fish stock is in most dishes."] },
  Singapore: { title: "A short, easy city break", blurb: "Skyline, gardens, beach and food, with almost no travel in between.", photogenic: "High",
    highlights: ["The Supertrees lit up after dark.", "Beach and theme park a short ride from the city."],
    headsUp: ["It is hot and humid, so keep afternoons indoors.", "Short showers are common."] },
};

// ─── City pages ───
const toTokyo = { mode: "flight", title: "Delhi to Tokyo (HND)", detail: "Direct with Air India, ANA or JAL.", time: "About 8h" };
const toOsaka = { mode: "flight", title: "Delhi to Osaka (KIX)", detail: "One stop today. A direct Air India flight starts in February 2027.", time: "About 11h with the change" };
const toSing = { mode: "flight", title: "Delhi to Singapore (SIN)", detail: "Several direct flights a day.", time: "About 6h" };
const mrt = { label: "Metro", note: "Clean, cheap and air conditioned. Tap in with your bank card." };
const guide = (area, lead, sub, about, why, whyNot, reach, transport, headline, note, rooms) => ({ area, lead, sub, about, why, whyNot, reach, transport, stay: { headline, note, rooms } });
export const JPSG_GUIDE = {
  "Japan::Tokyo": guide("Kanto", "A dozen cities in one, joined up by trains.", "Temples in the morning, neon at night, and food at every hour.",
    "Tokyo is less one city than a dozen, each around its own station. Asakusa is old temples and snack stalls, Shibuya is the crossing and the shops, Shinjuku is neon and tiny bars. Three full days covers the ones you came for, and the trains make it easy. Pick a hotel near a big station and everything is half an hour away.",
    ["The widest choice of food in Japan.", "Direct flights from India land here.", "Every day can be completely different."],
    ["Stations are huge and busy at rush hour.", "Hotel rooms are small for the price."],
    [toTokyo, { mode: "train", title: "Haneda to the city", detail: "Train or monorail, both simple.", time: "About 30m" }],
    [{ label: "Metro and trains", note: "A Suica card covers trains, buses and shops." }, { label: "Walking", note: "Each area is best on foot once you are there." }, { label: "Taxi", note: "Clean and honest, but expensive." }],
    "Near a station, high up", "Shinjuku and Asakusa both work well for a first trip. Ask for a high floor.", ["High-floor city room", "Skytree-view room"]),
  "Japan::Hakone": guide("Near Mount Fuji", "Hot springs, a crater lake and Fuji on a good day.", "The night in a traditional inn that couples talk about after.",
    "Hakone is where Tokyo goes to rest. You ride a small train, a cable car, a ropeway and a boat in one loop, over a steaming valley and across a lake. Then you go back to your inn, soak in a hot spring and eat a long dinner. Mount Fuji shows itself on clear mornings, most often from October to February.",
    ["Private hot spring baths for two.", "The whole loop is one easy day.", "Close to Tokyo."],
    ["Fuji is never guaranteed.", "Shared hot springs may refuse visible tattoos."],
    [toTokyo, { mode: "train", title: "Tokyo to Hakone", detail: "The Romancecar from Shinjuku.", time: "About 1h 25m" }],
    [{ label: "Hakone loop", note: "One pass covers the train, ropeway and boat." }, { label: "Bus", note: "Fills the gaps between stops." }],
    "An inn with a private bath", "Spend the money here rather than in the cities. One night with your own hot spring bath is worth it.", ["Room with private onsen", "Tatami garden room"]),
  "Japan::Kyoto": guide("Kansai", "The old capital, with its temples still standing.", "Shrine gates, bamboo, gardens and wooden streets.",
    "Kyoto was the capital for a thousand years and kept its temples. The famous ones are spread around the edges of the city, so plan one side each day and start early. By nine the gates at Fushimi Inari are crowded; at seven you have them to yourselves. Nara and its deer are 45 minutes away.",
    ["Fushimi Inari at sunrise.", "Gion's lanes in the evening.", "Nara is an easy day out."],
    ["Very crowded in blossom and leaf season.", "Buses are slow, so mix in trains and taxis."],
    [toOsaka, { mode: "train", title: "Kansai airport to Kyoto", detail: "The Haruka express, no changes.", time: "About 1h 20m" }],
    [{ label: "Train", note: "Best for Fushimi Inari and Arashiyama." }, { label: "Bus", note: "Goes everywhere, slowly." }, { label: "Taxi", note: "Good value for two on short hops." }],
    "By the station, or in Gion", "The station is easiest for day trips. Gion is prettier in the evening.", ["Garden-view room", "Machiya townhouse"]),
  "Japan::Osaka": guide("Kansai", "Japan's kitchen, and its loudest night out.", "Street food, a castle and Universal Studios.",
    "Osaka is louder and friendlier than Tokyo, and it lives to eat. Dotonbori is the canal with the neon signs, and dinner there is a walk from stall to stall. Universal Studios takes a full day. Kyoto is half an hour away, so some couples stay here and visit both.",
    ["The best street food in the country.", "Super Nintendo World.", "Easy flights home."],
    ["Fewer temples and gardens.", "Dotonbori is packed at weekends."],
    [toOsaka, { mode: "train", title: "Kansai airport to Osaka", detail: "Straight into Namba.", time: "About 45m" }],
    [{ label: "Metro", note: "Simple, and one line runs through everything." }, { label: "Walking", note: "Namba to Shinsaibashi is a covered street." }],
    "In Namba, near the food", "Stay close to Dotonbori and walk home after dinner.", ["Canal-view room", "City twin room"]),
  "Japan::Fujikawaguchiko": guide("Near Mount Fuji", "The town at the foot of Mount Fuji.", "Lakes, a red pagoda and the mountain filling the window.",
    "This is as close as you can comfortably sleep to Mount Fuji. The mountain is clearest at sunrise, which is why one night beats a day trip. The red Chureito pagoda is a short ride away, and in spring there is blossom around it. If the cloud comes in, there is little else to do.",
    ["Fuji from your room.", "The red pagoda photo.", "Quiet after the day trips leave."],
    ["A cloudy day hides the mountain.", "Restaurants close early."],
    [toTokyo, { mode: "train", title: "Tokyo to Fujikawaguchiko", detail: "The Fuji Excursion, direct from Shinjuku.", time: "About 1h 55m" }],
    [{ label: "Sightseeing bus", note: "Loops the lake every 15 minutes or so." }, { label: "Bicycle", note: "Flat along the water." }],
    "A lakeside room facing Fuji", "Pay for the Fuji side. It is the reason to be here.", ["Fuji-view room", "Lakeside room"]),
  "Japan::Hiroshima": guide("Western Japan", "A gentle city with a hard history.", "The peace park, and an island shrine with a gate in the sea.",
    "Most people come for the Peace Memorial Park, and it stays with you. The other half of the visit is lighter: a short ferry to Miyajima, where a red gate stands in the sea and deer wander the lanes. Check the tide, because the gate only floats at high water.",
    ["Miyajima at high tide.", "Fewer crowds than Kyoto."],
    ["A longer train ride west.", "The museum is hard going for some."],
    [toOsaka, { mode: "train", title: "Osaka to Hiroshima", detail: "Direct bullet train.", time: "About 1h 25m" }],
    [{ label: "Tram", note: "Runs from the station to the peace park." }, { label: "Ferry", note: "Ten minutes to Miyajima." }],
    "By the station, or on the island", "The station is practical. A night on Miyajima is quieter and lovelier.", ["City room", "Island inn room"]),
  "Singapore::Marina Bay": guide("City centre", "The skyline you came for.", "Gardens, towers and a free light show each night.",
    "Marina Bay is the picture of Singapore everyone knows. The gardens, the three towers and the Merlion are all within a walk of each other, and the best of it happens after dark. Go into the glass domes in the afternoon heat, then stay for the Supertree lights.",
    ["Walk to the main sights.", "The best evening views."], ["The most expensive rooms in the city.", "Hot to walk at midday."],
    [toSing, { mode: "car", title: "Airport to Marina Bay", detail: "Straight along the coast road.", time: "About 25m" }],
    [mrt, { label: "Walking", note: "The bay loop is flat and lit at night." }],
    "A room facing the bay", "The view is what you pay for here, so ask for the bay side.", ["Bay-view room", "Club room"]),
  "Singapore::Sentosa": guide("Island", "The holiday island at the edge of the city.", "Beaches, Universal Studios and slow evenings.",
    "Sentosa is a small island joined to the city by a bridge, a train and a cable car. One side is beaches, the other is Universal Studios. Two nights gives you a theme park day and a beach day without rushing.",
    ["Beach and city in one trip.", "Universal Studios is on the island."], ["Busy at weekends.", "The sea is calm rather than clear."],
    [toSing, { mode: "car", title: "Airport to Sentosa", detail: "Through the city and over the bridge.", time: "About 35m" }],
    [{ label: "Island bus and tram", note: "Free, and stops at every beach." }, { label: "Cable car", note: "The pretty way in from Mount Faber." }],
    "A resort with a pool", "This is the place in Singapore for a pool and a late breakfast.", ["Pool-view room", "Family suite"]),
  "Singapore::Orchard": guide("City centre", "The shopping street, and a good base.", "Big hotels, the Botanic Gardens and the metro.",
    "Orchard Road is two kilometres of malls. It is also where many of the best value big hotels are, with the metro underneath and the Botanic Gardens at one end. Use it as a base for the zoo and the Night Safari.",
    ["More hotel for your money.", "Botanic Gardens close by."], ["No sights on the street itself."],
    [toSing, { mode: "car", title: "Airport to Orchard", detail: "Quick outside rush hour.", time: "About 30m" }],
    [mrt, { label: "Taxi", note: "Easy for the zoo, which is 30 minutes away." }],
    "A big hotel above the metro", "Rooms are larger here than by the bay.", ["Deluxe city room", "Pool-access room"]),
  "Singapore::Chinatown": guide("City centre", "Temples, lanterns and very good food.", "Old shophouses next to the business district.",
    "Chinatown is the old city: painted shophouses, a grand Buddhist temple and a Hindu temple on the same street. The hawker centres here are some of the best, and a full meal costs less than a coffee at your hotel.",
    ["Hawker food downstairs.", "Walk to the river and the bay."], ["Some rooms have no window, so check."],
    [toSing, { mode: "car", title: "Airport to Chinatown", detail: "Along the coast road.", time: "About 25m" }],
    [mrt, { label: "Walking", note: "Small enough to cover on foot." }],
    "A shophouse or a garden hotel", "Choose between a small hotel in an old building and a green tower.", ["Garden-view room", "Shophouse room"]),
  "Singapore::Kampong Glam": guide("City centre", "Street art, a gold dome and good coffee.", "Little India is a ten minute walk.",
    "Kampong Glam is the old Malay quarter, around the gold dome of the Sultan Mosque. Haji Lane is the narrow street with the murals. Little India is close enough to walk to for breakfast, which makes this an easy area for vegetarians.",
    ["Indian food in walking distance.", "Small shops and cafes."], ["Noisy at night near the bars."],
    [toSing, { mode: "car", title: "Airport to Kampong Glam", detail: "One of the shortest rides in.", time: "About 20m" }],
    [mrt, { label: "Walking", note: "The lanes are the point." }],
    "A small hotel near Bugis", "You get the lanes on your doorstep and the metro across the road.", ["City room", "Loft room"]),
};

const F = (name, area, km, tags, note) => ({ name, area, km, tags, note });
export const JPSG_FOOD = {
  "Japan::Tokyo": [F("Nataraj Ginza", "Ginza", 2, ["Indian food", "Veg only"], "Vegetarian Indian, and a relief by day three."), F("T's TanTan", "Tokyo Station", 0.2, ["Veg only"], "Vegan ramen, inside the station."), F("Omoide Yokocho", "Shinjuku", 6, ["Street food"], "Tiny grill counters. Go for the evening, not the menu.")],
  "Japan::Kyoto": [F("Shigetsu", "Arashiyama", 9, ["Veg only", "Local food"], "Temple food in the garden at Tenryu-ji."), F("Nishiki Market", "Nakagyo", 1, ["Street food"], "Small bites. Ask about fish stock.")],
  "Japan::Osaka": [F("Dotonbori stalls", "Namba", 2.8, ["Street food"], "Takoyaki has octopus in it. Ask for cheese."), F("Paprika Shokudo", "Shinsaibashi", 2, ["Veg only", "Cafe"], "Vegan plates, near the shopping street.")],
  "Singapore::Marina Bay": [F("Satay by the Bay", "Gardens by the Bay", 1, ["Street food"], "Open air, and an easy dinner before the lights."), F("Lau Pa Sat", "Raffles Place", 1.2, ["Local food"], "An old iron market hall, open late.")],
  "Singapore::Chinatown": [F("Maxwell Food Centre", "Maxwell Road", 0.4, ["Local food"], "The famous chicken rice queue is here."), F("Annalakshmi", "Chinatown Point", 0.4, ["Indian food", "Veg only"], "Vegetarian thali, run by volunteers.")],
  "Singapore::Kampong Glam": [F("Komala Vilas", "Little India", 0.9, ["Indian food", "Veg only"], "Dosa and filter coffee since 1947."), F("Zam Zam", "North Bridge Road", 0.2, ["Local food"], "Big stuffed murtabak, opposite the mosque.")],
  "Singapore::Orchard": [F("Newton Food Centre", "Newton", 1.2, ["Street food", "Seafood"], "Open air hawker stalls, best after dark.")],
  "Singapore::Sentosa": [F("Coastes", "Siloso Beach", 1, ["Beachfront", "Cafe"], "Feet in the sand, simple food.")],
};
const H = (name, area, km, tag, note) => ({ name, area, km, tag, note });
export const JPSG_SHOPS = {
  "Japan::Tokyo": [H("Nakamise Street", "Asakusa", 5, "Market", "Snacks and small gifts on the way to the temple."), H("Don Quijote", "Shinjuku", 6, "Mall", "Everything, all night. Bring your passport for tax free."), H("Takeshita Street", "Harajuku", 7, "Boutiques", "Loud, young and fun for an hour.")],
  "Japan::Kyoto": [H("Nishiki Market", "Nakagyo", 1, "Market", "Food, knives and pickles under one roof."), H("Ninenzaka", "Higashiyama", 2.5, "Crafts", "Pottery and fans in old wooden shops.")],
  "Japan::Osaka": [H("Shinsaibashi-suji", "Shinsaibashi", 2, "Mall", "A covered street, handy in the rain."), H("Den Den Town", "Nipponbashi", 3.5, "Boutiques", "Games and anime, cheaper than Tokyo.")],
  "Singapore::Marina Bay": [H("The Shoppes", "Marina Bay Sands", 0.2, "Mall", "Big brands, and a canal running through it.")],
  "Singapore::Orchard": [H("ION Orchard", "Orchard Road", 0.1, "Mall", "The big one, right above the metro."), H("Mustafa Centre", "Little India", 3, "Mall", "Open late, sells everything, good prices.")],
  "Singapore::Chinatown": [H("Pagoda Street", "Chinatown", 0.1, "Market", "Souvenirs. Prices drop as you walk further in.")],
  "Singapore::Kampong Glam": [H("Haji Lane", "Arab Street", 0.2, "Boutiques", "Small local labels in painted shophouses.")],
};
