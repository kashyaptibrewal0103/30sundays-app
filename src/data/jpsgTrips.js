// The two booked trips for Japan and Singapore in My Trips. Built from the same
// itineraries the app sells (600 and 700), so the days and hotels match the
// plan a customer would have seen before booking.
import { JPSG_ITINERARIES, JPSG_FOOD, JPSG_LINES, JPSG_SHOPS, jpsgHotel } from "./japanSingapore";
import { JPSG_PHOTOS } from "./jpsgPhotos";

const P = (k) => JPSG_PHOTOS[k]?.src;
const U = (id) => `https://images.unsplash.com/photo-${id}?w=900&q=80&auto=format&fit=crop`;
const HOTEL_IMGS = [U("1571896349842-33c89424de2d"), U("1582719508461-905c673771fd"), U("1520250497591-112f2f40a3f4"), U("1566073771259-6a8506099945")];
const REST_IMGS = [U("1414235077428-338989a2e8c0"), U("1517248135467-4c7edcad34c4"), U("1555396273-367ea4eb4db5")];
const SHOP_IMGS = [U("1481437156560-3205f6a55735"), U("1441984904996-e0b6ba687e04"), U("1513125370-3460ebe3401b")];

const BASICS = [
  { item: "Passport (valid 6+ months) and visa copy", emoji: "🛂", person: "essential", checked: false },
  { item: "Flight tickets and hotel confirmations", emoji: "🎫", person: "essential", checked: false },
  { item: "Travel insurance, forex card and PIN", emoji: "💳", person: "essential", checked: false },
  { item: "Phone chargers and power bank", emoji: "🔋", person: "essential", checked: false },
];
const pack = (rows) => rows.map(([item, emoji, person]) => ({ item, emoji, person, checked: false }));

