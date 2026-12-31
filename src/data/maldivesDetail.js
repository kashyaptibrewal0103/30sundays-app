import { detailFromHotel } from "./hotelDetailAdapter";
import { mvPhotos, mvFaqs, MEALS } from "./maldivesPlan";

// ─── A Maldives resort, on the hotel page ───
//
// The resort page is the hotel page: same photos at the top, same honest bit,
// same ratings and reviews, same policies. The hotel adapter fills the parts a
// resort record does not carry. Everything it would borrow from the Bali hotel
// it is written around (a beach with a current, a rooftop bar, a temple down
// the road) is replaced here with what is true of an island resort.

const reviewsFor = (r) => [
  { id: "mv1", source: "sundays", name: "Ananya", meta: "Honeymoon · 4 nights · Feb 2026", score: 5, outOf: 5, date: "5 months ago", tags: ["Water villa", "Food", "Transfers"],
    text: `We split our stay at ${r.name}: two nights on the beach, two over the water. Do it in that order, the water villa is the finale. The ${r.transfer.type} was waiting for us as promised, and the team had decorated the room before we walked in.` },
  { id: "mv2", source: "google", name: "Rohit J.", meta: "Couple · 5 nights · Dec 2025", score: 5, outOf: 5, date: "8 months ago", tags: ["Snorkelling", "Staff"],
    text: "Staff remembered our names by the second day. Snorkelling off the jetty was better than the paid trip. Ask for the sunset side if you are over the water." },
  { id: "mv3", source: "booking", name: "Shweta", meta: "Anniversary · 4 nights · Mar 2026", score: 9, outOf: 10, date: "4 months ago", tags: ["Anniversary", "Value"],
    text: `The anniversary set-up was lovely and the ${MEALS[r.meal].toLowerCase()} plan meant we never looked at a bill. Only small complaint: the main restaurant gets busy at 8 pm, go at 7.` },
  { id: "mv4", source: "tripadvisor", name: "Mandar B.", meta: "Honeymoon · 3 nights · Jan 2026", score: 4, outOf: 5, date: "6 months ago", tags: ["Rooms", "Beach"],
    text: "Beautiful island and very clean rooms. Three nights felt short, we would do four next time. Indian options at dinner on request." },
];

