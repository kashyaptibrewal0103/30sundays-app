import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useDeals } from "../../data/deals";
import { synthesizeItinerary, twoTripOptions, optionPrice, formatINR, routeNights } from "../../data/buildData";

// ─── A way straight into a look of the options screen ───
//
// The options screen needs a plan with two unsaved trips behind it, and the
// honest way to get one is to walk the wizard. For putting the three looks
// side by side that is a minute of tapping each time, so this makes a sample
// plan (or reuses one that is still open) and opens the look asked for.
//   /options-lab/map   /options-lab/plan   /options-lab/story   /options-lab/classic

const SAMPLE = { dest: "Vietnam", nights: 8, startDate: "2026-12-10", name: "Aditi", party: { couples: 1, adults: 0, kids: 0 } };

export default function OptionsLab() {
  const { look } = useParams();
  const { deals, createOptionsDeal } = useDeals();
  const open = (deals || []).find((d) => d.pendingChoice);
  const [madeId, setMadeId] = useState(null);

  useEffect(() => {
    if (open || madeId) return;
    const { dest, nights, startDate, name, party } = SAMPLE;
    const made = twoTripOptions(dest, nights).map((o) => {
      const it = synthesizeItinerary({ dest, nights: routeNights(o.route), route: o.route, picksByCity: o.picksByCity, vibes: [], startDate, party });
      const price = optionPrice(dest, o.route);
      it.leadName = name;
      it.pace = o.pace;
      it.price = formatINR(price);
      return {
        key: o.key, label: o.label, note: o.note, itinerary: it, price,
        title: o.route.map((r) => r.city).join(" · "),
        customizations: { leadName: name, selectedDayOptions: {}, selectedHotels: {}, travelDates: { fromDate: startDate, nights: it.nights, travelers: 2 }, builtItinerary: it },
      };
    });
    setMadeId(createOptionsDeal({ dest, options: made }).dealId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, madeId]);

  const id = open?.id || madeId;
  if (!id) return null;
  return <Navigate to={`/options/${id}?look=${look || "classic"}`} replace />;
}
