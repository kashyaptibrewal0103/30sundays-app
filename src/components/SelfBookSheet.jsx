import { C } from "../data";

// ─── "I'll book this stay myself" ───
//
// Asked the same way from the change hotel list and from the hotel page, and
// written to the trip the same way, so the two can never disagree.
export const markSelfBooked = (setSelectedHotels, itineraryId, stayIndex) => setSelectedHotels?.((prev) => {
  const next = { ...prev };
  const stays = [...(next[itineraryId]?.stays || [])];
  stays[Number(stayIndex)] = { selfBooked: true };
  next[itineraryId] = { ...next[itineraryId], stays };
  return next;
});

// Back with us: they picked a hotel for the stay again.
export const clearSelfBooked = (setSelectedHotels, itineraryId, stayIndex) => setSelectedHotels?.((prev) => {
  const stays = [...(prev[itineraryId]?.stays || [])];
  if (!stays[Number(stayIndex)]?.selfBooked) return prev;
  stays[Number(stayIndex)] = undefined;
  return { ...prev, [itineraryId]: { ...prev[itineraryId], stays } };
});

export const isSelfBooked = (selectedHotels, itineraryId, stayIndex) => !!selectedHotels?.[itineraryId]?.stays?.[Number(stayIndex)]?.selfBooked;

export default function SelfBookSheet({ city, onClose, onConfirm }) {
  const btn = { width: "100%", padding: "14px 0", borderRadius: 12, fontSize: 15, cursor: "pointer", fontFamily: "inherit" };
  return (
    <div data-testid="self-book-sheet" style={{ position: "absolute", inset: 0, zIndex: 130, display: "flex", alignItems: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 8px" }}>Book this {city} stay yourself?</h3>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 16px", lineHeight: "19px" }}>
          We'll remove this hotel from your package and its cost from your trip total. You can add a hotel back anytime.
        </p>
        <button data-testid="self-book-yes" onClick={onConfirm} style={{ ...btn, border: "none", background: C.p600, color: "#fff", fontWeight: 700, marginBottom: 8 }}>
          Yes, I'll book it myself
        </button>
        <button onClick={onClose} style={{ ...btn, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontWeight: 600 }}>
          Keep this hotel
        </button>
      </div>
    </div>
  );
}