const COUNTRY = {
  Japan: {
    emoji: "🇯🇵", heroes: ["jp_fuji", "jp_fushimi", "jp_shibuya"],
    visa: {
      purchased: false, name: "Tourist visa",
      intro: "Japan needs a visa before you fly. We prepare your papers and you hand them in at a VFS centre.",
      options: [{ label: "Tourist visa (5 to 7 working days)", cost: "About INR 1,300 / person" }],
      requiredDocuments: ["Passport valid for 6 months", "Visa form and photo", "Bank statements and income tax returns", "Day-by-day plan with hotels", "Flight bookings"],
      addedText: "Your Japan tourist visa is ready. Keep the passport with the visa sticker in your hand luggage.",
    },
    money: {
      rates: [{ label: "₹1", value: "¥1.7" }, { label: "₹1,000", value: "¥1,700" }, { label: "1 USD", value: "¥155" }],
      intro: "Cards work in cities. Small eateries, temples and rural places want cash, so carry some yen.",
      options: [
        { icon: "💳", text: "Card: hotels, big shops and most restaurants. Tap to pay works widely." },
        { icon: "💵", text: "Cash: carry US dollars and change them at a counter in Japan for the best rate." },
        { icon: "🚆", text: "Suica card: add money once and tap for trains, buses and small shops." },
      ],
      warning: "At card machines, always choose yen, not rupees.",
      sim: "Get an eSIM before you fly, or pick up a SIM at the airport.",
      simOptions: [
        { icon: "📶", text: "eSIM: about ₹1,200 for 10 days. Set it up on hotel wifi and switch it on when you land." },
        { icon: "🔄", text: "Roaming: keep a small pack from Jio, Airtel or Vi for bank messages." },
      ],
    },
    packing: pack([["Shoes you can walk in all day", "👟", "essential"], ["Socks without holes (shoes come off often)", "🧦", "essential"], ["Plug adapter, Type A (100V)", "🔌", "essential"], ["Thepla and snacks for the first two days", "🥨", "essential"], ["Warm jacket and layers", "🧥", "her"], ["Warm jacket and layers", "🧥", "his"], ["Small bag for your rubbish", "🛍️", "essential"]]),
    arrival: [
      { icon: "📱", title: "Before landing", description: "Fill in Visit Japan Web and keep the code ready on your phone." },
      { icon: "🛂", title: "Immigration", description: "Show your passport with the visa, the code and your hotel address." },
      { icon: "🧳", title: "Collect luggage", description: "Check the screens for your belt, then walk through customs with the same code." },
      { icon: "🚗", title: "Meet your driver", description: "Your driver waits at arrivals with your name on a board." },
    ],
    dishes: [["Vegetable tempura", "Light, crisp and easy to find", true], ["Zaru soba", "Cold noodles. Ask about the dipping sauce", true], ["Okonomiyaki", "Savoury pancake, cooked in front of you", false], ["Ramen", "Noodles in broth", false], ["Mochi", "Soft rice cakes", true], ["Takoyaki", "Octopus balls, an Osaka classic", false]],
    foodTip: "Fish stock is in most dishes, so ask every time if you are vegetarian. Tap water is safe to drink.",
    know: [
      { icon: "🤫", title: "Manners", text: "Keep quiet on trains and do not take calls. There is no tipping, anywhere. Take your shoes off where you see a step up or slippers." },
      { icon: "♨️", title: "Hot springs", text: "Wash before you get in. Shared baths may refuse visible tattoos, so book a private one if you have them." },
      { icon: "🧳", title: "Luggage on trains", text: "Send big bags ahead by courier between cities. Your hotel can arrange it the night before." },
    ],
    note: "Type A plugs, 100V. Japan is 3.5 hours ahead of India.",
    numbers: [{ label: "Police", number: "110" }, { label: "Ambulance and fire", number: "119" }, { label: "Tourist helpline (24 hours, English)", number: "050-3816-2787" }],
    hospitals: [{ name: "St. Luke's International Hospital (Tokyo)", phone: "+81 3-3541-5151", mapUrl: "#" }],
  },
  Singapore: {
    emoji: "🇸🇬", heroes: ["sg_mbs", "sg_gardens", "sg_sentosa"],
    visa: {
      purchased: true, name: "e-Visa", documentUrl: "#",
      addedText: "Your Singapore e-Visa is ready. Print a copy, and fill in the free SG Arrival Card in the 3 days before you land.",
      options: [{ label: "Tourist e-Visa (3 to 5 working days)", cost: "INR 3,400 / person" }],
      intro: "Singapore needs a visa before you fly. We apply for you through an authorised agent.",
    },
    money: {
      rates: [{ label: "S$1", value: "₹69" }, { label: "₹1,000", value: "S$14.50" }, { label: "1 USD", value: "S$1.29" }],
      intro: "Cards and tap to pay work almost everywhere. Keep a little cash for hawker stalls.",
      options: [
        { icon: "💳", text: "Card: hotels, malls, taxis and the metro. Tap in and out with the same card." },
        { icon: "💵", text: "Cash: S$50 to S$100 is enough for hawker centres and small shops." },
      ],
      warning: "At card machines, always choose Singapore dollars, not rupees.",
      sim: "Get an eSIM before you fly, or buy a tourist SIM at Changi.",
      simOptions: [
        { icon: "📶", text: "Tourist SIM at the airport: about S$15, ready in a few minutes. Carry your passport." },
        { icon: "📲", text: "Free wifi at the airport, malls and metro stations." },
      ],
    },
    packing: pack([["Light cotton clothes", "👕", "his"], ["Light dresses", "👗", "her"], ["Swimwear", "🩱", "her"], ["Swim shorts", "🩳", "his"], ["Small umbrella", "☂️", "essential"], ["Light layer for malls and the metro", "🧥", "essential"], ["Plug adapter, Type G", "🔌", "essential"]]),
    arrival: [
      { icon: "📱", title: "Before landing", description: "Fill in the SG Arrival Card online. It is free, and opens 3 days before you land." },
      { icon: "🛂", title: "Immigration", description: "Keep your passport and a printed e-Visa ready." },
      { icon: "🧳", title: "Collect luggage", description: "Check the screens for your belt. Bags usually beat you to it." },
      { icon: "🚗", title: "Meet your driver", description: "Your driver waits at arrivals with your name on a board." },
    ],
    dishes: [["Kaya toast", "Coconut jam on toast, for breakfast", true], ["Masala dosa", "Little India, any time of day", true], ["Hainanese chicken rice", "The national dish", false], ["Laksa", "Spicy coconut noodle soup", false], ["Ice kacang", "Shaved ice with syrup and beans", true], ["Satay", "Grilled skewers with peanut sauce", false]],
    foodTip: "Tap water is safe to drink. Vegetarian food is easy to find, most of all in Little India.",
    know: [
      { icon: "🚭", title: "Rules", text: "No eating or drinking on the metro. Smoking and littering in the wrong place carry real fines. Do not bring vapes or chewing gum into the country." },
      { icon: "🌦️", title: "Weather", text: "It is warm and humid all year, with short sudden showers. Plan the gardens for the evening." },
    ],
    note: "Type G plugs, 230V. Singapore is 2.5 hours ahead of India.",
    numbers: [{ label: "Police", number: "999" }, { label: "Ambulance and fire", number: "995" }],
    hospitals: [{ name: "Singapore General Hospital", phone: "+65 6222 3322", mapUrl: "#" }],
  },
};

