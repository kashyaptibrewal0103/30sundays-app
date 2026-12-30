import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { Star, ChevronUp, ChevronDown, UtensilsCrossed, ArrowLeftRight, Sparkles, Check, BedDouble, Users, CalendarDays } from "lucide-react";
import { C, allItineraries } from "../data";
import { stayHotels, stayPlan, getStayInfo, formatHotelPrice } from "../data/hotelData";
import { isLeadDest } from "../data/japanSingapore";
import { getMauritiusHotel } from "../data/mauritiusData";
import { useDeals, computePrice } from "../data/deals";
import { useWishlist } from "../data/wishlist";
import InclusionsSection from "../components/InclusionsSection";
import HotelV3 from "../components/hotel_v3/HotelV3";
import { detailFromHotel, toRooms } from "../data/hotelDetailAdapter";
import { tripRooms, roomsLabel, guestsLabel, stayUnit, hotelStays, chosenStay } from "../data/rooms";
import { GroupRoomsSection, RoomBreakupSheet, roomsNote } from "../components/GroupRooms";
import SelfBookSheet, { markSelfBooked, clearSelfBooked } from "../components/SelfBookSheet";
import { BookedChip, VoucherLink } from "../components/PartialBooking";

export default function HotelPDP({ setSelectedHotels }) {
  const { itineraryId, stayIndex, hotelId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const currentHotelId = params.get("current");
  const dealId = params.get("dealId");
  const versionId = params.get("versionId");
  // ─── Somebody else's hotel ───
  //
  // Opened from a trip being read, this page is the hotel and nothing else:
  // no room to pick, no room prices, no change, no upgrade, no replace bar.
  // Everything that would alter a stay belongs to the person who owns the
  // trip, and a reader does not.
  // The same goes for a plan our travel team made (Japan, Singapore, Mauritius,
  // New Zealand): the customer reads it, the consultant changes it.
  const readOnly = params.get("view") === "1" || isLeadDest(itinerary?.dest);
  // A hotel already booked on a partly booked trip: read-only, with its voucher.
  const booked = params.get("booked") === "1";
  const dealsCtx = useDeals();
  const wishlist = useWishlist();
  const [showCurrentDetails, setShowCurrentDetails] = useState(false); // expand current-hotel in the bar
  // open=confirm opens the replace confirmation straight away (walkthrough links).
  const [confirmReplace, setConfirmReplace] = useState(params.get("open") === "confirm"); // warning popup
  const [showUpgrade, setShowUpgrade] = useState(false); // upgrade details sheet
  const [confirmUpgrade, setConfirmUpgrade] = useState(false); // upgrade confirmation
  const [showBreakup, setShowBreakup] = useState(params.get("open") === "breakup"); // who is in which room
  const [confirmSelf, setConfirmSelf] = useState(false); // "I'll book this stay myself"

  const itinerary = allItineraries.find(i => i.id === Number(itineraryId)) || dealsCtx.findCustomItinerary(Number(itineraryId), versionId);
  const stayInfo = itinerary ? getStayInfo(itinerary, Number(stayIndex)) : null;

  const hotels = itinerary && stayInfo
    ? stayHotels(itinerary, Number(stayIndex))
    : [];
  const hotel = hotels.find(h => h.id === decodeURIComponent(hotelId));

  const isCurrentHotel = hotel?.id === currentHotelId;

  const currentHotel = currentHotelId ? hotels.find(h => h.id === currentHotelId) : null;

  // ─── Rooms ───
  // What this hotel can give the party: one room for a couple, a set of rooms
  // for a group, of one type or two. A set is picked, priced and saved whole,
  // so `current` and `selected` below are sets, and a couple's is one room.
  const tripVersion = dealId && versionId ? dealsCtx.getVersion(dealId, versionId) : null;
  const { party, travellers, group } = tripRooms(itinerary, {
    travelDates: tripVersion?.customizations?.travelDates, inDeal: !!tripVersion,
  });
  const stays = hotelStays(hotel, party);
  // The rooms on the trip are the ones the trip saved, when it saved some.
  // Older links carry no room, and those fall back to our pick.
  const roomParam = params.get("room");
  const plan = stayInfo
    ? stayPlan(itinerary, Number(stayIndex), party, {
      hotelId: currentHotelId || undefined,
      stayId: tripVersion?.customizations?.selectedHotels?.[stayIndex]?.roomId || roomParam,
    })
    : null;
  const current = currentHotel ? plan?.stay : null;

  // room: a room to open straight away, from the room upgrade under the
  // trip's hotels. It starts picked, with its details open.
  // sheet=1 opens the details of the room on the trip (walkthrough links).
  const openRoomId = roomParam || (params.get("sheet") === "1" ? (current?.id || hotel?.rooms?.[0]?.id) : null);
  // pick=N starts with the Nth room type chosen (walkthrough links).
  const pickN = Number(params.get("pick")) || 0;
  const [selectedRoomId, setSelectedRoomId] = useState(() => {
    if (pickN && stays?.options[pickN - 1]) return stays.options[pickN - 1].id;
    if (openRoomId && stays?.options.some((s) => s.id === openRoomId)) return openRoomId;
    if (isCurrentHotel && current) return current.id;
    return stays?.best.id || null;
  });

  // at=rooms opens the page already scrolled to that section (walkthrough links).
  const jumpRef = useRef(null);
  const at = params.get("at");
  useEffect(() => {
    if (!at) return undefined;
    const t = setTimeout(() => jumpRef.current?.(at), 450);
    return () => clearTimeout(t);
  }, [at]);

  if (!itinerary || !stayInfo || !hotel || !stays) {
    return <div style={{ padding: 40, textAlign: "center", color: C.sub }}>Hotel not found</div>;
  }

  const nights = stayInfo.nights;
  const selected = chosenStay(stays, selectedRoomId);
  const many = selected.count > 1;
  const unit = many ? stayUnit(selected.count, nights) : `${nights} night${nights > 1 ? "s" : ""}`;
  // Said when this hotel cannot do the number of rooms they asked for.
  const note = roomsNote({ stays, party, city: stayInfo.city, cityFits: plan?.cityFits });

  // The heart over the photos. Hotels are regenerated for every set of dates
  // and their ids are positional, so the wishlist keys them by name, filed
  // under the trip's destination with the stay's town alongside.
  const wishDest = itinerary.dest;
  const isWished = wishlist.isSaved("hotel", wishDest, hotel.name);
  const toggleWish = () => wishlist.toggle("hotel", wishDest, hotel.name, {
    name: hotel.name,
    img: hotel.images?.[0]?.url,
    sub: `${stayInfo.city} · ${hotel.stars}-star`,
    city: stayInfo.city,
    stars: hotel.stars,
    score: hotel.bookingScore,
  });
  const isSameAsCurrent = isCurrentHotel && selected.id === current?.id;
  // Your own hotel, opened from your own trip: the page leads with your room
  // and keeps Change hotel on screen the whole way down.
  const ownStay = isCurrentHotel && !readOnly;

  const newStayTotal = selected.pricePerNight * nights;
  const oldStayTotal = (current?.pricePerNight || 0) * nights;
  const stayDelta = current ? newStayTotal - oldStayTotal : 0;
  // The rooms the trip price was built with.
  const basePrice = plan?.base.pricePerNight || current?.pricePerNight || selected.pricePerNight;

  const hotelsQS = `?current=${encodeURIComponent(currentHotelId || "")}${dealId && versionId ? `&dealId=${dealId}&versionId=${versionId}` : ""}${readOnly ? "&view=1" : ""}`;

  // Back goes back. It used to always push the alternatives list, so opening
  // this from the itinerary and pressing back landed you in a list you never
  // asked for, and that list's own back button came straight here again: a
  // loop with no way out.
  //
  // A link opened cold has nothing behind it, so that one goes up to the trip
  // rather than across to the list, which is what made the loop in the first
  // place.
  const upToTrip = `/itinerary/${itineraryId}${dealId && versionId ? `?dealId=${dealId}&versionId=${versionId}` : ""}`;
  const goBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate(upToTrip, { replace: true });
  };

  // The single upgrade offered on this stay: the cheapest 5-star option in the
  // same city that isn't the hotel already shown. Only when viewing your own
  // (sub-5-star) hotel. No "upgrade all" here — this is one stay only.
  const upgrade = isCurrentHotel && current && hotel.stars < 5
    ? hotels.filter((h) => h.id !== hotel.id && h.stars >= 5)
      .map((h) => ({ hotel: h, stays: hotelStays(h, party) }))
      .filter((x) => x.stays && x.stays.best.pricePerNight > current.pricePerNight)
      .sort((a, b) => Number(b.stays.fits) - Number(a.stays.fits) || a.stays.best.pricePerNight - b.stays.best.pricePerNight)[0] || null
    : null;
  const upgradeHotel = upgrade?.hotel || null;
  const upgradeStay = upgrade?.stays.best || null;
  const upgradeTotal = upgradeStay ? upgradeStay.pricePerNight * nights : 0;
  const upgradeDelta = upgradeStay ? upgradeTotal - oldStayTotal : 0;
  const upgradeUnit = upgradeStay?.count > 1 ? stayUnit(upgradeStay.count, nights) : `${nights} night${nights > 1 ? "s" : ""}`;
  // Hotel names come from a destination-wide pool, so some carry another city
  // (e.g. "Pan Pacific Hanoi" on a Hoi An stay). Drop a trailing city word so
  // the upgrade reads for the stay the user is on.
  const stripCity = (name) => (name || "").replace(/\s+(Hanoi|Ha Long|Hoi An|Da Nang|Bangkok|Phuket|Krabi|Chiang Mai|Bali|Ubud|Seminyak|Canggu|Sanur|Nusa Dua)$/i, "").trim();
  const upgradeName = stripCity(upgradeHotel?.name);

  // Write a chosen hotel+room onto the copy (create one if needed) + return.
  // Shared by the room-replace flow and the upgrade flow, so both land in the
  // deal's selectedHotels and surface in the itinerary's "changes" bar.
  const applyStay = (h, set, nameOverride) => {
    const nm = nameOverride || h.name;
    const stay = {
      hotelId: h.id, hotelName: nm,
      roomId: set.id, roomName: set.label, mealPlan: set.mealPlan,
      image: h.images[0].url, stars: h.stars, bookingScore: h.bookingScore,
      neighbourhood: h.neighbourhood, pricePerNight: set.pricePerNight, nights,
      rooms: set.count,
      // The trip is priced per person, so the difference is kept per person:
      // all the rooms, all the nights, shared across everyone travelling.
      priceDelta: Math.round(((set.pricePerNight - basePrice) * nights) / Math.max(1, travellers)),
    };
    clearSelfBooked(setSelectedHotels, itineraryId, stayIndex);
    let did = dealId, vid = versionId;
    if (dealId && versionId) {
      const v = dealsCtx.getVersion(dealId, versionId);
      const cust = v?.customizations || {};
      const nextHotels = { ...(cust.selectedHotels || {}), [stayIndex]: stay };
      dealsCtx.updateDraft(dealId, versionId, {
        customizations: { ...cust, selectedHotels: nextHotels },
        indicativePrice: computePrice(itinerary.price, cust.selectedDayOptions, nextHotels),
      });
    } else {
      const created = dealsCtx.createDeal({
        itineraryId: itinerary.id, dest: itinerary.dest,
        title: itinerary.route?.map(r => r.city).join(" · ") || `${itinerary.dest} trip`, img: itinerary.img,
        createdBy: "customer",
        customizations: { selectedDayOptions: {}, selectedHotels: { [stayIndex]: stay }, travelDates: null },
        indicativePrice: computePrice(itinerary.price, {}, { [stayIndex]: stay }),
      });
      did = created.dealId; vid = created.versionId;
    }
    navigate(`/itinerary/${itinerary.id}?dealId=${did}&versionId=${vid}&toast=hotel&h=${encodeURIComponent(nm)}`);
  };
  const doReplace = () => applyStay(hotel, selected);
  const doUpgrade = () => { if (upgradeHotel && upgradeStay) applyStay(upgradeHotel, upgradeStay, upgradeName); };
  const bookStayMyself = () => { markSelfBooked(setSelectedHotels, itineraryId, stayIndex); navigate(upToTrip); };

  // ─── The stay, in three facts ───
  // When, how many rooms, and who. Rooms sit in the middle in ink, because
  // for any party bigger than two it is the fact they came to check. Under
  // them, who goes in which room, when there is more than one.
  const stayNode = (
    <div data-testid="stay-summary" style={{ margin: "16px 16px 0", borderRadius: 16, border: `1px solid ${C.div}`, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", overflow: "hidden" }}>
      <div style={{ display: "flex" }}>
        {[
          { Icon: CalendarDays, k: `${stayInfo.nights} ${stayInfo.nights === 1 ? "night" : "nights"}`, v: `${stayInfo.checkIn} – ${stayInfo.checkOut}` },
          { Icon: BedDouble, k: roomsLabel(selected.count), v: many ? selected.label : selected.groups[0].room.name, testid: "stay-rooms-count", strong: true },
          { Icon: Users, k: `${travellers} ${travellers === 1 ? "traveller" : "travellers"}`, v: guestsLabel(party) },
        ].map((f, i) => (
          <div key={f.k} data-testid={f.testid} style={{ flex: 1, minWidth: 0, padding: "11px 10px 10px 12px", borderLeft: i ? `1px solid ${C.div}` : "none" }}>
            <f.Icon size={15} color={f.strong && many ? "#FD014F" : C.sub} />
            <p style={{ margin: "5px 0 0", fontSize: 13, fontWeight: 700, color: "#181E4C", whiteSpace: "nowrap" }}>{f.k}</p>
            <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.sub, lineHeight: "15px" }}>{f.v}</p>
          </div>
        ))}
      </div>
      {group && (
        <button data-testid="stay-room-split" onClick={() => setShowBreakup(true)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", border: "none", borderTop: `1px solid ${C.div}`, background: C.white, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
          <span style={{ flex: 1, minWidth: 0, fontSize: 12, color: C.sub, lineHeight: "17px" }}>
            {selected.rooms.map((r, i) => (
              <span key={r.no} style={{ whiteSpace: "nowrap" }}>
                {i ? "  ·  " : ""}<b style={{ color: C.head, fontWeight: 600 }}>Room {r.no}:</b> {guestsLabel(r)}
              </span>
            ))}
          </span>
          <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 700, color: "#FD014F" }}>Room breakup</span>
        </button>
      )}
      <p style={{ margin: 0, padding: "8px 12px 10px", borderTop: `1px solid ${C.div}`, fontSize: 12, color: C.sub }}>
        Check-in: {hotel.checkInTime} &bull; Check-out: {hotel.checkOutTime}
      </p>
    </div>
  );

  // "Change hotel" ingress + a "View hotel upgrade" ingress just below it,
  // shown right after the Select room section when the user is viewing their
  // own hotel. Change hotel opens the alternatives list; View upgrade opens the
  // single 5-star upgrade for this stay.
  // Change hotel itself lives in the bar at the bottom, always in reach, so
  // only the upgrade is left here.
  const goChangeHotel = () => navigate(`/hotels/${itineraryId}/${stayIndex}${hotelsQS}`);
  const changeHotelNode = ownStay && upgradeHotel ? (
    <div style={{ margin: "16px 16px 0" }}>
      {upgradeHotel && (
        <div
          onClick={() => setShowUpgrade(true)}
          style={{ display: "flex", alignItems: "center", gap: 11, padding: "12px 14px", borderRadius: 12, border: "1px solid #F5D98B", background: "linear-gradient(135deg, #FFFBEF 0%, #FDF3D6 100%)", cursor: "pointer" }}
        >
          <span style={{ width: 34, height: 34, borderRadius: 10, background: "#FBE7B8", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Sparkles size={16} color="#B8860B" />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: C.head, display: "flex", alignItems: "center", gap: 3 }}>
              Upgrade to 5<Star size={10} fill="#F5A623" stroke="#F5A623" strokeWidth={1.5} /> hotel
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {upgradeName} · <span style={{ color: "#B8860B", fontWeight: 600 }}>+₹{formatHotelPrice(upgradeDelta)}</span>
            </p>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "#B8860B", whiteSpace: "nowrap", flexShrink: 0 }}>View upgrade</span>
        </div>
      )}
    </div>
  ) : null;

  // Sticky replace bar.
  const bottomBar = (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "10px 16px 14px", background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 26%)" }}>
      <div style={{ background: C.white, border: `1px solid ${C.div}`, borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.12)", overflow: "hidden" }}>
        {showCurrentDetails && currentHotel && (
          <div style={{ display: "flex", gap: 12, padding: "12px 14px 0" }}>
            <div style={{ width: 64, height: 64, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
              <img src={currentHotel.images[0].url} alt={currentHotel.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#181E4C", margin: "0 0 2px" }}>{currentHotel.name}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                <div style={{ display: "flex", gap: 1 }}>
                  {Array.from({ length: currentHotel.stars }).map((_, s) => <Star key={s} size={12} fill="#FBBC05" color="#FBBC05" strokeWidth={0} />)}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: C.sub }}>· {currentHotel.bookingScore} Rated</span>
              </div>
              <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>{current?.label}{current?.mealPlan ? ` · ${current.mealPlan}` : ""}</p>
            </div>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: showCurrentDetails && currentHotel ? "10px 14px 12px" : "12px 14px" }}>
          <button onClick={() => setShowCurrentDetails(s => !s)} disabled={!currentHotel} style={{ flex: 1, minWidth: 0, textAlign: "left", background: "none", border: "none", padding: 0, cursor: currentHotel ? "pointer" : "default", fontFamily: "inherit" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ fontSize: 11, color: C.sub }}>{currentHotel ? "Replacing" : "Adding to your trip"}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: C.head, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
                {isCurrentHotel ? (current?.label || "current room") : (currentHotel ? currentHotel.name : "")}
              </span>
              {currentHotel && (showCurrentDetails ? <ChevronDown size={14} color={C.sub} style={{ flexShrink: 0 }} /> : <ChevronUp size={14} color={C.sub} style={{ flexShrink: 0 }} />)}
            </div>
            <p style={{ margin: "2px 0 0", display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
              {currentHotel && stayDelta !== 0 && (
                <span style={{ fontSize: 12, color: C.inact, textDecoration: "line-through" }}>₹{formatHotelPrice(oldStayTotal)}</span>
              )}
              <span style={{ fontSize: 15, fontWeight: 700, color: C.head }}>₹{formatHotelPrice(newStayTotal)}</span>
              {stayDelta !== 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, color: C.sub }}>{stayDelta > 0 ? "+" : "−"}₹{formatHotelPrice(Math.abs(stayDelta))}</span>
              )}
              {!many && <span style={{ fontSize: 11, fontWeight: 400, color: C.sub }}>· {unit}</span>}
            </p>
            {/* More than one room: what the price is for gets a line of its
                own, so it is never cut off beside the amount. */}
            {many && <p data-testid="bar-unit" style={{ margin: "1px 0 0", fontSize: 11, fontWeight: 600, color: C.head }}>for {unit}</p>}
          </button>
          <button onClick={() => setConfirmReplace(true)} style={{ flexShrink: 0, padding: "11px 18px", height: 44, borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            {isCurrentHotel ? (many ? "Replace rooms" : "Replace room") : currentHotel ? "Replace hotel" : "Add hotel"}
          </button>
        </div>
      </div>
    </div>
  );

  // The bar on your own hotel, while your room is still the one picked: one
  // button, Change hotel, always in reach. Pick another room and the usual
  // replace bar takes its place.
  const ownBar = (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "10px 16px 14px", background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 26%)" }}>
      <div data-testid="own-hotel-bar" style={{ background: C.white, border: `1px solid ${C.div}`, borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.12)", padding: "12px 14px" }}>
        <button
          data-testid="change-hotel-bar"
          onClick={goChangeHotel}
          style={{ width: "100%", height: 46, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
        >
          <ArrowLeftRight size={15} /> Change hotel
        </button>
        {/* Only here, on the hotel the trip already has. A hotel opened from
            the change list is being considered, not dropped. */}
        <button
          data-testid="self-book-bar"
          onClick={() => setConfirmSelf(true)}
          style={{ width: "100%", padding: "11px 0 1px", border: "none", background: "none", color: C.head, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
        >
          I'll book it myself
        </button>
      </div>
    </div>
  );

  // Booked: no change, the reason, and the voucher.
  const bookedBar = (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "10px 16px 14px", background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 26%)" }}>
      <div data-testid="booked-hotel-bar" style={{ background: C.white, border: `1px solid ${C.div}`, borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.12)", padding: "12px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <BookedChip tip="This hotel can't be changed because we have already booked it. To change it, talk to your consultant; the hotel may charge for it." />
          <span style={{ fontSize: 12, color: C.sub, lineHeight: "16px" }}>We have booked this hotel for you.</span>
        </div>
        <VoucherLink block />
      </div>
    </div>
  );

  // Replace-hotel confirmation + upgrade sheet + upgrade confirmation.
  const overlay = (
    <>
    {confirmSelf && <SelfBookSheet city={stayInfo.city} onClose={() => setConfirmSelf(false)} onConfirm={bookStayMyself} />}
    {confirmReplace && (
    <div style={{ position: "absolute", inset: 0, zIndex: 120, display: "flex", alignItems: "flex-end" }}>
      <div onClick={() => setConfirmReplace(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 8px" }}>{isCurrentHotel ? (many ? "Replace your rooms?" : "Replace your room?") : currentHotel ? "Replace your hotel?" : "Add this hotel?"}</h3>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 16px", lineHeight: "19px" }}>
          {isCurrentHotel
            ? <>You're changing {many ? "your rooms" : "your room"} at <b style={{ color: C.head }}>{hotel.name}</b> from <b style={{ color: C.head }}>{current?.label}</b> to <b style={{ color: C.head }}>{selected.label}</b>.</>
            : currentHotel
              ? <>You're swapping <b style={{ color: C.head }}>{currentHotel.name}</b> for <b style={{ color: C.head }}>{hotel.name}</b> ({selected.label}).</>
              : <>We'll book <b style={{ color: C.head }}>{hotel.name}</b> ({selected.label}) for your {stayInfo.city} stay, and add its cost to your trip total.</>}
        </p>
        <div style={{ padding: "12px 14px", borderRadius: 12, background: C.bg, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: C.sub }}>This stay · {unit}</span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              {currentHotel && stayDelta !== 0 && <span style={{ fontSize: 13, color: C.inact, textDecoration: "line-through" }}>₹{formatHotelPrice(oldStayTotal)}</span>}
              <span style={{ fontSize: 18, fontWeight: 800, color: C.head }}>₹{formatHotelPrice(newStayTotal)}</span>
            </span>
          </div>
          {stayDelta !== 0 && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: C.sub }}>
                {stayDelta > 0 ? `+₹${formatHotelPrice(stayDelta)} on your trip` : `You save ₹${formatHotelPrice(Math.abs(stayDelta))}`}
              </span>
            </div>
          )}
        </div>
        <button onClick={doReplace} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
          {isCurrentHotel ? (many ? "Replace rooms" : "Replace room") : currentHotel ? "Replace hotel" : "Add hotel"}
        </button>
        <button onClick={() => setConfirmReplace(false)} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Go back
        </button>
      </div>
    </div>
    )}

    {showUpgrade && upgradeHotel && (
    <div style={{ position: "absolute", inset: 0, zIndex: 120, display: "flex", alignItems: "flex-end" }}>
      <div onClick={() => setShowUpgrade(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "18px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 14px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 4px", display: "flex", alignItems: "center", gap: 4 }}>
          Upgrade this stay to 5<Star size={14} fill="#F5A623" stroke="#F5A623" strokeWidth={1.5} />
        </h3>
        <p style={{ fontSize: 12.5, color: C.sub, margin: "0 0 14px" }}>A step up for your {stayInfo.city} stay.</p>
        <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          <img src={upgradeHotel.images[0].url} alt={upgradeHotel.name} style={{ width: 92, height: 92, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.head }}>{upgradeName}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 4, margin: "3px 0" }}>
              <div style={{ display: "flex", gap: 1 }}>
                {Array.from({ length: upgradeHotel.stars }).map((_, s) => <Star key={s} size={11} fill="#FBBC05" color="#FBBC05" strokeWidth={0} />)}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.sub }}>· {upgradeHotel.bookingScore} Rated</span>
            </div>
            <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>{upgradeStay.label}{upgradeStay.mealPlan ? ` · ${upgradeStay.mealPlan}` : ""}</p>
          </div>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: 12, background: C.bg, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: C.sub }}>This stay · {upgradeUnit}</span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 13, color: C.inact, textDecoration: "line-through" }}>₹{formatHotelPrice(oldStayTotal)}</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: C.head }}>₹{formatHotelPrice(upgradeTotal)}</span>
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "#B8860B" }}>+₹{formatHotelPrice(upgradeDelta)} on your trip</span>
          </div>
        </div>
        <button onClick={() => { setShowUpgrade(false); setConfirmUpgrade(true); }} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
          Upgrade · +₹{formatHotelPrice(upgradeDelta)}
        </button>
        <button onClick={() => setShowUpgrade(false)} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Maybe later
        </button>
      </div>
    </div>
    )}

    {confirmUpgrade && upgradeHotel && (
    <div style={{ position: "absolute", inset: 0, zIndex: 121, display: "flex", alignItems: "flex-end" }}>
      <div onClick={() => setConfirmUpgrade(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 8px" }}>Upgrade your stay?</h3>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 16px", lineHeight: "19px" }}>
          You're upgrading <b style={{ color: C.head }}>{hotel.name}</b> to <b style={{ color: C.head }}>{upgradeName}</b> (5★) for your {stayInfo.city} stay.
        </p>
        <div style={{ padding: "12px 14px", borderRadius: 12, background: C.bg, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: C.sub }}>This stay · {upgradeUnit}</span>
            <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 13, color: C.inact, textDecoration: "line-through" }}>₹{formatHotelPrice(oldStayTotal)}</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: C.head }}>₹{formatHotelPrice(upgradeTotal)}</span>
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "#B8860B" }}>+₹{formatHotelPrice(upgradeDelta)} on your trip</span>
          </div>
        </div>
        <button onClick={doUpgrade} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
          Confirm upgrade
        </button>
        <button onClick={() => setConfirmUpgrade(false)} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Go back
        </button>
      </div>
    </div>
    )}
    </>
  );

  // Mauritius stays carry honeymoon perks / value add-ons; show them here too.
  const mauStay = itinerary.dest === "Mauritius" ? getMauritiusHotel(itinerary.id, Number(stayIndex), stayInfo.city) : null;
  const inclusions = mauStay?.inclusions && (mauStay.inclusions.honeymoon?.length || mauStay.inclusions.valueAdds?.length) ? mauStay.inclusions : null;

  // Similar hotels, from the city's own list rather than a borrowed one: the
  // six closest in price to what is on screen, each opening its own page.
  const similar = hotels
    .filter((x) => x.id !== hotel.id && hotelStays(x, party))
    .map((x) => ({
      id: x.id,
      name: x.name,
      stars: x.stars,
      score: x.bookingScore,
      source: "booking",
      area: x.neighbourhood,
      delta: ((hotelStays(x, party)?.best.pricePerNight || 0) - selected.pricePerNight) * nights,
      image: x.images[0].url,
      why: `${x.neighbourhood} · ${x.distanceFromCenter} km from the centre`,
    }))
    .sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta))
    .slice(0, 6);

  // The record the screen reads: this hotel's own identity, photos, rooms and
  // prices, over the one hotel written out in full.
  const detail = detailFromHotel(hotel, {
    nights,
    similar,
    total: newStayTotal,
    currentStay: current ? {
      name: currentHotel.name,
      stars: currentHotel.stars,
      score: currentHotel.bookingScore,
      room: current.label,
      mealPlan: current.mealPlan,
      image: currentHotel.images[0].url,
      total: oldStayTotal,
    } : undefined,
  });

  // ─── One room, because one room is what the trip is on ───
  //
  // The full list is a chooser, and the price on this trip was struck against
  // one of them. A reader seeing three rooms at three prices would be reading
  // a menu for a meal that has already been ordered.
  const shown = readOnly && detail.rooms?.length > 1
    ? { ...detail, rooms: [detail.rooms.find((r) => r.id === selectedRoomId) || detail.rooms[0]] }
    : detail;

  return (
    <HotelV3
      hotel={shown}
      onBack={goBack}
      selectedRoomId={readOnly ? null : selectedRoomId}
      openRoomId={readOnly ? null : openRoomId}
      onPickRoom={readOnly ? undefined : (room) => setSelectedRoomId(room.id)}
      readOnly={readOnly}
      roomsTitle={readOnly ? "The room on this trip" : undefined}
      roomsNode={group ? (
        <GroupRoomsSection
          stays={stays}
          mine={ownStay ? current : null}
          selected={selected}
          onSelect={(s) => setSelectedRoomId(s.id)}
          nights={nights}
          party={party}
          note={note}
          stayKey={`${itinerary.id}-${stayIndex}`}
          readOnly={readOnly}
          toRoom={(r) => toRooms({ ...hotel, rooms: [{ ...r, sleeps: r.maxAdults }] }, nights)[0]}
        />
      ) : undefined}
      jumpRef={jumpRef}
      currentRoomId={ownStay ? current?.id : undefined}
      onOpenSimilar={(h) => navigate(`/hotel-detail/${itineraryId}/${stayIndex}/${encodeURIComponent(h.id)}${hotelsQS}`)}
      nights={nights}
      stay={stayNode}
      extras={(
        <>
          {changeHotelNode}
          <InclusionsSection inclusions={inclusions} />
        </>
      )}
      bottomBar={booked ? bookedBar : readOnly ? null : ownStay && isSameAsCurrent ? ownBar : bottomBar}
      overlay={(
        <>
          {!readOnly && overlay}
          <RoomBreakupSheet
            open={showBreakup && group}
            hotelName={hotel.name}
            stay={selected}
            nights={nights}
            prices={!readOnly}
            delta={current ? stayDelta : null}
            onClose={() => setShowBreakup(false)}
          />
        </>
      )}
      saved={isWished}
      onSave={toggleWish}
    />
  );
}
