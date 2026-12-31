import { BedDouble, ChevronRight, Trash2, Sparkles, Images, Clock, Ship, Plane } from "lucide-react";
import { C } from "../../data";
import { mvPhotos, fmtINR } from "../../data/maldivesPlan";
import { RoomsNote } from "../GroupRooms";
import CardReel from "../CardReel";
import { Stars, ScoreChip } from "../../pages/HotelListing";
import { GoogleChip, DoneChip } from "./mvKit";
import { RoomsPanel } from "./MvRoomOffer";

// ─── One resort option on the trip ───
//
// Built like a card on the change-hotel screen: photos you swipe with the dots
// under them (tap one for the gallery), the name, stars and scores the way
// that screen shows them. The top is about the resort: how you get there
// (seaplane or speedboat) and the island's amenities. Then the rooms on this
// trip in a panel of their own, with the meal plan and the inclusions and
// exclusions said once for all of them, and the price. The meal plan is not
// changed here: that is on the resort's page. The whole card opens the resort; a chevron by
// the name says so.
//
// For a group (`group`) each room says how many of it they get, the price says
// who it is for, and `note` says when it is not the rooms they asked for.
// `landed` is what just happened to it, "Added", "Rooms changed" or "Meal plan
// changed": a ring runs round the card, or round its rooms.
export default function MvOptionCard({ option, ctx, group = false, note = null, noteKey, forWho, landed = null, onOpen, onRooms, onRemove, onGallery, onInclusions }) {
  const { p } = option;
  const roomsOnly = /^(Rooms|Meal)/.test(landed || "");
  const r = p.resort;
  const photos = mvPhotos(r);
  const Chip = ({ icon: Icon, children }) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0, fontSize: 11.5, fontWeight: 500, color: C.head, whiteSpace: "nowrap", padding: "4px 9px", borderRadius: 999, background: C.bg }}>
      <Icon size={12.5} color={C.sub} />{children}
    </span>
  );
  const TransferIcon = r.transfer?.type === "seaplane" ? Plane : Ship;
  const transferWord = r.transfer?.type === "seaplane" ? "Seaplane" : r.transfer ? "Speedboat" : null;

  return (
    <div data-testid={`mv-option-${r.id}`} className={landed && !roomsOnly ? "mv-land-ring mv-land-pop" : undefined} onClick={onOpen} role="button"
      style={{ borderRadius: 14, overflow: "hidden", background: C.white, cursor: "pointer", border: `1px solid ${C.div}`, boxShadow: "0 1px 4px rgba(24,30,76,0.05)" }}>
      <CardReel imgs={photos} alt={r.name} height={176} onTap={(i) => onGallery(i)}>
        <button data-testid={`mv-gallery-${r.id}`} onClick={(e) => { e.stopPropagation(); onGallery(0); }}
          style={{ position: "absolute", right: 9, bottom: 7, display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(12,16,40,0.78)", borderRadius: 6, padding: "4px 9px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
          <Images size={11} color="#fff" />
          <span style={{ fontSize: 10.5, fontWeight: 700, color: "#fff" }}>{photos.length} photos</span>
        </button>
      </CardReel>

      <div style={{ padding: "10px 12px 0", display: "flex", flexDirection: "column", gap: 7 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          <p style={{ margin: 0, flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 700, color: C.head, lineHeight: 1.3 }}>{r.name}</p>
          {/* The whole card opens the resort's page; the chevron says so. */}
          <span data-testid={`mv-view-${r.id}`} aria-hidden style={{ flexShrink: 0, width: 26, height: 26, borderRadius: "50%", background: C.bg, display: "grid", placeItems: "center", marginTop: -1 }}>
            <ChevronRight size={16} color={C.head} />
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Stars n={r.stars} />
          <ScoreChip score={r.booking} />
          <GoogleChip score={r.google} />
        </div>
        {/* How you get there, then the island's amenities, as plain chips. */}
        <div data-testid={`mv-amenities-${r.id}`} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {transferWord && <Chip icon={TransferIcon}>{transferWord}</Chip>}
          {(r.amenities || r.facts).map((f) => <Chip key={f} icon={Sparkles}>{f}</Chip>)}
        </div>
      </div>

      <RoomsPanel title="YOUR ROOMS" testid={`mv-yourrooms-${r.id}`} className={roomsOnly ? "mv-land-ring" : undefined}
        resort={r} option={option} ctx={ctx} group={group} onInclusions={onInclusions}
        badge={roomsOnly ? <DoneChip testid={`mv-mark-${r.id}`}>{landed}</DoneChip> : null}>
        {note && <RoomsNote stayKey={noteKey} style={{ margin: "6px 0 4px" }}>{note}</RoomsNote>}
        {!p.priced && (
          <p style={{ margin: "6px 0 0", display: "flex", gap: 6, fontSize: 12, color: C.wText, lineHeight: "17px" }}>
            <Clock size={13} style={{ flexShrink: 0, marginTop: 2 }} />
            {p.requested ? "Price requested. Your consultant will share it within 2 hours." : "This split is priced on request."}
          </p>
        )}
      </RoomsPanel>

      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 0", padding: "10px 12px 11px", borderTop: `1px solid ${C.div}` }}>
        <span style={{ flex: 1, minWidth: 0, fontSize: option.total != null ? 17 : 14.5, fontWeight: 800, color: option.total != null ? C.head : C.wText }}>
          {option.total != null ? fmtINR(option.total) : "On request"}
          {group && option.total != null && <span data-testid={`mv-for-${r.id}`} style={{ display: "block", fontSize: 11.5, fontWeight: 500, color: C.sub }}>for {forWho}</span>}
        </span>
        <button data-testid={`mv-rooms-${r.id}`} onClick={onRooms} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${C.p300}`, background: C.white, color: C.p600, fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
          <BedDouble size={14} /> Change rooms
        </button>
        <button data-testid={`mv-remove-${r.id}`} aria-label={`Remove ${r.name}`} onClick={onRemove} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${C.div}`, background: C.white, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <Trash2 size={15} color={C.sub} />
        </button>
      </div>
    </div>
  );
}
