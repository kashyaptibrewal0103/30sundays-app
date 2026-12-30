import { useState } from "react";
import { Check, PlaneTakeoff } from "lucide-react";
import { C } from "../../data";
import { Sheet } from "../hotel_refined/kit";
import { FlightCard, SectionHead, MissingLeg, FlightDetailSheet } from "../flights/TripFlights";
import { MV_CITIES, MV_FLIGHTS, flightOf, fmtINR, dayMonth, endOf, cityCode } from "../../data/maldivesPlan";

// ─── Flights, as every trip shows them ───
//
// The same section the Bali, Vietnam and Thailand trips have: where they fly
// from with Change city, International flights, and the app's flight card
// (airline and fare, outbound and return, Change and Remove, and the flight
// details underneath). The same flights go with every resort option.
const label = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const MLE = "Malé";

// One of our Maldives flights, in the shape the app's flight card reads.
function asCardFlight(f, leg, kind, dateISO, fromCode, fromCity, pp) {
  const out = kind === "out";
  const from = out ? fromCode : "MLE";
  const to = out ? "MLE" : fromCode;
  const segs = leg.stops
    ? [
      { from, to: leg.via, fromCity: out ? fromCity : MLE, toCity: leg.via, dep: leg.dep, arr: "—" },
      { from: leg.via, to, fromCity: leg.via, toCity: out ? MLE : fromCity, dep: "—", arr: leg.arr, layoverBefore: "1h 30m" },
    ]
    : [{ from, to, fromCity: out ? fromCity : MLE, toCity: out ? MLE : fromCity, dep: leg.dep, arr: leg.arr }];
  return {
    airline: f.airline, airlineCodes: [f.code], from, to, dep: leg.dep, arr: leg.arr, duration: leg.dur,
    stops: leg.stops, stopCities: leg.stops ? [leg.via] : [], date: label(dateISO), arrDate: label(dateISO),
    price: pp / 2, segments: segs, travelers: [{ cabin: "7 kg", checkin: "20 kg" }],
  };
}

export default function MvFlights({ sel, people, start, nights, total, onSet, autoOpen = false }) {
  const [open, setOpen] = useState(autoOpen);
  const [details, setDetails] = useState(null);
  const f = flightOf(sel);
  const city = sel?.city || "Delhi";
  // Per person, at the price this version was saved with.
  const pp = f ? (total ? total / people : f.pp) : 0;
  const parts = f && [
    { kind: "out", leg: { date: label(start) }, f: asCardFlight(f, f.out, "out", start, f.from, city, pp) },
    { kind: "ret", leg: { date: label(endOf(start, nights)) }, f: asCardFlight(f, f.back, "ret", endOf(start, nights), f.from, city, pp) },
  ];

  return (
    <div>
      <div data-testid="flights-from" style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
        <PlaneTakeoff size={14} color={C.sub} />
        <span style={{ flex: 1, fontSize: 12, color: C.sub }}>Flying from <b style={{ color: C.head, fontWeight: 600 }}>{city}</b></span>
        <button onClick={() => setOpen(true)} data-testid="flights-change-city" style={{ border: "none", background: "none", padding: 0, fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#E31B53" }}>Change city</button>
      </div>

      <SectionHead title="International flights" note="Save the itinerary to see the latest fares and availability." />
      {!f ? (
        <MissingLeg testId="mv-add-flights" text="International flights not added" sub={`${city} to ${MLE} and back`} onAdd={() => setOpen(true)} />
      ) : (
        <FlightCard parts={parts} travellers={people} testId="mv-flights"
          onChange={() => setOpen(true)} onRemove={() => onSet(null)}
          onDetails={() => setDetails(parts.map((p) => ({ f: p.f, kind: p.kind })))} />
      )}

      <FlightSheet open={open} sel={sel} people={people} start={start} onClose={() => setOpen(false)} onPick={(s) => { onSet(s); setOpen(false); }} />
      {details && <FlightDetailSheet items={details} travellers={people} startISO={start} onClose={() => setDetails(null)} />}
    </div>
  );
}

function FlightSheet({ open, sel, people, start, onClose, onPick }) {
  const [city, setCity] = useState(sel?.city || "Delhi");
  const list = MV_FLIGHTS[city] || [];
  return (
    <Sheet open={open} title="Choose flights" onClose={onClose} full>
      <div style={{ padding: "14px 16px 24px" }}>
        <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: C.sub }}>FLYING FROM</p>
        <div className="hide-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {MV_CITIES.map((c) => (
            <button key={c.city} onClick={() => setCity(c.city)} style={{ flexShrink: 0, padding: "8px 13px", borderRadius: 999, border: `1.5px solid ${city === c.city ? C.p600 : C.div}`, background: city === c.city ? "#FFF5F7" : C.white, color: city === c.city ? C.p600 : C.head, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              {c.city}
            </button>
          ))}
        </div>
        <p style={{ margin: "14px 0 8px", fontSize: 12.5, color: C.sub }}>Return flights {cityCode(city)} to Malé, {dayMonth(start)}. Prices for {people}.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {list.map((x) => {
            const on = sel?.id === x.id;
            return (
              <button key={x.id} data-testid={`mv-flight-${x.id}`} onClick={() => onPick({ city, id: x.id })} style={{ textAlign: "left", padding: 12, borderRadius: 14, border: `1.5px solid ${on ? C.p600 : C.div}`, background: C.white, cursor: "pointer", fontFamily: "inherit" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: "#F2F4F7", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, color: "#344054" }}>{x.code}</span>
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: C.head }}>{x.airline}</span>
                  {on && <Check size={16} color={C.p600} />}
                  <span style={{ fontSize: 14.5, fontWeight: 600, color: C.head }}>{fmtINR(x.pp * people)}</span>
                </div>
                {[["Out", x.out], ["Back", x.back]].map(([k, l]) => (
                  <p key={k} style={{ margin: "6px 0 0 38px", fontSize: 12, color: C.sub }}>
                    <b style={{ color: C.head }}>{k}</b> {l.dep} – {l.arr} · {l.dur} · {l.stops ? `1 stop, ${l.via}` : "non-stop"}
                  </p>
                ))}
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}
