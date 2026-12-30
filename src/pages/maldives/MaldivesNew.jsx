import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDeals } from "../../data/deals";
import { newMaldivesDeal, rebuildOptions, makeVersion } from "../../data/maldivesPlan";
import MvBuilding, { BUILD_WAIT } from "../../components/maldives/MvBuilding";

// ─── Build a Maldives trip ───
//
// Who is going and when are asked on the same steps Bali, Vietnam and
// Thailand use (/build). "Build my trip" there hands the answers here, and
// this page shows the wait and makes the trip, with resorts to choose
// between. Opened on its own, it sends people to those steps.
export default function MaldivesNew({ setUserState }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // ?demo=1 fills the form in and builds, for the one-page prototype.
  const demo = params.get("demo") === "1";
  const demoDate = () => { const d = new Date(Date.now() + 75 * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const { upsertDeals, patchDeal, getDeal } = useDeals();
  const handedState = useLocation().state || {};
  const handed = handedState.trip || null;
  // Set when the dates or travellers of an existing trip were changed.
  const editOf = handedState.edit || null;
  const [form] = useState(() => (handed
    ? { name: handed.name, adults: handed.adults, children: handed.children, childAges: handed.childAges || [], rooms: handed.rooms || 1, start: handed.start, nights: handed.nights }
    : { name: "Priya Kapoor", adults: 2, children: 0, childAges: [], rooms: 1, start: new Date(`${demoDate()}T00:00:00`).toISOString(), nights: 4 }));
  const { name, adults, children, childAges, rooms, start, nights } = form;
  const [building, setBuilding] = useState(handed ? 1 : 0);
  useEffect(() => {
    if (!demo) return undefined;
    const t = setTimeout(() => setBuilding(1), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The same wait Bali, Vietnam and Thailand show while their trip is built:
  // the countdown card with its five steps, then something to look at. The
  // steps are the Maldives' own, and with no reels yet, the resorts being
  // looked at stand in for them.
  useEffect(() => {
    if (!building) return undefined;
    const t = setTimeout(() => {
      // An existing trip, built again: the next version, saved with live
      // prices. Its resorts stay (rooms re-split for the nights) and resorts
      // are added to make three. Unsaved changes go into it too.
      const old = editOf && getDeal(editOf.dealId);
      if (old) {
        const base = old.versions.find((v) => v.id === editOf.versionId) || old.versions[old.versions.length - 1];
        const cur = old.draft?.baseId === base.id ? old.draft.mv : base.mv;
        const trip = { ...cur, start, nights, adults, children, childAges, rooms };
        const { options, added, removed } = rebuildOptions(cur.options, cur, trip);
        const num = Math.max(...old.versions.map((v) => v.num)) + 1;
        const v = makeVersion(old.id, num, { ...trip, options });
        patchDeal(old.id, (d) => ({
          versions: [...d.versions, v], draft: null,
          traveller: name.trim() ? { ...(d.traveller || {}), name: name.trim() } : d.traveller,
        }));
        try {
          sessionStorage.setItem("mv_toast", `V${num} is ready with live prices${added ? `, and ${added} more resort${added === 1 ? "" : "s"} to compare` : ""}${removed.length ? `. ${removed.join(" and ")} is adults only, so it came off` : ""}`);
          sessionStorage.setItem("mv_land", JSON.stringify({ dealId: old.id, marks: { dates: "Updated" } }));
        } catch { /* private window */ }
        navigate(`/maldives/trip/${old.id}?v=${v.id}`, { replace: true });
        return;
      }
      const deal = newMaldivesDeal({ name: name.trim(), adults, children, childAges, rooms, start, nights });
      upsertDeals([deal]);
      setUserState?.("lead");
      try {
        sessionStorage.setItem("30s_demo_user", "lead");
        sessionStorage.setItem("mv_toast", "Your Maldives itinerary is ready. It's saved in My Plans.");
      } catch { /* private window */ }
      navigate(`/maldives/trip/${deal.id}`, { replace: true });
    }, BUILD_WAIT);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [building]);

  if (building) {
    return <MvBuilding onBack={() => navigate(-1)} />;
  }
  if (!handed && !demo) return <Navigate to="/build?dest=Maldives" replace />;
  return <MvBuilding onBack={() => navigate(-1)} />;
}
