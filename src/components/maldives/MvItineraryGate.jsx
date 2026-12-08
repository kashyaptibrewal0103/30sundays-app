import { Navigate, useSearchParams } from "react-router-dom";
import { useDeals } from "../../data/deals";

// ─── A Maldives plan opened as an ordinary trip ───
//
// Plenty of screens open a saved plan at /itinerary/:id?dealId=…&versionId=…
// (home, wishlist, past plans). A Maldives plan has its own trip screen, so
// this sends it there before the ordinary one ever starts, rather than
// letting that screen load its map only to be replaced.
export default function MvItineraryGate({ children }) {
  const [params] = useSearchParams();
  const { deals } = useDeals();
  const dealId = params.get("dealId");
  const versionId = params.get("versionId");
  const mv = dealId && deals.find((d) => d.id === dealId && d.kind === "maldives");
  if (mv) return <Navigate to={`/maldives/trip/${mv.id}${versionId ? `?v=${versionId}` : ""}`} replace />;
  return children;
}