const TRIPS = [
  { id: "trip-6", itinId: 700, name: "Ishaan's Singapore Break", inDays: 17, lead: "Ishaan Mehta", co: "Rhea Mehta", total: 189996, consultant: "Sana Kapoor",
    out: ["SQ", "Singapore Airlines", "BOM", "Mumbai", "SIN", "Singapore", "11:55", "19:55", "5h 30m"], back: ["SQ", "Singapore Airlines", "SIN", "Singapore", "BOM", "Mumbai", "18:35", "21:35", "5h 30m"] },
  { id: "trip-5", itinId: 600, name: "Kabir's Japan Trip", inDays: 52, lead: "Kabir Anand", co: "Mira Anand", total: 439996, consultant: "Sana Kapoor",
    out: ["AI", "Air India", "DEL", "Delhi", "HND", "Tokyo", "20:20", "07:55", "8h 05m"], back: ["AI", "Air India", "KIX", "Osaka", "DEL", "Delhi", "10:30", "20:00", "13h 00m", "1 stop"] },
];

export function jpsgTrips({ addDays, fmt, fmtDisplay, today }) {
  return TRIPS.map((t) => {
    const it = JPSG_ITINERARIES.find((x) => x.id === t.itinId);
    const c = COUNTRY[it.dest];
    const on = (n) => addDays(today, t.inDays + n);
    const stays = [];
    let first = 1;
    it.route.forEach((r, i) => {
      const h = jpsgHotel(r.city);
      stays.push({ city: r.city, from: first, to: first + r.n, name: h.name, stars: h.stars, bookingRating: h.rating, roomType: "Deluxe Double Room", photo: HOTEL_IMGS[i % HOTEL_IMGS.length] });
      first += r.n;
    });
    const stayOf = (day) => stays.find((s) => day >= s.from && day < s.to);
    const quarter = Math.round(t.total / 4);
    const flight = (f, id, day) => ({
      id, bookingStatus: "booked", pnr: `${f[0]}${id.length}7QK${f[2][0]}`, webCheckinOpen: false, date: fmtDisplay(on(day)),
      departTime: f[6], arriveTime: f[7], airline: f[1], airlineLogo: f[0], from: { code: f[2], city: f[3] }, to: { code: f[4], city: f[5] },
      duration: f[8], stops: f[9] || "Non-stop",
      baggage: ["Trav 1", "Trav 2"].map((traveler) => ({ traveler, cabin: "7 Kg", checkin: "23 Kg" })),
    });
    // One line per day: what moves them, then what they do.
    const days = Array.from({ length: it.nights }, (_, i) => {
      const m = it.dayMeta[i + 1];
      const city = stayOf(i + 1).city;
      const moves = (m.transfers || []).map((x) => ({ title: x.name, venue: `${x.from} to ${x.to}`, description: x.desc, photo: x.img }));
      const acts = m.activities.map((a) => ({ title: a.name, venue: city, description: JPSG_LINES[a.name], photo: a.img }));
      const free = !acts.length ? [{ title: "Free time", venue: city, description: "Nothing booked. Rest, or wander near your hotel.", photo: stayOf(i + 1).photo }] : [];
      // The drive to the airport comes last on the day they leave.
      const home = m.departure ? moves.splice(-1) : [];
      return { city, list: [...moves, ...acts, ...free, ...home] };
    });
    const near = (map, city, imgs, extra) => {
      const own = map[`${it.dest}::${city}`] || Object.entries(map).filter(([k]) => k.startsWith(`${it.dest}::`)).flatMap(([, v]) => v);
      return own.slice(0, 3).map((x, i) => ({ name: x.name, city: x.area, photo: imgs[i % imgs.length], ...extra(x, i) }));
    };
    return {
      id: t.id, tripName: t.name, destination: it.dest, emoji: c.emoji, status: "upcoming", combinedVoucher: true,
      startDate: fmt(on(0)), endDate: fmt(on(it.nights)), startDateDisplay: fmtDisplay(on(0)), endDateDisplay: fmtDisplay(on(it.nights)),
      nightsBreakdown: it.route.map((r) => `${r.n}N ${r.city}`).join(" • "), totalNights: it.nights,
      heroImages: c.heroes.map(P),
      totalPackageValue: t.total, amountPaid: quarter * 2,
      installments: [[-12, "paid"], [-3, "paid"], [Math.round(t.inDays / 3), "due"], [Math.round(t.inDays * 0.7), "pending"]].map(([d, status], i) => (
        { id: i + 1, label: `Installment ${i + 1}`, date: fmtDisplay(addDays(today, d)), amount: i === 3 ? t.total - quarter * 3 : quarter, status })),
      documents: { itineraryPdf: "#", paymentReceipts: [1, 2].map((id) => ({ id, label: `Receipt #${id}`, url: "#" })), travelerDocuments: [] },
      leadTraveler: { name: t.lead, phone: "+91 99887 66550", role: "Lead traveler" },
      coTravelers: [{ name: t.co, phone: "+91 99887 66551", role: "Co-traveler" }],
      consultant: { name: t.consultant, phone: "+919876500044" },
      addOns: { visa: c.visa, insurance: { purchased: true, documentUrl: "#" }, forex: { enabled: true } },
      itineraryDays: days.map((d, i) => ({ day: i + 1, city: d.city, activities: d.list.map((x) => x.title) })),
      flights: [flight(t.out, `${t.id}-out`, it.dest === "Japan" ? -1 : 0), flight(t.back, `${t.id}-back`, it.nights)],
      hotels: stays.map((s, i) => ({ id: `${t.id}-ht-${i + 1}`, bookingStatus: "booked", confirmationNo: `30S-${t.itinId}${i + 1}482`, dayRange: `Day ${s.from} to ${s.to}`, city: s.city, name: s.name, roomType: s.roomType, stars: s.stars, bookingRating: s.bookingRating, photo: s.photo, fallbackPhoto: s.photo })),
      journeyMapCities: it.route.map((r, i) => ({ name: r.city, number: i + 1 })),
      beforeYouGo: {
        moneySim: { title: "Money & SIM", icon: "💰", subtitle: "Cash, cards and staying connected", currencyRates: c.money.rates,
          forex: { intro: c.money.intro, options: c.money.options, warning: c.money.warning },
          sim: { title: "SIM & Connectivity", intro: c.money.sim, options: c.money.simOptions } },
        packing: { title: "Packing", icon: "🧳", subtitle: "Because 'I thought you packed it' isn't a plan", checklist: [...BASICS, ...c.packing] },
        atDestination: { title: "At Your Destination", icon: "✈️", subtitle: "From landing to check-in", arrivalSteps: c.arrival,
          foodDining: { title: "Food & Water", dishes: c.dishes.map(([name, description, veg]) => ({ name, description, veg })), tip: c.foodTip } },
        goodToKnow: { title: "Good to Know", icon: "⚠️", subtitle: "Local know-how for a smooth trip together", sections: c.know, electricityNote: c.note },
        emergencyContacts: { title: "Emergency Contacts", icon: "🆘", subtitle: "Hope you never need this, but just in case", screenshotWarning: "Screenshot this section for offline access.", numbers: c.numbers, hospitals: c.hospitals },
      },
      dayWise: days.map((d, i) => {
        const s = stayOf(i + 1);
        return {
          date: fmt(on(i)), dateDisplay: fmtDisplay(on(i)), dayNumber: i + 1, city: d.city,
          hotel: { name: s.name, stars: s.stars, bookingRating: s.bookingRating, roomType: s.roomType, city: s.city, photo: s.photo },
          experienceTitle: it.dayMeta[i + 1].activities.map((a) => a.name).join(" & ") || (i === 0 ? `Arrive in ${d.city}` : `Free day in ${d.city}`),
          activities: d.list,
          restaurants: near(JPSG_FOOD, d.city, REST_IMGS, (x, k) => ({ cuisine: x.tags[0], rating: [4.6, 4.5, 4.4][k], priceRange: "₹800 - 2,000" })),
          shopping: near(JPSG_SHOPS, d.city, SHOP_IMGS, () => ({})),
        };
      }),
    };
  });
}
