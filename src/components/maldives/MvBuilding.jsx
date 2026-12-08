import { TreePalm, BedDouble, UtensilsCrossed, Receipt } from "lucide-react";
import { C } from "../../data";
import { mvHero, MV_RESORTS } from "../../data/maldivesPlan";
import { BuildingView } from "../../pages/Generating";

// ─── Building a Maldives itinerary ───
//
// The wait Bali, Vietnam and Thailand show while a trip is built: the
// countdown card and its steps, then something to look at. The steps are the
// Maldives' own: resorts (not hotels), their rooms, meals and the price. No
// transfers step: the resort's boat or seaplane comes with the stay. With no
// reels yet, the resorts being looked at stand in for them. Used when a trip is first made, and again whenever its
// dates, nights or travellers change and it is built afresh.

// How long the build takes, the same as the trip wizard's.
export const BUILD_WAIT = 6000;

const MV_AREAS = [
  { key: "resorts", label: "Resorts", icon: TreePalm },
  { key: "rooms", label: "Rooms", icon: BedDouble },
  { key: "meals", label: "Meals", icon: UtensilsCrossed },
  { key: "price", label: "Price", icon: Receipt },
];
const MV_STILLS = {
  title: "Resorts we're looking at 🏝️",
  sub: "Handpicked for couples, checked by our team.",
  items: MV_RESORTS.slice(0, 6).map((r) => ({ url: mvHero(r), kicker: r.atoll, title: r.name })),
};

export default function MvBuilding({ onBack, overlay = false }) {
  return (
    <div data-testid="mv-building" className="hide-scrollbar" style={{ ...(overlay ? { position: "absolute", inset: 0, zIndex: 990 } : { height: "100%" }), overflowY: "auto", background: C.bg }}>
      <BuildingView dest="Maldives" checks={false} areas={MV_AREAS} stills={MV_STILLS} onBack={onBack} />
    </div>
  );
}
