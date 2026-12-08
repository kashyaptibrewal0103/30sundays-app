import { BedDouble, ChevronRight, Trash2, Utensils, Sparkles, Images, Clock } from "lucide-react";
import { C } from "../../data";
import { mvPhotos, splitRooms, fmtINR, MEALS } from "../../data/maldivesPlan";
import CardReel from "../CardReel";
import { Stars, ScoreChip } from "../../pages/HotelListing";
import { GoogleChip } from "./mvKit";

// ─── One resort option on the trip ───
//
// Built like a card on the change-hotel screen: photos you swipe with the dots
// under them (tap one for the gallery), the name, stars and scores the way
// that screen shows them, a few facts, two lines about the place. Then what is
// particular to a Maldives option: the rooms and their nights, and the price.
// The whole card opens the resort.
export default function MvOptionCard({ option, onOpen, onRooms, onRemove, onGallery }) {
  const { p } = option;
  const r = p.resort;
  const photos = mvPhotos(r);
  const Fact = ({ icon: Icon, children }) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0, fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>
      <Icon size={12.5} color={C.inact} />{children}
    </span>
  );

  return (
    <div data-testid={`mv-option-${r.id}`} onClick={onOpen} role="button"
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
          {/* Said in words, not only an arrow: the card opens the resort's page. */}
          <span data-testid={`mv-view-${r.id}`} style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 1, fontSize: 12.5, fontWeight: 700, color: C.p600, whiteSpace: "nowrap" }}>
            View details <ChevronRight size={15} color={C.p600} />
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Stars n={r.stars} />
          <ScoreChip score={r.booking} />
          <GoogleChip score={r.google} />
        </div>
        <div style={{ display: "flex", gap: "5px 16px", flexWrap: "wrap" }}>
          <Fact icon={Utensils}>{MEALS[option.meal || r.meal]}</Fact>
          {r.facts.slice(0, 2).map((f) => <Fact key={f} icon={Sparkles}>{f}</Fact>)}
        </div>
        <p style={{ margin: 0, fontSize: 12.5, color: C.sub, lineHeight: "18px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{r.blurb}</p>
      </div>

      <div style={{ margin: "10px 12px 0", paddingTop: 9, borderTop: `1px solid ${C.bg}` }}>
        <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 800, letterSpacing: ".5px", color: C.sub }}>YOUR ROOMS</p>
        {splitRooms(r, option.split).map(({ room, nights }) => (
          <div key={room.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0" }}>
            <img src={room.images[0]} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 600, color: C.head, lineHeight: "18px" }}>{room.name}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.sub, flexShrink: 0 }}>{nights}N</span>
          </div>
        ))}
        {!p.priced && (
          <p style={{ margin: "6px 0 0", display: "flex", gap: 6, fontSize: 12, color: C.wText, lineHeight: "17px" }}>
            <Clock size={13} style={{ flexShrink: 0, marginTop: 2 }} />
            {p.requested ? "Price requested. Your consultant will share it within 2 hours." : "This split is priced on request."}
          </p>
        )}
      </div>

      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 0", padding: "10px 12px 11px", borderTop: `1px solid ${C.div}` }}>
        <span style={{ flex: 1, minWidth: 0, fontSize: option.total != null ? 17 : 14.5, fontWeight: 800, color: option.total != null ? C.head : C.wText }}>
          {option.total != null ? fmtINR(option.total) : "On request"}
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
