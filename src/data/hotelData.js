import { getMauritiusHotel } from "./mauritiusData";
import { hotelStays, chosenStay } from "./rooms";
import { JPSG_CITY_HOTELS, JPSG_HOODS, jpsgHotel } from "./japanSingapore";

// ─── Hotel Data Layer ───
// Deterministic hotel generation for the 30 Sundays app

const CDN = "https://cdn.30sundays.club/app_content";

// ─── Deterministic pseudo-random (same pattern as flightData.js) ───
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashStr(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// ─── Hotel name pools by destination ───
const hotelNames = {
  Bali: [
    "Anana Ecological Resort", "Alila Ubud", "The Mulia Bali", "Viceroy Bali",
    "Padma Resort Ubud", "Hanging Gardens of Bali", "Capella Ubud", "W Bali Seminyak",
    "Four Seasons Sayan", "Ayana Resort", "The Ritz-Carlton Bali", "Bulgari Resort Bali",
    "COMO Uma Canggu", "Potato Head Suites", "Hotel Indigo Bali",
  ],
  Vietnam: [
    "Sofitel Legend Metropole", "Hotel de l'Opera Hanoi", "JW Marriott Hanoi",
    "Melia Hanoi", "Lotte Hotel Hanoi", "InterContinental Hanoi",
    "Peridot Grand Luxury", "Pan Pacific Hanoi", "Silk Path Grand",
    "La Siesta Premium Hang Be", "Apricot Hotel", "Oriental Jade Hotel",
  ],
  Thailand: [
    "Mandarin Oriental Bangkok", "The Siam Hotel", "Rosewood Bangkok",
    "Banyan Tree Bangkok", "Amanpuri Phuket", "Six Senses Yao Noi",
    "Rayavadee Krabi", "Four Seasons Chiang Mai", "137 Pillars House",
    "Anantara Riverside", "Como Metropolitan Bangkok", "The Peninsula Bangkok",
  ],
  Maldives: [
    "Soneva Fushi", "One&Only Reethi Rah", "St. Regis Maldives",
    "Waldorf Astoria Maldives", "Anantara Kihavah", "Six Senses Laamu",
    "COMO Cocoa Island", "Baros Maldives", "Conrad Maldives Rangali",
    "Niyama Private Islands", "Velaa Private Island", "Joali Maldives",
  ],
  "Sri Lanka": [
    "Amanwella Tangalle", "Ceylon Tea Trails", "Heritance Kandalama",
    "Jetwing Lighthouse", "Cape Weligama", "Wild Coast Tented Lodge",
    "Uga Bay Pasikudah", "Galle Face Hotel", "Cinnamon Grand Colombo",
    "Shangri-La Hambantota", "Anantara Peace Haven", "Thotalagala Plantation",
  ],
  "New Zealand": [
    "The Lodge at Kauri Cliffs", "Huka Lodge Taupo", "Eichardt's Private Hotel",
    "The Rees Queenstown", "Matakauri Lodge", "Blanket Bay Glenorchy",
    "Sofitel Auckland Viaduct", "Hotel DeBrett Auckland", "QT Queenstown",
    "The George Christchurch", "Millbrook Resort", "Aro Ha Wellness Retreat",
  ],
};

// ─── Neighbourhood pools by destination ───
const neighbourhoods = {
  Bali: {
    Ubud: ["Ubud Centre", "Tegallalang", "Monkey Forest Road", "Campuhan Ridge"],
    Seminyak: ["Petitenget", "Oberoi Street", "Eat Street", "Double Six Beach"],
    Canggu: ["Batu Bolong", "Echo Beach", "Berawa", "Pererenan"],
    Sanur: ["Sanur Beach", "Mertasari", "Sindhu Beach"],
    "Nusa Dua": ["ITDC Complex", "Tanjung Benoa", "Sawangan"],
    "Nusa Penida": ["Crystal Bay", "Toyapakeh", "Banjar Nyuh"],
    "Gili Trawangan": ["Sunset Point", "Main Strip", "North Beach"],
    Kintamani: ["Lake Batur", "Penelokan", "Batur Village"],
    Amed: ["Lipah Beach", "Jemeluk Bay", "Japanese Wreck"],
    Uluwatu: ["Bingin Beach", "Padang Padang", "Dreamland"],
    Sidemen: ["Sidemen Valley", "Iseh Village"],
    Munduk: ["Munduk Village", "Lake Tamblingan"],
    Lovina: ["Lovina Beach", "Kalibukbuk"],
    Pemuteran: ["Pemuteran Bay", "Menjangan Island"],
  },
  Vietnam: {
    Hanoi: ["Old Quarter", "Hoan Kiem", "West Lake", "French Quarter"],
    "Ha Long": ["Bai Chay", "Ha Long Bay", "Tuan Chau Island"],
    HCMC: ["District 1", "District 3", "Phu My Hung", "Thu Duc"],
    "Ho Chi Minh City": ["District 1", "District 3", "Phu My Hung"],
    "Da Nang": ["My Khe Beach", "Han River", "Son Tra Peninsula"],
    "Hoi An": ["Old Town", "An Bang Beach", "Cua Dai"],
    "Phu Quoc": ["Long Beach", "Ong Lang", "Duong Dong"],
    "Ninh Binh": ["Tam Coc", "Trang An", "Bich Dong"],
    "Phong Nha": ["Phong Nha Town", "Son Trach"],
  },
  Thailand: {
    Bangkok: ["Sukhumvit", "Silom", "Riverside", "Siam"],
    Phuket: ["Patong Beach", "Kata Beach", "Kamala", "Bang Tao"],
    "Chiang Mai": ["Old City", "Nimmanhaemin", "Riverside", "Night Bazaar"],
    "Chiang Rai": ["Clock Tower", "White Temple Area"],
    Krabi: ["Ao Nang Beach", "Railay", "Klong Muang"],
    "Phi Phi": ["Tonsai Village", "Long Beach", "Loh Dalum"],
    "Koh Samui": ["Chaweng Beach", "Lamai", "Bophut", "Maenam"],
    Pai: ["Pai Walking Street", "Pai Canyon"],
  },
  Maldives: {
    Malé: ["North Malé Atoll", "South Malé Atoll", "Baa Atoll", "Ari Atoll"],
    "Baa Atoll": ["Baa Atoll"],
    "S.Ari": ["South Ari Atoll"],
    Addu: ["Addu Atoll"],
    Fuvahmulah: ["Fuvahmulah Island"],
  },
  "Sri Lanka": {
    Colombo: ["Fort", "Pettah", "Galle Face", "Cinnamon Gardens"],
    Kandy: ["Kandy Lake", "Peradeniya", "Hantana"],
    Ella: ["Ella Town", "Ravana Falls", "Little Adam's Peak"],
    Mirissa: ["Mirissa Beach", "Coconut Tree Hill", "Secret Beach"],
    Sigiriya: ["Sigiriya Village", "Dambulla"],
    Galle: ["Galle Fort", "Unawatuna", "Jungle Beach"],
    Trincomalee: ["Nilaveli Beach", "Uppuveli", "Fort Frederick"],
    Yala: ["Tissamaharama", "Kataragama"],
  },
  "New Zealand": {
    Auckland: ["Viaduct Harbour", "Ponsonby", "CBD", "Britomart"],
    Queenstown: ["CBD", "Frankton", "Arthurs Point", "Fernhill"],
    Rotorua: ["Lakefront", "Ohinemutu", "Whakarewarewa"],
    Waiheke: ["Oneroa", "Onetangi", "Surfdale"],
    Christchurch: ["CBD", "Hagley Park", "Sumner", "Merivale"],
    Milford: ["Milford Sound", "Te Anau"],
    Wanaka: ["Wanaka Lakefront", "Albert Town"],
  },
  ...JPSG_HOODS,
};

// ─── Meal plan options ───
const mealPlans = [
  "Only Room", "Breakfast included", "Breakfast + Dinner", "All Inclusive",
];

// ─── Room type templates ───
const roomTemplates = [
  { name: "Sheraton Club Double Room", maxAdults: 3, maxGuests: 3, bedType: "1 Double bed", size: 30, amenities: ["Jacuzzi"] },
  { name: "Executive Suite", maxAdults: 3, maxGuests: 4, bedType: "1 Large double bed", size: 60, amenities: ["Balcony", "Lounge Access"] },
  { name: "Deluxe Double Room", maxAdults: 3, maxGuests: 4, bedType: "1 Large double bed", size: 45, amenities: ["City View"] },
  { name: "Superior Twin Room", maxAdults: 2, maxGuests: 3, bedType: "2 Single beds", size: 35, amenities: [] },
  { name: "Premium Suite", maxAdults: 3, maxGuests: 4, bedType: "1 King bed", size: 75, amenities: ["Jacuzzi", "Sea View", "Balcony"] },
  { name: "Classic Room", maxAdults: 2, maxGuests: 3, bedType: "1 Double bed", size: 25, amenities: [] },
  { name: "Grand Deluxe Room", maxAdults: 3, maxGuests: 4, bedType: "1 King bed", size: 50, amenities: ["Balcony", "Minibar"] },
  { name: "Private Pool Villa", maxAdults: 3, maxGuests: 4, bedType: "1 King bed", size: 120, amenities: ["Private Pool", "Garden", "Butler Service"] },
  { name: "Honeymoon Suite", maxAdults: 2, maxGuests: 2, bedType: "1 King bed", size: 80, amenities: ["Jacuzzi", "Sea View", "Champagne"] },
  { name: "Garden View Room", maxAdults: 2, maxGuests: 3, bedType: "1 Double bed", size: 32, amenities: ["Garden View"] },
];

// ─── Rooms for a whole group ───
//
// Some hotels have one or two rooms big enough for four adults or more, and in
// some towns none do. Both are sample data here, set so each case can be seen:
// the towns below have no such hotel at all. The real answer comes from the
// supplier for the dates. Kept apart from `rooms`, so a couple is never shown
// a two bedroom villa.
const NO_GROUP_ROOMS = new Set(["Seminyak", "Krabi", "Ha Long", "Chiang Mai"]);
const GROUP_ROOMS = [
  { name: "Family Room", bedType: "2 Queen beds", size: 58, amenities: ["Balcony", "Garden View"], maxAdults: 4, maxGuests: 5, times: 1.75 },
  { name: "Two Bedroom Villa", bedType: "1 King bed, 2 Single beds", size: 140, amenities: ["Private Pool", "Garden"], maxAdults: 4, maxGuests: 6, times: 2.3 },
];

function groupRoomsFor(city, i, rooms) {
  if (NO_GROUP_ROOMS.has(city) || i % 2 === 1) return [];
  const t = GROUP_ROOMS[(i / 2) % GROUP_ROOMS.length];
  const pricePerNight = Math.round((rooms[0].pricePerNight * t.times) / 100) * 100;
  return [{
    id: `${city}-${i}-room-g`, name: t.name, bedType: t.bedType, size: t.size, amenities: t.amenities,
    maxAdults: t.maxAdults, maxGuests: t.maxGuests, left: 2,
    images: [pick(HOTEL_PHOTOS.Room, i * 2 + 5), pick(HOTEL_PHOTOS.Room, i * 2 + 6), pick(HOTEL_PHOTOS.Bathroom, i + 2), pick(HOTEL_PHOTOS.Pool, i)],
    pricePerNight, taxPerNight: Math.round(pricePerNight * 0.03), mealPlan: rooms[0].mealPlan,
  }];
}

// ─── Amenity pool ───
const allAmenities = [
  "Breakfast", "Spa", "Swimming pool", "Indoor Games", "Gym",
  "Airport Transfer", "Free WiFi", "Beachfront", "Restaurant",
  "Bar", "Room Service", "Concierge", "Laundry", "Parking",
];


// ─── Hotel photographs ───
//
// A hotel card used to borrow the destination's scenery: rice terraces and
// temples, which say nothing about the stay. What a traveller wants to see
// before they swap a hotel is the room they would sleep in and the places they
// would spend the day, so the photos are now grouped by what they show and
// dealt out in that order: room first, then the pool and the grounds, a
// bathroom, somewhere to eat.
const U = (id) => `https://images.unsplash.com/photo-${id}?w=800&q=75&auto=format&fit=crop`;

const HOTEL_PHOTOS = {
  Room: [
    "1582719478250-c89cae4dc85b", "1590490360182-c33d57733427", "1631049307264-da0ec9d70304",
    "1611892440504-42a792e24d32", "1618773928121-c32242e63f39", "1595576508898-0ad5c879a061",
    "1602002418082-a4443e081dd1", "1578683010236-d716f9a3f461",
  ].map(U),
  Bathroom: [
    "1584622650111-993a426fbf0a", "1552321554-5fefe8c9ef14",
    "1620626011761-996317b8d101", "1584622781564-1d987f7333c1",
  ].map(U),
  Pool: [
    "1571896349842-33c89424de2d", "1520250497591-112f2f40a3f4", "1540541338287-41700207dee6",
    "1582719508461-905c673771fd", "1542314831-068cd1dbfeeb", "1551882547-ff40c63fe5fa",
  ].map(U),
  Exterior: [
    "1566073771259-6a8506099945", "1564501049412-61c2a3083791", "1596436889106-be35e843f974",
    "1445019980597-93fa8acb246c", "1571003123894-1f0594d2b5d9", "1584132967334-10e028bd69f7",
  ].map(U),
  Restaurant: ["1414235077428-338989a2e8c0", "1551632436-cbf8dd35adfa"].map(U),
};

// What each of a hotel's eight photos shows, in the order they are swiped.
const PHOTO_ORDER = ["Room", "Pool", "Room", "Exterior", "Bathroom", "Restaurant", "Room", "Pool"];

const pick = (arr, i) => arr[Math.abs(i) % arr.length];

// ─── Format price with Indian commas ───
export function formatHotelPrice(num) {
  const str = num.toString();
  const lastThree = str.substring(str.length - 3);
  const otherNumbers = str.substring(0, str.length - 3);
  if (otherNumbers !== "") {
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  }
  return lastThree;
}

// ─── Generate hotels for a city ───
export function generateHotelsForCity(city, destination, checkIn, checkOut, nights) {
  const seed = hashStr(`${city}-${destination}-${checkIn}`);
  const rand = seededRandom(seed);

  const names = JPSG_CITY_HOTELS[city] || hotelNames[destination] || hotelNames.Bali;
  const cityNeighbourhoods = neighbourhoods[destination]?.[city] || ["City Centre", "Old Town", "Beach Area"];

  const count = Math.min(names.length, 6 + Math.floor(rand() * 5)); // 6-10 hotels, never the same one twice
  const hotels = [];

  for (let i = 0; i < count; i++) {
    const hotelSeed = seededRandom(seed + i * 1000);

    // Pick hotel name (avoid duplicates)
    const name = pick(names, i);

    // Stars: mostly 4-5, some 3
    const starRoll = hotelSeed();
    const stars = starRoll > 0.7 ? 5 : starRoll > 0.2 ? 4 : 3;

    // Booking score: correlated with stars
    const baseScore = stars === 5 ? 8.8 : stars === 4 ? 8.0 : 7.2;
    const bookingScore = Math.round((baseScore + hotelSeed() * 1.2) * 10) / 10;

    // Review count
    const reviewCount = 100 + Math.floor(hotelSeed() * 1400);

    // Neighbourhood
    const neighbourhood = pick(cityNeighbourhoods, i);

    // Address
    const streetNum = 10 + Math.floor(hotelSeed() * 190);
    const address = `${streetNum} ${neighbourhood} Road, ${city}`;

    // Distance from city center (0.5 - 8 km)
    const distanceFromCenter = Math.round((0.5 + hotelSeed() * 7.5) * 10) / 10;

    // Hotel images: the room first, then the places a stay is actually spent
    const hotelImages = PHOTO_ORDER.map((category, j) => ({
      url: pick(HOTEL_PHOTOS[category], i * 3 + j),
      category,
    }));

    // Amenities (5-8 amenities per hotel)
    const amenityCount = 5 + Math.floor(hotelSeed() * 4);
    const hotelAmenities = [];
    // Each one drawn once, then sorted. A random comparison is asked a different
    // number of times by different browsers, which moved every draw after it, so
    // the same hotel came back with other rooms on the next load.
    const shuffled = allAmenities.map((a) => [hotelSeed(), a]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    for (let j = 0; j < amenityCount && j < shuffled.length; j++) {
      hotelAmenities.push(shuffled[j]);
    }
    // Always include Breakfast and Free WiFi for 4+ star
    if (stars >= 4 && !hotelAmenities.includes("Breakfast")) hotelAmenities.unshift("Breakfast");
    if (!hotelAmenities.includes("Free WiFi")) hotelAmenities.push("Free WiFi");

    // Check-in/out times
    const checkInTime = hotelSeed() > 0.5 ? "2 PM" : "3 PM";
    const checkOutTime = hotelSeed() > 0.5 ? "11 AM" : "12 PM";

    // Transfers: hotels far from the centre sit off shared (SIC) routes
    const sharedTransfers = distanceFromCenter <= 5;

    // Early check-in / late checkout included at some hotels
    const earlyCheckIn = hotelSeed() > 0.7;
    const lateCheckOut = hotelSeed() > 0.7;

    // Refundability: a real mix so both cases show up in every list
    const freeCancellation = hotelSeed() > 0.4;

    // Base price per night (correlated with stars)
    const basePriceMap = { 3: 2000, 4: 3500, 5: 6000 };
    const basePrice = basePriceMap[stars] + Math.floor(hotelSeed() * basePriceMap[stars]);

    // Generate 2-4 room types
    const roomCount = 2 + Math.floor(hotelSeed() * 2);
    const rooms = [];
    const usedTemplates = new Set();

    for (let r = 0; r < roomCount; r++) {
      let templateIdx;
      do {
        templateIdx = Math.floor(hotelSeed() * roomTemplates.length);
      } while (usedTemplates.has(templateIdx) && usedTemplates.size < roomTemplates.length);
      usedTemplates.add(templateIdx);

      const template = roomTemplates[templateIdx];
      const priceMultiplier = 0.8 + hotelSeed() * 0.8; // 0.8x to 1.6x
      const roomPrice = Math.round((basePrice * priceMultiplier) / 100) * 100;
      const taxPerNight = Math.round(roomPrice * 0.03); // ~3% tax

      // Room images (4 per room): the room, its bathroom, and a look outside
      const roomImages = [
        pick(HOTEL_PHOTOS.Room, i * 2 + r * 3),
        pick(HOTEL_PHOTOS.Room, i * 2 + r * 3 + 1),
        pick(HOTEL_PHOTOS.Bathroom, i + r),
        pick(HOTEL_PHOTOS.Exterior, i * 2 + r + 2),
      ];

      // Meal plan (deterministic per room)
      const mealIdx = Math.floor(hotelSeed() * mealPlans.length);
      const mealPlan = stars >= 4 && mealIdx === 0 ? mealPlans[1] : mealPlans[mealIdx]; // 4+ star rarely "Only Room"

      rooms.push({
        id: `${city}-${i}-room-${r}`,
        name: template.name,
        bedType: template.bedType,
        size: template.size,
        maxAdults: template.maxAdults,
        maxGuests: template.maxGuests,
        amenities: template.amenities,
        images: roomImages,
        pricePerNight: roomPrice,
        taxPerNight,
        mealPlan,
      });
    }

    // Sort rooms by price
    rooms.sort((a, b) => a.pricePerNight - b.pricePerNight);
    // How many of each are left on the dates. At every third hotel the
    // cheapest room is down to its last one, so a group there ends up in two
    // room types.
    rooms.forEach((r, k) => { r.left = k === 0 && i % 3 === 2 ? 1 : 12; });

    // Hotel-level view tags for quick filters
    const viewTags = [];
    if (hotelAmenities.includes("Swimming pool")) viewTags.push("Pool");
    if (hotelAmenities.includes("Beachfront")) viewTags.push("Sea view");
    if (hotelAmenities.includes("Spa")) viewTags.push("Hot tub");
    if (stars === 5) viewTags.push("5 star");
    if (bookingScore >= 9) viewTags.push("9+ rated");
    // Randomly add more views
    if (hotelSeed() > 0.6) viewTags.push("Mountain view");
    if (hotelSeed() > 0.5 && !viewTags.includes("Sea view")) viewTags.push("Sea view");
    const hasPrivatePool = rooms.some(r => r.amenities.includes("Private Pool"));
    if (hasPrivatePool) viewTags.push("Private pool");

    hotels.push({
      id: `${city}-hotel-${i}`,
      name,
      stars,
      freeCancellation,
      sharedTransfers,
      earlyCheckIn,
      lateCheckOut,
      bookingScore: Math.min(bookingScore, 9.8),
      reviewCount,
      neighbourhood,
      address,
      images: hotelImages,
      checkInTime,
      checkOutTime,
      amenities: hotelAmenities,
      rooms,
      familyRooms: groupRoomsFor(city, i, rooms),
      distanceFromCenter,
      viewTags,
      // Convenience: cheapest room price for listing display
      pricePerNight: rooms[0].pricePerNight,
      roomType: rooms[0].name,
      bedSummary: rooms[0].bedType,
      mealPlan: rooms[0].mealPlan,
    });
  }

  // Sort by price (default)
  return hotels.sort((a, b) => a.pricePerNight - b.pricePerNight);
}

// ─── The hotel on the trip card ───
//
// The itinerary's hotel cards show a stay as "Ubud Grand Resort, 4 star, 8.4"
// (or the real hotel, on Mauritius). The hotel behind that card is the first
// one generated for the town, and it used to be whatever the generator made
// it: a 5 star at the top price behind a 4 star card. Every screen measured
// against that hotel, so a 5 star upgrade read as "lesser by". stayHotels
// gives that hotel the card's name, stars, score and photo, and a price that
// fits its stars, so the card, the list, the hotel page and the picks under
// the hotels all describe the same stay.
export const HOTEL_STUB_IMGS = [
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80&auto=format&fit=crop",
];

export function stayCard(itinerary, stayIndex) {
  const day = itinerary?.days?.[stayIndex];
  if (!day) return null;
  const card = {
    name: `${day.city} Grand Resort`,
    stars: [4, 5, 4, 5][stayIndex % 4],
    rating: [8.4, 8.9, 8.1, 8.7][stayIndex % 4], // Booking.com 10-point scale
    img: HOTEL_STUB_IMGS[stayIndex % HOTEL_STUB_IMGS.length],
  };
  const named = jpsgHotel(day.city);
  if (named) return { ...card, ...named };
  if (itinerary.dest === "Mauritius") {
    const m = getMauritiusHotel(itinerary.id, stayIndex, day.city);
    if (m) return { ...card, name: m.name, stars: m.stars, img: m.img };
  }
  return card;
}

// A night in the cheapest room, by stars: above most hotels a star down and
// below most a star up, so there is something on either side of it.
const CARD_PRICE = { 3: 3000, 4: 4800, 5: 8000 };

function asCard(h, card) {
  const k = (CARD_PRICE[card.stars] || h.rooms[0].pricePerNight) / h.rooms[0].pricePerNight;
  const rooms = h.rooms.map((r) => {
    const pricePerNight = Math.round((r.pricePerNight * k) / 100) * 100;
    return { ...r, pricePerNight, taxPerNight: Math.round(pricePerNight * 0.03) };
  });
  // The hotel we put on the trip takes three adults, or two and two children,
  // in its first room, so it suits a usual number of rooms. In
  // Sanur that room is down to its last one, to show a stay in two room types.
  rooms[0] = { ...rooms[0], maxAdults: Math.max(3, rooms[0].maxAdults), maxGuests: Math.max(4, rooms[0].maxGuests) };
  if (h.id.startsWith("Sanur-")) rooms[0].left = 1;
  const familyRooms = h.familyRooms.map((r) => {
    const pricePerNight = Math.round((r.pricePerNight * k) / 100) * 100;
    return { ...r, pricePerNight, taxPerNight: Math.round(pricePerNight * 0.03) };
  });
  const viewTags = h.viewTags.filter((t) => t !== "5 star" && t !== "9+ rated");
  if (card.stars === 5) viewTags.push("5 star");
  if (card.rating >= 9) viewTags.push("9+ rated");
  return {
    ...h,
    name: card.name,
    stars: card.stars,
    bookingScore: card.rating,
    images: card.img ? [{ url: card.img, category: h.images[0]?.category }, ...h.images.slice(1)] : h.images,
    rooms,
    familyRooms,
    viewTags,
    pricePerNight: rooms[0].pricePerNight,
    roomType: rooms[0].name,
    bedSummary: rooms[0].bedType,
    mealPlan: rooms[0].mealPlan,
  };
}

// The hotels for one stay of a trip, with the card's hotel in its place.
export function stayHotels(itinerary, stayIndex) {
  const si = itinerary ? getStayInfo(itinerary, stayIndex) : null;
  if (!si) return [];
  const all = generateHotelsForCity(si.city, itinerary.dest, si.checkIn, si.checkOut, si.nights);
  const card = stayCard(itinerary, stayIndex);
  const id = `${si.city}-hotel-0`;
  return all
    .map((h) => (h.id === id && card ? asCard(h, card) : h))
    .sort((a, b) => a.pricePerNight - b.pricePerNight);
}

// ─── The hotel and rooms one stay of the trip is on ───
//
// The saved choice when there is one. Otherwise the hotel we would put there:
// the usual one, unless the group asked for a number of rooms it cannot do and
// another hotel in the city can, in which case the cheapest that can.
// `cityFits` is whether any hotel in the city does it in the rooms asked for.
export function stayPlan(itinerary, stayIndex, party, { hotelId, stayId } = {}) {
  const hotels = stayHotels(itinerary, stayIndex)
    .map((hotel) => ({ hotel, stays: hotelStays(hotel, party) }))
    .filter((x) => x.stays);
  if (!hotels.length) return null;
  const fitting = hotels.filter((x) => x.stays.fits)
    .sort((a, b) => a.stays.best.pricePerNight - b.stays.best.pricePerNight);
  const usual = hotels.find((x) => /-hotel-0$/.test(x.hotel.id)) || hotels[0];
  const ours = usual.stays.fits || !fitting.length ? usual : fitting[0];
  const at = hotels.find((x) => x.hotel.id === hotelId) || ours;
  return {
    hotel: at.hotel, stays: at.stays, stay: chosenStay(at.stays, stayId),
    cityFits: fitting.length > 0,
    moved: ours !== usual, // the hotel we put there is not the usual one
    base: ours.stays.best, // what the trip price already includes
  };
}

// ─── Get stay info from itinerary ───
export function getStayInfo(itinerary, stayIndex) {
  const days = itinerary.days;
  if (!days || !days[stayIndex]) return null;

  const stay = days[stayIndex];
  let nightsBefore = 0;
  for (let i = 0; i < stayIndex; i++) {
    nightsBefore += days[i].n;
  }

  // Calculate dates (same base date as flights: Jun 20)
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const baseDay = 20; // Jun 20
  const baseMonth = 5; // June (0-indexed)
  const daysInMonth = [31,28,31,30,31,30,31,31,30,31,30,31];

  function addDays(startDay, startMonth, numDays) {
    let d = startDay + numDays;
    let m = startMonth;
    while (d > daysInMonth[m]) {
      d -= daysInMonth[m];
      m = (m + 1) % 12;
    }
    return `${months[m]} ${d}`;
  }

  const checkIn = addDays(baseDay, baseMonth, nightsBefore);
  const checkOut = addDays(baseDay, baseMonth, nightsBefore + stay.n);

  return {
    city: stay.city,
    nights: stay.n,
    checkIn,
    checkOut,
    dayRange: `Day ${nightsBefore + 1}–${nightsBefore + stay.n}`,
    stayIndex,
  };
}

// ─── Review scores generator ───
export function getHotelReviews(hotelId) {
  const seed = hashStr(hotelId + "-reviews");
  const rand = seededRandom(seed);

  const cleanliness = Math.round((7.5 + rand() * 2.3) * 10) / 10;
  const comfort = Math.round((7.5 + rand() * 2.3) * 10) / 10;
  const facilities = Math.round((7.0 + rand() * 2.5) * 10) / 10;

  return { cleanliness, comfort, facilities };
}
