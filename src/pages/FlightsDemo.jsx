import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { recommendedRoute, routeNights, synthesizeItinerary } from "../data/buildData";
import { useDeals } from "../data/deals";

// ─── A Vietnam trip with no flights yet, for the flights walkthrough ───
//
// Hanoi, Ha Long, Hoi An and Da Nang, 8 nights, 2 travellers, saved as V1
// with no flights on it, so Add flights starts from the beginning. It is put
// back fresh every time this link opens. ?open= goes on to the trip:
// flights (the city list), legs (the flights on the route, from Mumbai) or
// steps (the first flight step).
const DEAL = "demo_flights";
const VER = "demo_flights_v1";
const ID = 950001;

export default function FlightsDemo() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { upsertDeals } = useDeals();
  useEffect(() => {
    try {
      const route = recommendedRoute("Vietnam", 8);
      const start = new Date(Date.now() + 20 * 86400000); start.setHours(0, 0, 0, 0);
      const it = synthesizeItinerary({ dest: "Vietnam", nights: routeNights(route), route, picksByCity: {}, vibes: [], startDate: start.toISOString(), party: { adults: 2, kids: 0, ages: [] }, id: ID });
      it._vibes = []; it.leadName = "Kashyap";
      const cust = { leadName: "Kashyap", selectedDayOptions: {}, selectedHotels: {}, travelDates: { fromDate: start.toISOString(), nights: it.nights, travelers: 2 }, builtItinerary: it };
      const price = Number(String(it.price).replace(/,/g, "")) || 0;
      const now = Date.now();
      const deal = {
        id: DEAL, itineraryId: it.id, dest: "Vietnam", title: route.map((r) => r.city).join(" · "), img: it.img, customItinerary: it, createdAt: now,
        versions: [{ id: VER, num: 1, status: "quote", parentId: null, createdBy: "customer", customizations: cust, committed: JSON.parse(JSON.stringify(cust)), indicativePrice: price, livePrice: price, pricedAt: now, createdAt: now }],
      };
      // Through the app's own store, so its next save keeps it.
      upsertDeals([deal]);
      sessionStorage.setItem("30s_demo_user", "lead");
    } catch { /* private window */ }
    const open = params.get("open");
    // Once the store has saved it, a full load, so the trip starts clean.
    const t = setTimeout(() => window.location.replace(`/itinerary/${ID}?dealId=${DEAL}&versionId=${VER}${open ? `&open=${open}` : ""}`), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