export function mvDetail(r, { nights = 4, similar = [] } = {}) {
  const base = detailFromHotel({
    id: r.id, name: r.name, stars: r.stars, neighbourhood: r.atoll, city: "Maldives",
    images: mvPhotos(r).map((url, i) => ({ url, category: i === 0 ? "Island" : i % 2 ? "Villas" : "Lagoon" })),
    amenities: ["Swimming pool", "Spa", "Restaurant", "Bar", "Free WiFi", "Beachfront", "Airport Transfer", "Room Service"],
    bookingScore: r.booking, reviewCount: r.bCount, checkInTime: "2:00 PM", checkOutTime: "12:00 PM",
    description: r.about,
    rooms: r.rooms.map((rm) => ({ id: rm.id, name: rm.name, size: rm.size, sleeps: rm.sleeps, pricePerNight: rm.perNight, images: rm.images, amenities: rm.amenities, description: rm.short, mealPlan: MEALS[r.meal] })),
  }, { nights, similar });

  const faqs = mvFaqs(r);
  return {
    ...base,
    type: "Resort",
    // No resort films yet: the lead tile is the island from above, and the
    // gallery has photos only.
    video: { src: null, poster: base.photos[0]?.url, label: "The island from above", duration: r.atoll },
    reels: [],
    sundaysPick: r.booking >= 9,
    aboutShort: r.about,
    aboutSections: [
      { title: "The island", body: r.about },
      { title: "Getting there", body: `${r.transfer.label.replace(" · ", ", ")} from Malé airport, included in your price. ${r.transfer.type === "seaplane" ? "Seaplanes fly in daylight only, so a flight landing after 3 pm means a night near Malé first." : "Speedboats run day and night, so any flight works."}` },
      { title: "Eating here", body: `${MEALS[r.meal]} is the plan that comes with this resort. ${r.meals.length > 1 ? "You can change it when you choose your rooms." : ""} The kitchen cooks Indian vegetarian food on request; tell them on day one.` },
      { title: "Good to know", body: r.honestNote },
    ],
    aboutCards: mvPhotos(r).slice(1, 4).map((url, i) => ({ url, caption: [r.atoll, r.transfer.label, r.tags[0]][i] })),
    honestNote: r.honestNote,
    honest: r.honest.map((h) => ({ ...h, short: h.title })),
    whyIndians: [
      { icon: "leaf", text: "Vegetarian food at every meal, and Indian dishes cooked on request" },
      { icon: "languages", text: "Hindi spoken by some of the team, and our consultant on WhatsApp the whole stay" },
      { icon: "plug", text: "Universal sockets in every villa; Indian plugs fit" },
      { icon: "heart", text: "Bed decoration and a cake for honeymoons, anniversaries and birthdays" },
    ],
    // No AI summary of the reviews on a resort page: the reviews speak.
    reviewSummary: null,
    reviews: reviewsFor(r),
    faqs: faqs.length ? faqs : [
      { q: "What are the check-in and check-out times?", a: "Check-in from 2 pm and check-out by 12 noon. Early check-in and late check-out are on request." },
      { q: `How do we get to ${r.name}?`, a: `${r.transfer.label} from Malé airport. It is included in your price, and the resort's team meets you at arrivals.` },
      { q: "Can we split our stay between two rooms?", a: "Yes. Most couples do a few nights on the beach and the rest over the water. Choose the split in the rooms section." },
    ],
    legal: [
      "The Maldives charges a green tax of USD 6 per person per night. It is included in your price.",
      "Alcohol is served only on resort islands. It cannot be taken onto a local island or the airport.",
      "Drones need a permit from the Maldives civil aviation authority.",
      "Passports must be valid for six months from the date you arrive.",
    ],
    hasPlaces: false,
    // Where it is: the atoll, and how far from Malé (by boat or by air).
    address: `${r.name}, ${r.atoll}, Republic of Maldives`,
    city: "Malé",
    distanceFromCenter: Math.round(r.transfer.minutes * (r.transfer.type === "seaplane" ? 2.6 : 0.9)),
    // No food and drink list: on an island, the meal plan is the food.
    restaurants: [],
    policies: [
      { key: "checkin", icon: "login", title: "Check-in and check-out", lines: ["Check-in from 2:00 pm, check-out until 12:00 noon.", "Early check-in and late check-out are on request and may carry a fee.", r.transfer.type === "seaplane" ? "Seaplanes fly in daylight only, roughly 6 am to 3:30 pm." : "Speedboat transfers run day and night."] },
      { key: "cancel", icon: "info", title: "Cancellation", lines: ["Free cancellation until 30 days before check-in.", "From 29 to 15 days, half the stay is charged. Inside 14 days, the full stay.", "Seaplane seats are non-refundable once booked."] },
      { key: "children", icon: "users", title: "Children and extra beds", lines: [r.tags.some((t) => /adults/i.test(t)) ? "This is an adults only resort. Guests must be 16 or older." : "Children of all ages are welcome.", "Extra beds are available in rooms that sleep three, at a charge."] },
      { key: "ids", icon: "idcard", title: "ID accepted at check-in", lines: ["Passport for every guest, valid for six months from arrival.", "The same passport used for the free visa on arrival."] },
      { key: "payment", icon: "wallet", title: "Payment and deposits", lines: ["A card is taken at check-in to cover extras.", "Visa, Mastercard and Amex accepted. US dollars accepted at the front desk.", "Green tax, GST and service charge are already in your package price."] },
      { key: "smoking", icon: "ban", title: "Smoking", lines: ["All villas are non-smoking.", "Smoking is allowed in marked areas on the beach."] },
    ],
    similar,
  };
}
