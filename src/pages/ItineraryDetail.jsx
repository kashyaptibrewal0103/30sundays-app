import { Fragment, useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Play, MapPin, Star, Plane, ChevronDown, ChevronUp, X as XIcon, ArrowLeftRight, RefreshCw, Calendar, Users, Zap, Sparkles, ChevronRight, SlidersHorizontal, Search, Download, Check, Plus, Minus, Pencil, MoreHorizontal, AlertTriangle, Phone, Info, HelpCircle, ArrowDownUp, ThumbsUp } from "lucide-react";
import { C, allItineraries, destData, reviews, getCustomerPhotos, customerPhotos, couplesCount, couplePhotoNames, photoTags } from "../data";
import { getFlightLegs, generateFlightsForRoute, airports, formatPrice, legDateLabel } from "../data/flightData";
import { FlightsSection, FlightChooser, FlightDetailSheet, CitySheet, LegsSheet, useTripFlights, resolveTrip, materialize, recheck, flightChanges, fetchFails } from "../components/flights/TripFlights";
import { generateDayOptions, getAllDayCombinations, cityVibes } from "../data/dayOptions";
import { Camera, Volume2, VolumeX, FileText, ChevronLeft, Compass, Route, BedDouble, Headphones, Map as MapIcon, IndianRupee, Moon, Car, Baby, User } from "lucide-react";
import ChangeDayScreen from "./ChangeDayScreen";
import SaveHeart from "../components/SaveHeart";
import MissedPicksNote, { NOTE_VARIANTS } from "../components/MissedPicksNote";
import { useWishlist } from "../data/wishlist";
import { toDayOptions, optionScoring } from "../data/dayOptionShape";
import HotelUpgradeDrawer from "../components/HotelUpgradeDrawer";
import ConsultantCard from "../components/ConsultantCard";
import ConsultantSection from "../components/ConsultantSection";
import CopyTripScreen from "../components/CopyTripScreen";
import { getConsultant } from "../data/consultants";
import JourneyMap from "../components/JourneyMap";
import ItineraryMapScreen from "../components/ItineraryMapScreen";
import WatchTeaser from "../components/WatchTeaser";
import DayScoringRow from "../components/DayScoringRow";
import DayScoringModal from "../components/DayScoringModal";
import { getDayScore } from "../data/dayScoring";
import { videosForDest } from "../data/watchData";
import { isLeadDest, actPhoto } from "../data/japanSingapore";
import { getDayScoring, getDayTours, getAllDaysScoring } from "../data/dayScoring";
import { getTourRating, RATING_META } from "../data/tourRatings";
import { getDayRating, tourKeysForDay } from "../data/dayRatings";
import { DayRatingPill, DayRatingRow } from "../components/DayRating";
import GlanceDayCard from "../components/GlanceDayCard";
import PopularActivities, { DayPickSheet } from "../components/PopularActivities";
import BetterTrip from "../components/BetterTrip";
import { DayScoreRow, DayScoreModal } from "../components/DayScoring";
import ItineraryScoreboard from "../components/ItineraryScoreboard";
import SpotlightTour from "../components/SpotlightTour";
import LoginV2 from "./LoginV2";
import { usePlanTogether } from "../components/PlanTogether";
import { usePartial, BookedChip, VoucherLink } from "../components/PartialBooking";
import { partialOf } from "../data/partial";
import SectionNav from "../components/SectionNav";
import RouteChooser from "../components/route/RouteChooser";
import DateRange from "../components/wizard/DateRange";
import { buildDayMeta, routeNights, respread, destMeta, synthesizeItinerary } from "../data/buildData";
import { hop } from "../data/routeBuilder";
import SaveVersionNote from "../components/SaveVersionNote";
import BuildingScreen from "../components/BuildingScreen";
import TripChangeReview from "../components/TripChangeReview";
import { LeisureCard, LeisureStrip, ExploreIdeas } from "../components/DayWiseExtras";
import { ActivityDetailScroll } from "./ActivityDetail";
import { DayMediaDetail } from "./DayDetailImmersive";
import { toMediaDays } from "../data/dayMediaShape";
import { buildActivityDetail } from "../data/activityData";
import { getMauritiusHotel } from "../data/mauritiusData";
import { stayHotels, stayPlan, stayCard } from "../data/hotelData";
import { tripRooms, roomsLabel, listOf } from "../data/rooms";
import { markSelfBooked } from "../components/SelfBookSheet";
import { RoomsLine, RoomsNote, roomsNote } from "../components/GroupRooms";
import { copyOf } from "../data/copyTrip";
import { BOOKED_TRIPS } from "../data/bookedTrips";
import InclusionsDrawer from "../components/InclusionsDrawer";
import HotelStayCard from "../components/HotelStayCard";

const PREBOOKING_CONSULTANTS = [
  { name: "Riya Shah", phone: "+919876500011" },
  { name: "Aarav Mehta", phone: "+919876500022" },
  { name: "Kabir Iyer", phone: "+919876500033" },
  { name: "Sana Kapoor", phone: "+919876500044" },
];
import { getUpgradeInfo } from "../data/upgradeData";
import { useDeals, computePrice, effectiveStatus, isExpired, QUOTE_VALID_DAYS, STATUS_LABEL, versionLabel } from "../data/deals";
import { runLiveCheck, stayState } from "../data/liveCheck";
import { useCoverage, CoverageLine, CoverageSheet } from "../components/wishlist/WishlistCoverage";

// The "People like you also chose" activity row after each town's days. Off
// on every itinerary for now (user, 2026-11-04); flip to bring it back.
const SHOW_POPULAR_ACTIVITIES = false;

const Divider = () => <div style={{ height: 6, background: "#F5F5F5", margin: "20px 0" }} />;

// Rotating reassurance copy shown in the bottom bar while we fetch live pricing.
const FETCH_MSGS = [
  "Pulling live rates from our partners…",
  "Finding you the best price…",
  "Almost there, locking it in…",
];

// Expand each city stay into individual days for video section + tabs
function getDayActivities(it) {
  const destImgs = destData[it.dest];
  const actImgs = destImgs?.actImgs || [];
  const expanded = [];
  let dayNum = 1;
  it.days.forEach((stay, si) => {
    const actNames = stay.sub.split(" · ");
    for (let d = 0; d < stay.n; d++) {
      const activities = actNames.map((name, ai) => ({
        name,
        img: actPhoto(name) || actImgs[(si * 3 + ai + d) % (actImgs.length || 1)] || it.img,
      }));
      expanded.push({ city: stay.city, n: 1, sub: stay.sub, activities, dayNum, ...(it.dayMeta?.[dayNum] || {}) });
      dayNum++;
    }
  });
  return expanded;
}


function getHotels(it) {
  return it.days.map((day, i) => {
    // Name, stars, score and photo come from the same place the hotel behind
    // the card does, so the card and the hotel page agree.
    const card = stayCard(it, i);
    const base = {
      city: day.city,
      dayRange: `Day ${it.days.slice(0, i).reduce((a, d) => a + d.n, 0) + 1}–${it.days.slice(0, i + 1).reduce((a, d) => a + d.n, 0)}`,
      name: card.name || `${day.city} Grand Resort`,
      type: "Deluxe Room · Breakfast included",
      stars: card.stars,
      rating: card.rating,
      img: card.img,
    };
    // Mauritius uses real hotels from the sheet, each carrying its inclusions
    // (honeymoon perks + value add-ons) surfaced in the accordion below.
    if (it.dest === "Mauritius") {
      const m = getMauritiusHotel(it.id, i, day.city);
      if (m) {
        return {
          ...base,
          name: m.name,
          stars: m.stars,
          img: m.img,
          inclusions: (m.inclusions && (m.inclusions.honeymoon?.length || m.inclusions.valueAdds?.length)) ? m.inclusions : null,
        };
      }
    }
    return base;
  });
}

// One flight row (Figma "Frame 2147227936"): dep block — duration/stops — arr block.
// dep/arr codes are the visual anchor (18px), date above (grey), time below.
function FlightLegRow({ f }) {
  const stopTxt = f.stops === 0 ? "Non-stop" : `${f.stops} stop${f.stops > 1 ? "s" : ""}`;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <span style={{ fontSize: 12, color: C.sub, lineHeight: "16px" }}>{f.date}</span>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.head, lineHeight: "24px" }}>{f.from}</span>
        <span style={{ fontSize: 12.5, color: C.head, lineHeight: "18px" }}>{f.dep}</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, minWidth: 0 }}>
        <span style={{ fontSize: 11.5, color: C.sub }}>{f.duration}</span>
        <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
          <div style={{ flex: 1, borderTop: `1px dashed ${C.div}` }} />
          <Plane size={16} color="#FDA201" style={{ transform: "rotate(45deg)", margin: "0 2px" }} />
          <div style={{ flex: 1, borderTop: `1px dashed ${C.div}` }} />
        </div>
        <span style={{ fontSize: 11.5, color: C.p600 }}>{stopTxt}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0 }}>
        <span style={{ fontSize: 12, color: C.sub, lineHeight: "16px" }}>{f.arrDate}</span>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.head, lineHeight: "24px" }}>{f.to}</span>
        <span style={{ fontSize: 12.5, color: C.head, lineHeight: "18px" }}>{f.arr}</span>
      </div>
    </div>
  );
}

// The screen's own table of contents. Everything above the day plan is the
// overview, so it has no anchor of its own: tapping it goes back to the top.
// ─── A route that does not fit ───
//
// Bali sells an eighteen night trip through ten towns. Written out that is 800
// pixels of text in a field with 284, so the old line showed Canggu, Ubud,
// Kintamani and half of Sidemen and said nothing about the other six at all.
//
// So it shows as many as fit and counts the rest, the way the booked cards on
// the home screen already do. How many fit is measured rather than capped at a
// guess: a cap of three turns a four city trip into "three and one more" when
// all four would have gone in, and the names are not the same length anyway.
// Nusa Penida is twice Amed.
//
// Measured on a canvas rather than by rendering and re-rendering until it
// stops overflowing: one pass, no layout thrash, and it can be redone the
// moment the real font lands, which matters because the fallback is narrower
// and would let one city too many through.
const cityFont = (size, weight) => `${weight} ${size}px Figtree, system-ui, sans-serif`;
// One space either side, not two. Two reads as airy on a line with room
// to spare and costs a city name on a line without it, and the city names
// are the whole reason the line is there.
const SEP = " \u00b7 ";

function fitCities(days, px, nights = true, size = 13, weight = 700) {
  const parts = days.map((d) => (nights ? `${d.city} ${d.n}N` : d.city));
  if (!parts.length) return "";
  if (!px) return parts.join(SEP);
  const cv = fitCities.cv || (fitCities.cv = document.createElement("canvas"));
  const ctx = cv.getContext("2d");
  ctx.font = cityFont(size, weight);
  for (let n = parts.length; n > 0; n -= 1) {
    const rest = parts.length - n;
    const label = parts.slice(0, n).join(SEP)
      + (rest ? `  +${rest} ${rest === 1 ? "city" : "cities"}` : "");
    if (ctx.measureText(label).width <= px) return label;
  }
  // Even one city will not go in. Say how many there are and leave it there.
  return `${parts.length} cities`;
}

function CityLine({ days, nights = true, size = 13, weight = 700, color = C.head }) {
  const box = useRef(null);
  const [px, setPx] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const read = () => setPx(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    document.fonts?.ready.then(read).catch(() => {});
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={box} style={{ flex: 1, minWidth: 0, display: "block", overflow: "hidden" }}>
      <span style={{ fontSize: size, fontWeight: weight, color, whiteSpace: "nowrap" }}>
        {fitCities(days, px, nights, size, weight)}
      </span>
    </span>
  );
}

// ─── Changing a trip without leaving it ───
//
// Every change used to hand the customer back to the five-step wizard, which
// is the right tool for building a trip and the wrong one for adjusting it:
// two more travellers meant walking the destination, the party, the dates, the
// route and the activities again, and the walk ended by regenerating the plan
// and throwing away every hotel and day swap made since.
//
// So the three facts are edited where they are read. Travellers and dates are
// a sheet each, because neither one changes what the trip is. Cities do change
// it, so they get their own screen rather than a row in a list beside two
// things that take ten seconds.
//
// Destination is not here at all. It is not a property of this itinerary, it
// is the itinerary's identity, and changing it wiped the plan and filed the
// result as a new version of a trip it had nothing to do with.

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayMonth = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// The shell every one of these sheets sits in.
function Sheet({ title, sub, onClose, children, frame }) {
  return (
    <div style={{ ...frame, zIndex: 160, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(24,29,39,0.45)" }} />
      <div style={{
        position: "relative", background: C.white, borderRadius: "20px 20px 0 0",
        padding: "16px 18px calc(18px + env(safe-area-inset-bottom))",
        animation: "sheetSlideUp 0.24s cubic-bezier(0.22,0.61,0.36,1)",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.head }}>{title}</p>
            {sub && <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.sub }}>{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" style={{ border: "none", background: "none", cursor: "pointer", padding: 2, flexShrink: 0 }}>
            <XIcon size={19} color={C.sub} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Travellers ───
//
// The screen that set them is gone with the control that opened it. Who is
// going is decided when the trip is enquired for and moved by the consultant,
// so on the itinerary it is a fact in the hero rather than a field. The
// wizard still asks the question, and its own screen is the one that asks it.


// ─── Travel dates ───
//
// The wizard's own calendar, opened as a screen of its own rather than as step
// three of five: the same months, the same season and weather on each one, the
// same footer, so a couple changing their dates is working the control they
// already worked once. There is no Continue, no progress bar and no way to end
// up somewhere else.
//
// It opens on the trip rather than on today, and it answers both questions the
// wizard answers: when the trip starts, and how long it runs. Tap a day to
// start again, tap a second to set the end, or drag either grip. A different
// length rebuilds the plan, which is handled on the way out.
function DateScreen({ dest, value, nights, minNights, onPick, onClose, frame }) {
  const [draft, setDraft] = useState(value ? new Date(value).toISOString() : null);
  const [len, setLen] = useState(nights);
  const picked = draft ? new Date(draft) : null;
  const ready = !!picked && !!len;

  return (
    <div style={{ ...frame, zIndex: 170, background: C.white, display: "flex", flexDirection: "column" }}>
      <div style={{
        flexShrink: 0, display: "flex", alignItems: "center", gap: 10,
        padding: "calc(12px + env(safe-area-inset-top)) 14px 10px",
        borderBottom: `1px solid ${C.div}`, background: C.white,
      }}>
        <button onClick={onClose} aria-label="Close" style={{
          width: 34, height: 34, borderRadius: "50%", border: `1px solid ${C.div}`, background: C.white,
          display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0,
        }}><XIcon size={17} color={C.head} /></button>
        {/* The wizard's own heading, at the wizard's own size. The nights and
            the dates they land on are already written into the calendar below,
            twice over, so nothing up here repeats them. */}
        <h1 style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 26, fontWeight: 800, color: C.head, letterSpacing: "-0.5px" }}>
          Select travel dates
        </h1>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        <DateRange
          dest={dest}
          minNights={minNights || nights}
          startDate={draft}
          setStartDate={setDraft}
          nights={len}
          setNights={setLen}
        />
      </div>

      <div style={{
        flexShrink: 0, borderTop: `1px solid ${C.div}`, background: C.white,
        padding: "10px 16px calc(12px + env(safe-area-inset-bottom))",
      }}>
        <button onClick={() => { onPick(iso(picked), len); onClose(); }} disabled={!ready} style={{
          width: "100%", padding: "13px 0", borderRadius: 12, border: "none",
          background: ready ? C.p600 : C.div, color: ready ? "#fff" : C.inact,
          fontSize: 15, fontWeight: 700, cursor: ready ? "pointer" : "not-allowed", fontFamily: "inherit",
        }}>Save dates</button>
      </div>
    </div>
  );
}

// ─── A trip being read, across rather than down ───
//
// Somebody else's trip answers three questions before anything else: where
// it went and when, what was in it, and what it cost. All three are here,
// and none of them is stacked on something it could sit beside: the trip and
// its inclusions run down the left, the price takes a rail of its own on the
// right. Half the height of the same three facts in a column, and the thing
// under it is the trip itself, which should not start below the fold.
//
// The rail is tinted rather than titled. A block of colour in the corner
// where a price lives is read as the price without a heading saying so.
//
// What is deliberately not here: the dates they went and how many of them
// there were. This is somebody else's trip, read by a stranger, and the
// week they travelled and who they travelled with is theirs, not ours to
// publish. None of it helps anybody decide whether to take the trip.
//
// The full cost split is not repeated here either. It is one section
// further down, it is six lines long, and a summary that reprints the thing
// it summarises is not a summary.

function ReadSummary({ days = [], plans = [], travellers, stays, flights, total, onBreakdown }) {
  // Counted off the day plans, not off the stays: a stay is a city and a
  // number of nights, and what happens inside it lives on the days.
  const counts = (() => {
    let activities = 0;
    let transfers = 0;
    plans.forEach((d) => {
      activities += (d.activities || []).length;
      transfers += (d.transfers || []).length;
    });
    // Every trip starts and ends with an airport run, and those are on the
    // plan whether or not a day carries one.
    return { activities, transfers: transfers + 2 };
  })();

  const perPerson = travellers > 0 ? Math.round(total / travellers) : total;
  const money = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

  // No nights here. The title above this says how long the trip is, and the
  // route beside it says how those nights were spent, so a third count of
  // them is the same fact for the third time in two inches.
  const INCLUDED = [
    { Icon: BedDouble, n: stays, label: stays === 1 ? "hotel" : "hotels" },
    { Icon: Compass, n: counts.activities, label: counts.activities === 1 ? "activity" : "activities" },
    { Icon: Car, n: counts.transfers, label: counts.transfers === 1 ? "transfer" : "transfers" },
    { Icon: Plane, n: flights, label: flights === 1 ? "flight" : "flights" },
  ].filter((x) => x.n > 0);

  return (
    <div data-testid="read-summary" style={{
      margin: "12px 16px 0", border: `1px solid ${C.div}`, borderRadius: 14,
      display: "flex", alignItems: "stretch", overflow: "hidden", background: C.white,
    }}>
      {/* ── Where it went, and what was in it ── */}
      <div style={{ flex: 1, minWidth: 0, padding: "10px 11px" }}>
        <div data-testid="read-route" style={{ display: "flex", minWidth: 0 }}>
          <CityLine days={days} size={12} />
        </div>
        {/* ─── Two by two, always ───
            A wrapping row put three on the first line and one on the
            second whenever the words happened to be short, and two and
            two when they were not, so the block changed shape from one
            trip to the next and the second line never started where the
            first one did. A grid of two columns cannot do that: the
            second item always sits above the fourth, whatever is in
            them. */}
        <div data-testid="read-included" style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 8, rowGap: 5, marginTop: 8,
        }}>
          {INCLUDED.map(({ Icon, n, label }) => (
            <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 3.5, minWidth: 0 }}>
              {/* Slate, not pink. Four pink glyphs in a row had the whole
                  line reading as four small buttons, and the only pink
                  thing in this band should be the one part of it that can
                  actually be pressed. */}
              <Icon size={12} color="#667085" strokeWidth={2.2} />
              <span style={{ fontSize: 11.5, fontWeight: 700, color: C.head }}>{n}</span>
              <span style={{ fontSize: 11, color: C.sub }}>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── What it came to ──
          One number, per person, and a word to say it is a guide rather
          than a quote. The total was the bigger figure and the wrong one:
          nobody reading somebody else's trip is buying the same number of
          seats, and a total is only a price once you know how many went.

          No chevron and no "Breakdown". The panel still takes a press and
          still jumps to the full split further down, but the split is also
          a section anybody scrolling will reach on their own, so this is a
          shortcut rather than the only way in, and a shortcut does not
          need to announce itself in a band this small. */}
      <button
        onClick={onBreakdown}
        style={{
          // Every pixel here is a pixel the route does not have, so this is
          // as narrow as the widest figure allows: a lakh-and-a-half trip
          // is nine characters before the icon beside it.
          width: 112, flexShrink: 0, borderLeft: `1px solid ${C.div}`,
          background: C.white, padding: "10px 9px 10px 11px", margin: 0,
          border: "none", borderLeftWidth: 1, borderLeftStyle: "solid", borderLeftColor: C.div,
          cursor: "pointer", fontFamily: "inherit", textAlign: "left",
          display: "flex", alignItems: "center", gap: 4,
        }}
      >
        <span style={{ flex: 1, minWidth: 0 }}>
          {/* ─── A guide, not a quote ───
              The word APPROX was a line of its own at the top of a panel
              three lines tall, which is a lot of room for one caveat. An
              information circle was no better: it says "there is more to
              read here", which is a different thing from "this number is
              not exact". The approximation sign says only the second, in
              front of the figure it qualifies, and costs six pixels. */}
          {/* Two marks, two jobs. The approximation sign says the number
              is a guide; the circle says there is a full split behind it
              and this is the way in. Running them together under one of
              the two was what made the panel ambiguous: a reader could
              not tell whether the icon meant "not exact" or "tap me". */}
          <span style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
            <span aria-hidden style={{ fontSize: 13, fontWeight: 700, color: C.sub, flexShrink: 0 }}>≈</span>
            <span data-testid="read-total" style={{ fontSize: 15.5, fontWeight: 800, color: C.head, letterSpacing: "-0.5px", lineHeight: 1.1 }}>
              {money(perPerson)}
            </span>
            {/* Slate, like the four icons on the other side of the band.
                Pink is this screen's "act on this", and the only pink on
                a trip somebody else booked should be the button that
                copies it. */}
            <Info size={12} color="#667085" style={{ flexShrink: 0, alignSelf: "center" }} />
          </span>
          <span style={{ display: "block", margin: "3px 0 0", fontSize: 10, color: C.sub, lineHeight: "13px" }}>
            Cost per person
          </span>
        </span>
      </button>
    </div>
  );
}

// ─── Cities ───
//
// The route editor: order, nights, cities in and out, with the map a tap away.
// Saving sends the trip back through the builder, behind the building screen,
// the way dates and travellers do.

// ─── The customise picker ───
//
// Four things a customer can change, in one place, because the places they
// live are spread over three thousand pixels of page. One is a screen, one is
// a sheet, and two are controls further down that this scrolls to and points
// at rather than duplicating. Duplicating them would mean two doors to the
// same room that drift apart.
//
// In the order a trip is actually questioned, widest first: where you go,
// then when, then where you sleep, then what you do each day. Each answer
// hangs off the one above it, and a change at the top rebuilds everything
// under it.
//
// Travellers is not here. It is the one answer that does not shape the trip,
// only what it costs, and it already has its own chip at the top of the
// screen next to the dates.
// Four words and no explanations. "Change the hotel in any city" under the
// word Hotels is the word Hotels again in a sentence: somebody who opened a
// sheet headed "What would you like to change?" is not wondering what Hotels
// means, they are looking for the row to press.
const CUSTOMISE = [
  { key: "cities", label: "Cities", Icon: MapPin },
  { key: "dates", label: "Travel dates", Icon: Calendar },
  { key: "hotel", label: "Hotels", Icon: BedDouble },
  { key: "day", label: "Day plans", Icon: Route },
];

function CustomisePicker({ onPick, onClose, frame }) {
  return (
    <Sheet title="What would you like to change?" onClose={onClose} frame={frame}>
      <div style={{ marginTop: 6 }}>
        {CUSTOMISE.map(({ key, label, Icon }, i) => (
          <button key={key} onClick={() => onPick(key)} style={{
            display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left",
            // A row of one line, so it is a row of one line's height.
            padding: "11px 2px", border: "none", background: "none", cursor: "pointer", fontFamily: "inherit",
            borderTop: i ? `1px solid ${C.bg}` : "none",
          }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: C.p100, display: "grid", placeItems: "center", flexShrink: 0 }}>
              <Icon size={17} color={C.p600} />
            </span>
            <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 700, color: C.head }}>{label}</span>
            <ChevronRight size={18} color={C.inact} style={{ flexShrink: 0 }} />
          </button>
        ))}
      </div>
    </Sheet>
  );
}

const NAV_SECTIONS = [
  { key: "overview", label: "Overview", Icon: Compass },
  { key: "itinerary", label: "Itinerary", Icon: Route },
  { key: "hotels", label: "Hotels", Icon: BedDouble },
  { key: "together", label: "Plan together", Icon: Users },
  { key: "flights", label: "Flights", Icon: Plane },
  { key: "consultant", label: "Consultant", Icon: Headphones },
  { key: "map", label: "Journey map", Icon: MapIcon },
  { key: "cost", label: "Cost", Icon: IndianRupee },
];

export default function ItineraryDetail({ selectedFlights, selectedHotels, setSelectedHotels, viewOnly = false, userState = "lead", otpVerified = false, setOtpVerified }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const dealId = params.get("dealId");
  const versionId = params.get("versionId");
  // Which consultant version the card shows. ?consultant=v1|v2 overrides the
  // deal's own assignment so both versions are reviewable in one build;
  // ?consultant=none demos the unassigned state (section renders nothing).
  const setConsultantVersion = (v) => {
    const next = new URLSearchParams(params);
    next.set("consultant", v);
    setParams(next, { replace: true });
  };
  const dealsCtx = useDeals();
  const wishlist = useWishlist();
  // Seed itineraries resolve from static data; trips built from scratch resolve
  // from the deal that stores their synthesized itinerary.
  const rawIt = allItineraries.find(i => i.id === Number(id)) || dealsCtx.findCustomItinerary(Number(id), versionId, dealId);
  // The sample consultants all plan Bali. On a country our team plans, theirs
  // plans that one.
  const sampleConsultant = getConsultant(params.get("consultant"));
  const consultant = sampleConsultant && isLeadDest(rawIt?.dest)
    ? { ...sampleConsultant, destination: rawIt.dest, bio: String(sampleConsultant.bio || "").replaceAll("Bali", rawIt.dest) }
    : sampleConsultant;
  // Trips built before the Build flow laid out arrival, free and departure days
  // are still saved without one, so give them the same shape on the way in
  // rather than leaving those plans looking like tours run on the fly-home day.
  const it = useMemo(() => {
    if (!rawIt || !rawIt.custom || rawIt.dayMeta || !rawIt.route?.length) return rawIt;
    return { ...rawIt, dayMeta: buildDayMeta(rawIt.dest, rawIt.route, rawIt.nights) };
  }, [rawIt]);
  const [showViewer, setShowViewer] = useState(null); // { day, activity }
  const [flightsMenuOpen, setFlightsMenuOpen] = useState(false);
  // Anchors for the section nav. Held in a ref rather than state: they are read
  // on scroll, never rendered from.
  const sectionEls = useRef({});
  const setSectionEl = useCallback((key) => (el) => { sectionEls.current[key] = el; }, []);
  const elForSection = useCallback((key) => sectionEls.current[key] || null, []);
  const [changeDayIndex, setChangeDayIndex] = useState(null); // which day's bottom sheet is open
  const [dayDetailIndex, setDayDetailIndex] = useState(null); // which day's full-screen detail is open
  const [popularAct, setPopularAct] = useState(null); // { act, city } opened from a People like you also chose card
  const [popularDayPick, setPopularDayPick] = useState(null); // { name, days } for View plans
  const [hotelInView, setHotelInView] = useState(0); // the hotel card the picks under the row follow
  const [dayDetailJump, setDayDetailJump] = useState(null);   // section to land on, e.g. "reviews"
  const [optionPreview, setOptionPreview] = useState(null);   // the day plan opened from Change day plan
  const [previewDay, setPreviewDay] = useState(null); // { dayIndex, option } - preview overlay above the tray
  const [allCombosIndex, setAllCombosIndex] = useState(null); // dayIndex for the full "see all" browse screen
  const [selectedDayOptions, setSelectedDayOptions] = useState({}); // { dayIndex: option }
  const [selectedHotelOptions, setSelectedHotelOptions] = useState({}); // { stayIndex: hotel } (per-version)
  const [inclHotel, setInclHotel] = useState(null); // hotel whose special-inclusions drawer is open
  const [pendingDayChange, setPendingDayChange] = useState(null); // { dayIndex, option } awaiting confirm
  const [showChanges, setShowChanges] = useState(false); // floating "changes since last version" panel
  const [leavePrompt, setLeavePrompt] = useState(false); // "discard / create itinerary" on back with unsaved edits
  const [showMap, setShowMap] = useState(false); // full-screen Itinerary Map
  const [toast, setToast] = useState(null); // { message, undoData } or null
  const toastTimerRef = useRef(null);
  const [showPricingSheet, setShowPricingSheet] = useState(false);
  const [travelDates, setTravelDates] = useState(null); // { month, travelers }
  const [pricingState, setPricingState] = useState("cached"); // "cached" | "loading" | "live"
  const [showUpgradeDrawer, setShowUpgradeDrawer] = useState(false);
  const [showDayPhotos, setShowDayPhotos] = useState(null); // { dayNum, photoIdx }
  const [showDayWiseDrawer, setShowDayWiseDrawer] = useState(false);
  const [drawerActiveDay, setDrawerActiveDay] = useState(0);
  const [fetchingPrice, setFetchingPrice] = useState(false); // bottom-bar loader while pricing
  const [liveResult, setLiveResult] = useState(null); // live availability + price check result
  // Snapshot of hotel picks at the last live check. A stay only counts as
  // "resolved" (clearing its sold-out flag) once the user re-picks it *after*
  // a check — not because the draft already had a saved hotel. Starts null so
  // the first check on any itinerary always surfaces the seeded sold-out stay.
  const hotelsAtCheckRef = useRef(null);
  const [fetchMsgIdx, setFetchMsgIdx] = useState(0); // rotating reassurance copy
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  // International flights: round trip (one paired fare) vs one-way (two separate
  // fares). The MODE is chosen in the flight listing and mirrored here; we don't
  // re-offer the choice on this summary. outAdded/retAdded let a one-way leg be
  // dropped so we can show "only one flight selected".
  const [outAdded, setOutAdded] = useState(true);
  const [retAdded, setRetAdded] = useState(true);
  // Departure city in India; changing it re-routes the international legs and
  // re-generates the available flights.
  const [departureCity, setDepartureCity] = useState("Indore");
  // Customer can drop flights entirely and book the land package only.
  // A copied trip carries no flights at all: the app does not sell them, so
  // they are out of the total from the moment it is made.
  const noFlights = !!rawIt?.noFlights;
  const [flightsIncluded, setFlightsIncluded] = useState(!rawIt?.noFlights);
  // A draft carries no flights. They come in when they are added (where the
  // app can add them) or through the consultant (where it cannot yet).
  const [draftFlightsAdded, setDraftFlightsAdded] = useState(false);
  // The trip can arrive a render after this screen does, when the copy that
  // made it is still settling into the deals store. So the initial value is a
  // guess and this is the correction: once we know it is a copy, flights come
  // out of the total.
  useEffect(() => { if (noFlights) setFlightsIncluded(false); }, [noFlights]);
  // Explore itineraries: capture dates/travellers inline here (login is deferred
  // to the final step), instead of bouncing to the login-gated plan flow.
  const [showTripSheet, setShowTripSheet] = useState(false);
  // The three facts, each edited where it is read, plus one picker that reaches
  // all five changeable things from anywhere on the page.
  const [dateSheet, setDateSheet] = useState(false);
  const [citiesScreen, setCitiesScreen] = useState(false);
  const [customiseOpen, setCustomiseOpen] = useState(false);
  const [showTour, setShowTour] = useState(false); // guided customisation tour
  const [dayScore, setDayScore] = useState(null); // { metric, scoring, dayLabel, dayIdx } for the score drawer
  const [exploreStart, setExploreStart] = useState(""); // yyyy-mm-dd
  const [copyOpen, setCopyOpen] = useState(false); // "Use this trip" flow, view-only screens
  const [explorePax, setExplorePax] = useState(2);

  // ─── Keeping Customise clear of the bar ───
  //
  // The pill used to sit a fixed distance up from the bottom of the screen,
  // which was fine while the bottom bar was one row. The bar is not one row:
  // it grows a save note, a price-rose warning and a list of unsaved changes,
  // and once it is taller than that fixed distance the pill lands on top of it.
  // It covered the save note's own close button, so the note could not be
  // dismissed at all, which is the kind of bug nobody reports as a bug.
  //
  // So the pill is measured off the bar instead of off the screen. The bar
  // tells us how tall it is and the pill rides above it, whatever it carries.
  const [footerEl, setFooterEl] = useState(null);
  const [footerH, setFooterH] = useState(84);
  // And it steps aside while somebody is reading down the page, so it is not
  // parked over a day card or a hotel the whole way down.
  const [pillAway, setPillAway] = useState(false);
  // ─── One Customise at a time ───
  //
  // There are two of them now: one beside the route and the dates, and the
  // floating one for the three thousand pixels of scroll where that one is
  // long out of sight. Both on screen at once is the same button twice, so
  // the floating one waits until the inline one has gone.
  const [topCustomiseEl, setTopCustomiseEl] = useState(null);
  const [topCustomiseSeen, setTopCustomiseSeen] = useState(true);
  // It also steps aside for a toast. They want the same corner, the toast is
  // the thing that just happened, and it is gone in five seconds.

  // ─── Versioned-deal context ───
  // When opened with ?dealId&versionId, this screen edits a specific copy.
  // Every copy is always editable - changes are allowed from anywhere and
  // auto-save. A quoted copy that's edited just needs an "Update quote".
  const version = dealId && versionId ? dealsCtx.getVersion(dealId, versionId) : null;
  const dealStatus = version ? effectiveStatus(version) : null;
  const inDeal = !!version;
  const isDraft = inDeal && dealStatus === "draft";
  // An enquiry that did not go ahead. The itinerary is still worth reading, so
  // it opens as it was built, but nothing on it can be changed: editing a
  // closed plan would quietly bring it back into My Plans. The way forward is
  // a fresh plan, which is what Regenerate makes.
  const closedDeal = inDeal && dealsCtx.getDeal(dealId)?.status === "lost";
  // ─── One of two options, before one is saved ───
  //
  // A new plan starts as two trips, both unsaved. Whichever was picked opens
  // here to be read, not changed: there is no customise, no change day, no
  // change hotel and no flights yet, because two half-edited trips are harder
  // to choose between than two finished ones. Until one is saved the other
  // trip is one tap away, on the switch above the Save button, so picking is
  // never a door that closes behind them. Saving is the choice: this trip
  // becomes V1, everything that customises it appears, and the other option
  // is let go. After a save there is no switching back.
  const picking = inDeal && !!dealsCtx.getDeal(dealId)?.pendingChoice;
  const optionVersions = picking
    ? [...(dealsCtx.getDeal(dealId)?.versions || [])].filter((v) => v.optionKey).sort((a, b) => a.num - b.num)
    : [];
  const switchOption = (v) => {
    if (v.id === versionId) return;
    navigate(`/itinerary/${v.itineraryId}?dealId=${dealId}&versionId=${v.id}`, { replace: true });
  };
  // ─── Made by our travel team ───
  //
  // Mauritius, New Zealand, Japan and Singapore have no trip builder: the team
  // makes the plan and it lands in My Plans. The customer reads it, downloads
  // it, and calls when they want something different. Nothing on it changes
  // by hand: not the dates, cities, days, hotels or flights.
  const sellerMade = inDeal && isLeadDest(rawIt?.dest);
  const frozen = closedDeal || picking || sellerMade;
  // ─── Partly booked ───
  //
  // Some of this trip is booked (flights or hotels), or has been sent to be
  // confirmed and paid. The trip's basics are then fixed: no Customise, no
  // new route, dates or travellers. What is booked cannot be changed here;
  // what is still open can. While a consent link is waiting on the customer,
  // nothing changes at all. See usePartial further down for what it shows.
  const partialInfo = inDeal ? partialOf(dealsCtx.getDeal(dealId)) : null;
  const partialOn = !!partialInfo;
  const partialLinkLive = !!partialInfo?.linkLive;
  // ─── Plan together ───
  //
  // Inviting someone to plan needs a trip that is saved and theirs: not one
  // of the two options before a save (nothing to share yet), not a closed
  // plan, and not somebody else's trip being read. The hook hands back the
  // faces under the route, the section further down, and their sheets.
  const together = usePlanTogether({ dealId, dest: it?.dest, enabled: inDeal && !frozen && !viewOnly, leadName: version?.customizations?.leadName });
  const hasTogether = !!together.section;
  // The two trips are shown before anybody is asked who they are. The mobile
  // number is asked here, on Save, the first moment there is something of
  // theirs to keep; the save carries on by itself once the code is in.
  const [saveAuth, setSaveAuth] = useState(false);
  const needsLogin = picking && userState === "new" && !otpVerified;
  // The option that was not chosen, kept beside the versions.
  const altOption = inDeal && !picking && !!version.alt;
  // ─── Reading somebody else's trip ───
  //
  // `viewOnly` is a real itinerary opened off the home rail. It is the same
  // screen a traveller gets for their own plan, with every door that changes
  // something taken off: no change day, no change hotel, no dates, no cities,
  // no save. What is left is the trip, the price it sold at, a PDF, and the
  // one thing somebody reading it actually wants, which is to have it.
  const editable = !frozen && !viewOnly && !partialLinkLive;
  // The quote/PDF bar applies only to plans opened from the Plan tab (a deal).
  // Explore itineraries (no deal) show no version/PDF until the first edit
  // creates one. Quoted = a PDF exists; a deal copy is quoted once priced.
  const quoted = inDeal && !!version.pricedAt;
  const hydratedRef = useRef(false);

  // Load the opened version's customizations into the editor (once per version).
  useEffect(() => {
    if (!version) { hydratedRef.current = false; return; }
    setSelectedDayOptions(version.customizations?.selectedDayOptions || {});
    setSelectedHotelOptions(version.customizations?.selectedHotels || {});
    setTravelDates(version.customizations?.travelDates || null);
    hydratedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionId]);

  // Persist edits back into the copy as they happen (draft or quote).
  useEffect(() => {
    if (!it || !inDeal || !hydratedRef.current) return;
    // Merged, not replaced, so the other keys (a built trip's itinerary, its
    // flights) are never written back from a stale copy.
    dealsCtx.patchCustomizations(dealId, versionId, { selectedDayOptions, selectedHotels: selectedHotelOptions, travelDates });
    dealsCtx.updateDraft(dealId, versionId, { indicativePrice: computePrice(it.price, selectedDayOptions, selectedHotelOptions) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDayOptions, selectedHotelOptions, travelDates, inDeal]);

  // Show a toast once when returning from the hotel flow (?toast=hotel).
  useEffect(() => {
    const t = params.get("toast");
    if (!t) return;
    const hotelName = params.get("h");
    const msg = t === "hotel" ? `${hotelName || "Your new hotel"} is in ✓ Looking great!` : null;
    if (msg) {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ message: msg });
      toastTimerRef.current = setTimeout(() => setToast(null), 5000);
    }
    const next = new URLSearchParams(params);
    next.delete("toast");
    next.delete("h");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // selfbook=N opens the trip with that stay already self-booked (walkthrough links).
  useEffect(() => {
    const n = params.get("selfbook");
    if (n === null) return;
    markSelfBooked(setSelectedHotels, Number(id), n);
    // Once only, or coming back to this link would drop the hotel again.
    const next = new URLSearchParams(params);
    next.delete("selfbook");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cycle reassurance copy while the price is being fetched.
  useEffect(() => {
    if (!fetchingPrice) { setFetchMsgIdx(0); return; }
    const id = setInterval(() => setFetchMsgIdx(i => i + 1), 1100);
    return () => clearInterval(id);
  }, [fetchingPrice]);

  // Track viewport so overlays fill the screen on mobile but match the phone
  // frame on desktop (same pattern as the in-file sheets).
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!it) return <div style={{ padding: 40, textAlign: "center", color: C.sub }}>Itinerary not found</div>;

  // The version's own answer wins, because that is where this screen's edits
  // are written; the built trip's figure is the fallback it started from.
  const bookedTrip = useMemo(
    () => (viewOnly ? BOOKED_TRIPS.find((t) => t.id === Number(id)) || null : null),
    [viewOnly, id]
  );
  const booker = bookedTrip?.who || null;
  // Who actually went. Most of these are two adults; a few are a family, and
  // a trip with children on it prices for four, not two.
  // ─── How many flights were in it ───
  // The two international legs everybody takes, plus any hop between two
  // cities on this route that the travel engine says is flown rather than
  // driven. Same engine the route chooser and the "How to reach" lines use,
  // so the number on the card is the number of boarding passes.
  const readFlights = useMemo(() => {
    const cities = (it?.days || []).map((d) => d.city);
    let n = 2;
    for (let i = 0; i < cities.length - 1; i += 1) {
      if (hop(it.dest, cities[i], cities[i + 1])?.mode === "flight") n += 1;
    }
    return n;
  }, [it?.days, it?.dest]);

  const readParty = bookedTrip
    ? { adults: bookedTrip.adults ?? 2, kids: bookedTrip.kids ?? 0 }
    : null;
  // A trip being read knows who actually went; everything else falls through
  // the usual chain. Written as a ternary on purpose: `(viewOnly && x) ?? y`
  // yields `false` whenever viewOnly is false, because ?? only steps past
  // null and undefined, and `false` multiplied into every price is a trip
  // that costs nothing.
  const travellers = (viewOnly && bookedTrip?.travellers)
    ? bookedTrip.travellers
    : (travelDates?.travelers ?? it.travellers ?? (inDeal ? (2 + (it.veg ? 0 : 1)) : explorePax));
  // ─── Rooms ───
  // How many rooms this party needs at every hotel, worked out once and used
  // by every hotel card, the cost breakdown and the hotel pages behind them.
  const stayRooms = readParty
    ? tripRooms({ partySize: { adults: readParty.adults, kids: readParty.kids } })
    : tripRooms(it, { count: travellers });
  // Explore: dates set inline (start + the trip's nights → range label).
  const exploreDateLabel = exploreStart ? (() => {
    const s = new Date(exploreStart);
    const e = new Date(s); e.setDate(e.getDate() + (it.nights || 0));
    const f = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return `${f(s)} – ${f(e)}`;
  })() : null;

  // One start date for the whole screen: the one the traveller picked, else the
  // trip's own, else the demo date. The header range and every day's own date
  // are both read off it, so they cannot disagree.
  const DEMO_START = "2027-03-31";
  // The dates on the version win. Without them the screen fell back to a fixed
  // demo date, so a plan whose card said 13 Nov opened on 31 Mar, and a trip
  // repriced for new dates showed the old ones.
  const tripStart = exploreStart || travelDates?.fromDate || (it.custom && it.startDate) || DEMO_START;
  const dateLabel = (() => {
    const st = new Date(tripStart);
    const en = new Date(st); en.setDate(en.getDate() + (it.nights || 0));
    const f = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return `${f(st)} – ${f(en)}`;
  })();
  // ─── The year, on a trip that is not yours ───
  //
  // "31 Mar - 5 Apr" is enough on your own plan, where the year is this one or
  // the next and you booked it. On somebody else's trip it is a date with no
  // anchor: the reader has no idea whether that was last spring or next. Both
  // years show when the trip crosses one.
  const viewDateLabel = (() => {
    const st = new Date(tripStart);
    const en = new Date(st); en.setDate(en.getDate() + (it?.nights || 0));
    const d = (x) => x.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return st.getFullYear() === en.getFullYear()
      ? `${d(st)} – ${d(en)} ${en.getFullYear()}`
      : `${d(st)} ${st.getFullYear()} – ${d(en)} ${en.getFullYear()}`;
  })();

  // ─── Everything goes back through the builder ───
  //
  // Cities, dates and the party all send the trip back to the builder: a new
  // version with new hotels, day plans and prices, and only the destination
  // (and, unless the party is what changed, the travellers) carried over.
  // That takes a moment, and the moment has a screen of its own; the change
  // itself runs when the screen is done.
  const [building, setBuilding] = useState(null); // { run }
  // Called as startBuild(run) or, from People like you also tried,
  // startBuild(reason, summary, run): the run is whichever is a function.
  const startBuild = (...args) => setBuilding({ run: args.find((a) => typeof a === "function") });

  // The route this trip is made of, however it was saved: the built route when
  // there is one, otherwise read back off the days.
  const tripRoute = it.route?.length ? it.route : (it.days || []).map((d) => ({ city: d.city, n: d.n }));

  // ─── Rebuilding the plan ───
  //
  // Cities and length both land here, because they are the same change: the
  // shape of the trip. A different set of towns, or a different number of
  // nights in them, is a different plan, so it is rebuilt the way the wizard
  // builds it, with new hotels and day plans. It lands on this screen as an
  // unsaved change, like a new hotel does: nothing is a version, and no price
  // is final, until Save fetches the latest prices. The saved version stays as
  // it was underneath, which is what Discard goes back to.
  const rebuild = (nextRoute, startIso, pax = travellers, { autosave = false } = {}) => {
    const built = synthesizeItinerary({
      dest: it.dest,
      nights: routeNights(nextRoute),
      route: nextRoute,
      picksByCity: {},
      vibes: it._vibes || [],
      startDate: startIso,
      // Same people, so the same party: adults, children and their ages. Only
      // a different head count falls back to that many adults.
      party: stayRooms.travellers === pax ? stayRooms.party : { adults: pax, kids: 0, ages: [] },
      id: it.custom ? it.id : undefined,
    });
    built._vibes = it._vibes || [];
    const nextDates = { fromDate: startIso, nights: built.nights, travelers: pax };
    dealsCtx.patchCustomizations(dealId, versionId, {
      selectedDayOptions: {},
      selectedHotels: {},
      travelDates: nextDates,
      builtItinerary: built,
    });
    dealsCtx.updateDraft(dealId, versionId, { indicativePrice: Number(String(built.price).replace(/,/g, "")) || 0 });
    setSelectedDayOptions({});
    setSelectedHotelOptions({});
    setTravelDates(nextDates);
    // A change of dates or route was confirmed with its summary in front of
    // it, so it is saved straight away rather than left as an unsaved change.
    navigate(`/itinerary/${built.id}?dealId=${dealId}&versionId=${versionId}${autosave ? "&autosave=1" : ""}`, { replace: true });
    if (!autosave) showToast("Your trip is updated with new hotels and day plans. Save the itinerary to get the latest prices");
  };

  // New cities or new dates first say what they change, and only go
  // through, saved, on Confirm.
  const [tripChange, setTripChange] = useState(null); // { kind, nextRoute, startIso, rows, saveNote }
  const confirmTripChange = () => {
    const c = tripChange;
    setTripChange(null);
    // The plan they have is kept as a version of its own. One that was never
    // saved is saved now, as it is, so the rebuilt one lands beside it as
    // the next version rather than in its place.
    // A saved one that never wrote down what it was saved as (the demo plans)
    // writes it down now, so there is something to put back.
    if (picking) dealsCtx.chooseOption(dealId, versionId);
    if (!quoted || !version?.committed) {
      dealsCtx.requestPricing(dealId, versionId, quoted ? (version.livePrice ?? computePrice(it.price, selectedDayOptions, selectedHotelOptions)) : computePrice(it.price, selectedDayOptions, selectedHotelOptions));
    }
    startBuild(() => rebuild(c.nextRoute, c.startIso, travellers, { autosave: true }));
  };

  const applyCities = (nextRoute) => {
    setCitiesScreen(false);
    setTripChange(reviewTripChange("route", nextRoute, tripStart));
  };

  // New dates, same length or not: the plan is built again for those days,
  // with the nights shared out across the cities it already has when the
  // length changed.
  const applyDates = (d0, n) => {
    const nextRoute = n && n !== (it.nights || 0) ? respread(tripRoute, n) : tripRoute;
    setTripChange(reviewTripChange("dates", nextRoute, d0));
  };

  // A different party: rooms, prices and the plan built for it.

  // ─── Scroll to a control and point at it ───
  //
  // Hotels and day plans are already changed from controls in their own
  // sections, a long way down. The picker takes you there and makes the control
  // flash rather than putting a second copy of it in a sheet: two doors to the
  // same room drift apart, and the one in the sheet always loses.
  const pointAt = (sectionKey, selector) => {
    const section = elForSection(sectionKey);
    let sc = section?.parentElement;
    while (sc && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    if (section && sc) {
      sc.scrollTo({ top: sc.scrollTop + section.getBoundingClientRect().top - sc.getBoundingClientRect().top - 70, behavior: "smooth" });
    } else if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // After the scroll has had time to land, so the ring happens where the
    // customer is looking rather than somewhere off screen.
    setTimeout(() => {
      const el = document.querySelector(selector);
      if (!el) return;
      el.classList.remove("point-at");
      // Reading the layout between the two forces the animation to restart when
      // the same control is pointed at twice.
      void el.offsetWidth;
      el.classList.add("point-at");
      setTimeout(() => el.classList.remove("point-at"), 2600);
    }, 520);
  };

  // ─── Picks that did not fit ───
  //
  // A built trip carries the activities its days had no room for. They show
  // once, above Itinerary at a glance, until closed; after that first visit
  // they stay gone. ?actnote=<one of NOTE_VARIANTS> forces a version on,
  // and on a seed trip (which was never built from picks) invents a pair of
  // left-out picks so the versions can be compared on a real page.
  // at=hotels opens the trip already scrolled to that section (walkthrough links).
  const atParam = params.get("at");
  useEffect(() => {
    if (atParam !== "hotels" && atParam !== "cost") return undefined;
    const t = setTimeout(() => {
      document.getElementById(atParam === "hotels" ? "hotels-section" : "cost-breakdown")?.scrollIntoView({ block: "start" });
    }, 500);
    return () => clearTimeout(t);
  }, [atParam]);
  const noteParam = params.get("actnote");
  const noteVariant = NOTE_VARIANTS.includes(noteParam) ? noteParam : "stackCity";
  const actReport = useMemo(() => {
    if (it.actReport) return it.actReport;
    if (!noteParam) return null;
    // ?actdrop=N leaves out N (default 2), taken city by city, so the "N
    // more" on the Not included list can be seen as well as on Included.
    const want = Math.max(1, Number(params.get("actdrop")) || 2);
    const dropped = [];
    it.days.forEach((d) => {
      // Nothing that shares a word with what the day already shows: "Old
      // Quarter walking tour" left out of a day that says "Old Quarter" reads
      // as a contradiction rather than a demo.
      const inPlan = d.sub.split(" · ");
      const words = new Set(inPlan.flatMap((p) => p.toLowerCase().split(/\s+/)));
      const spare = (cityVibes[d.city] || []).flatMap((v) => v.activities)
        .filter((a) => !a.toLowerCase().split(/\s+/).some((w) => words.has(w)));
      spare.slice(0, 2).forEach((name) => {
        if (dropped.length < want) dropped.push({ name, city: d.city, reason: `Not enough time in ${d.city}` });
      });
    });
    return {
      kept: it.days.flatMap((d) => d.sub.split(" · ").map((name) => ({ name, city: d.city }))),
      dropped,
    };
  }, [it, noteParam, params]);
  const noteKey = `actnote:${versionId || it.id}`;
  const [noteOpen, setNoteOpen] = useState(() => {
    if (noteParam) return true;
    try { return !localStorage.getItem(noteKey); } catch { return true; }
  });
  useEffect(() => {
    if (!actReport?.dropped?.length || noteParam) return;
    try { localStorage.setItem(noteKey, "1"); } catch { /* private window */ }
  }, [actReport, noteKey, noteParam]);

  const customise = (key) => {
    setCustomiseOpen(false);
    if (key === "dates") setDateSheet(true);
    else if (key === "cities") setCitiesScreen(true);
    else if (key === "hotel") pointAt("hotels", '[data-tour="change-hotel"]');
    else if (key === "day") pointAt("itinerary", '[data-tour="change-day"]');
  };
  // Any saved plan can be edited via the wizard — built trips seed from their
  // own data, curated ones seed from the itinerary (Build handles the fallback).
  const wizardEditable = inDeal && !frozen && !partialOn;

  // Guided customisation tour: auto-run once per person, or on demand when
  // opened with ?tour=1 (from the home banner). Replayable from the "How it
  // works" button. Delay a beat so the targets are laid out.
  useEffect(() => {
    // Nothing can be customised while the two options are still open, so the
    // tour waits for the save.
    if (picking || partialOn || sellerMade) return;
    const forced = params.get("tour") === "1";
    let seen = true;
    try { seen = !!localStorage.getItem("cust_tour_seen"); } catch { /* ignore */ }
    if (!forced && seen) return;
    const t = setTimeout(() => {
      setShowTour(true);
      try { localStorage.setItem("cust_tour_seen", "1"); } catch { /* ignore */ }
      if (forced) {
        const next = new URLSearchParams(params);
        next.delete("tour");
        setParams(next, { replace: true });
      }
    }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picking]);

  const TOUR_STEPS = [
    { selector: '[data-tour="edit"]', gesture: "tap", text: "Tap Customise to change your cities, dates, hotels or day plans." },
    { selector: '[data-tour="change-day"]', gesture: "tap", text: "Tap Change day plan to swap a day's activities." },
    { selector: '[data-tour="change-hotel"]', gesture: "tap", text: "Tap Change hotel to pick a different stay." },
    { selector: '[data-tour="save"]', gesture: "tap", text: "Happy with it? Tap Save Itinerary to lock your price and get a PDF." },
  ];

  // Overlay frame: fills the viewport on mobile, matches the phone frame on desktop.
  // Two of the sections do not exist on a trip somebody is only reading, so
  // the chips for them do not either.
  // ─── Whose trip this is ───
  //
  // "Your Vietnam trip" is a lie on a trip somebody else booked, and it is the
  // first line on the page. The rail already knows who booked each one, so the
  // title says their name. If this trip is not on the rail, it drops the owner
  // rather than inventing one.
  const tripTitle = viewOnly
    ? `${booker ? `${booker}'s ` : ""}${it?.dest} trip`
    : `Your ${it?.dest} Trip`;

  const navSections = useMemo(
    () => NAV_SECTIONS.filter((x) => {
      if (viewOnly && (x.key === "together" || x.key === "consultant")) return false;
      if (x.key === "together" && !hasTogether) return false;
      if ((noFlights || picking) && x.key === "flights") return false;
      return true;
    }),
    [viewOnly, noFlights, picking, hasTogether]
  );

  const overlayFrame = isMobile
    ? { position: "fixed", inset: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 390, height: 844, borderRadius: 44, overflow: "hidden" };

  const upgradeInfo = getUpgradeInfo(it.id, it.days, it.custom);

  // Flight legs
  const flightLegs = useMemo(() => getFlightLegs(it, departureCity), [it, departureCity]);
  const internationalLegs = flightLegs.filter(l => l.type === "international");
  const internalLegs = flightLegs.filter(l => l.type === "internal");

  // Get selected or default flights for each leg
  const getFlightForLeg = (legIdx) => {
    const saved = selectedFlights?.[it.id]?.legs?.[legIdx];
    if (saved) return saved;
    const leg = flightLegs[legIdx];
    if (!leg) return null;
    const flights = generateFlightsForRoute(leg.from, leg.to, leg.date, 2);
    return flights[0] || null;
  };

  // Flight legs split out for the two-section layout + pricing.
  const intlOutIdx = flightLegs.findIndex(l => l.type === "international" && l.direction === "outbound");
  const intlRetIdx = flightLegs.findIndex(l => l.type === "international" && l.direction === "return");
  const domesticLegs = flightLegs.map((l, i) => ({ l, i })).filter(x => x.l.type === "internal");
  const selOut = intlOutIdx >= 0 ? getFlightForLeg(intlOutIdx) : null;
  const selRet = intlRetIdx >= 0 ? getFlightForLeg(intlRetIdx) : null;
  // Mode mirrors what was chosen in the flight listing (default round trip).
  const intlMode = selectedFlights?.[it.id]?.mode || "roundtrip";

  // Per-person flight cost folded into the trip total. International legs count
  // only when "added"; domestic hops always count. Round-trip vs one-way only
  // changes how the price is presented, not the sum.
  // Changing the departure city invalidates the chosen international flights
  // (they were priced from the trip's home). Until the customer re-selects, the
  // intl flights show an empty prompt and drop out of the costing.
  const deptChanged = departureCity !== "Indore";
  // ?flights=add shows the version with an Add flights button; without it,
  // flights are added by the consultant.
  const draftFlightsMode = params.get("flights") === "add" ? "add" : "consultant";
  const draftNoFlights = !quoted && !viewOnly && flightsIncluded && !draftFlightsAdded;
  const flightPerPerson = (!flightsIncluded || draftNoFlights) ? 0 : (
    (!deptChanged && (intlMode === "roundtrip" || outAdded) && selOut ? selOut.price : 0) +
    (!deptChanged && (intlMode === "roundtrip" || retAdded) && selRet ? selRet.price : 0) +
    domesticLegs.reduce((s, { i }) => s + (getFlightForLeg(i)?.price || 0), 0)
  );

  // ─── Flights the couple adds ───
  //
  // Everything but a trip being read runs on this: the city they fly from,
  // and one pick (or a removal) per leg. A trip they built starts without
  // flights; one their consultant made starts with them from Delhi. When the
  // route or the dates move, the legs move with them: what still fits stays,
  // what does not is fetched again and marked, and the section says so.
  // On a plan (a deal), flights live in the version with everything else, so
  // they are saved, compared and discarded with it. A trip read outside a
  // plan keeps them on this device.
  const [localTf, saveLocalTf] = useTripFlights(`trip:${it.id}`, !!it.custom);
  const tf = inDeal ? (version.customizations?.flights || (it.custom ? { city: null, picks: {} } : { city: "Delhi", picks: {} })) : localTf;
  const saveTf = (next) => (inDeal ? dealsCtx.patchCustomizations(dealId, versionId, { flights: next }) : saveLocalTf(next));
  const [flightFlow, setFlightFlow] = useState(null); // { step: "city", changing } | { step: "choose", city, legIdxs, mode, initial, fresh }
  const [flightDetail, setFlightDetail] = useState(null);
  // Only hops the trip really flies count as flights; a ferry or a drive
  // between two airports is not one.
  const legsFrom = (city) => getFlightLegs(it, city, legDateLabel(tripStart))
    .filter((l) => l.type !== "internal" || (hop(it.dest, l.fromCity, l.toCity)?.mode || "flight") === "flight");
  const tfLegs = useMemo(() => (tf.city ? legsFrom(tf.city) : []), [it, tf.city, tripStart]);
  const tfTrip = useMemo(() => resolveTrip(tfLegs, tf.picks), [tfLegs, tf.picks]);
  const tfChosen = tfTrip.chosen;
  const tfPerPerson = tfChosen.reduce((sum, f) => sum + (f?.price || 0), 0);
  const useNewFlights = !viewOnly && !noFlights;
  // A moved trip fetches its flights again: the section holds a loader while it does.
  const movedKey = [...tfTrip.changed, ...tfTrip.failedNow].map((i) => tfLegs[i] && `${tfLegs[i].from}-${tfLegs[i].to}-${tfLegs[i].date}`).join("|");
  const [flightsRefreshing, setFlightsRefreshing] = useState(false);
  useEffect(() => {
    // Nothing moved (or it settled before the fetch finished): no loader.
    if (!movedKey) { setFlightsRefreshing(false); return; }
    setFlightsRefreshing(true);
    const t = setTimeout(() => setFlightsRefreshing(false), 1800);
    return () => clearTimeout(t);
  }, [movedKey]);
  const legName = (l) => l.type === "international" ? (l.direction === "outbound" ? "Outbound flight" : "Return flight") : `${airports[l.from]?.city || l.fromCity} to ${airports[l.to]?.city || l.toCity} flight`;
  const removeLegs = (idxs) => {
    const before = tf;
    const next = [...tfChosen];
    idxs.forEach((i) => { next[i] = null; });
    saveTf({ city: tf.city, picks: materialize(tfLegs, next, tfTrip.failed) });
    showToast(idxs.length === 1 ? `${legName(tfLegs[idxs[0]])} removed` : "Flights removed", { flights: before });
  };
  const flightHandlers = {
    onAddFlights: () => setFlightFlow({ step: "city", changing: false }),
    onChangeCity: () => setFlightFlow({ step: "city", changing: true }),
    // A deal is changed as one: the chooser opens on the way step with it picked.
    onChangeLegs: (idxs) => setFlightFlow({ step: "choose", city: tf.city, legIdxs: idxs, mode: "change", initial: Object.fromEntries(idxs.map((i) => [i, tfChosen[i]?.id])), initialPkg: tfChosen[idxs[0]]?.pkg?.id || null }),
    onAddLeg: (idxs) => setFlightFlow({ step: "choose", city: tf.city, legIdxs: idxs, mode: "add", initial: {} }),
    onRemoveLegs: (idxs) => removeLegs(idxs),
    onDetails: (items) => setFlightDetail(items),
    onDismissChanges: () => saveTf({ city: tf.city, picks: materialize(tfLegs, tfChosen, tfTrip.failed) }),
  };
  // open=flights|legs|steps starts the flights flow there (walkthrough links).
  const openFlow = params.get("open");
  useEffect(() => {
    if (!["flights", "legs", "steps"].includes(openFlow) || !useNewFlights) return undefined;
    const t = setTimeout(() => {
      document.getElementById("flights-section")?.scrollIntoView({ block: "start" });
      if (openFlow === "flights") { setFlightFlow({ step: "city", changing: false }); return; }
      const legs = legsFrom("Mumbai");
      setFlightFlow({ step: openFlow === "legs" ? "legs" : "choose", city: "Mumbai", legIdxs: legs.map((_, i) => i), mode: "add", initial: {}, fresh: true });
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openFlow]);
  const pickFlightCity = (city) => {
    const changing = flightFlow?.changing && tf.city && tfChosen.some(Boolean);
    if (changing && city === tf.city) { setFlightFlow(null); return; }
    const legs = legsFrom(city);
    // A new city only changes the flights to and from India; the ones inside
    // the country stay as they were.
    const legIdxs = changing
      ? legs.map((l, i) => (l.type === "international" ? i : -1)).filter((i) => i >= 0)
      : legs.map((_, i) => i);
    // The flights on the route come first, to take off any not needed,
    // before a single fare is fetched.
    setFlightFlow({ step: "legs", city, legIdxs, mode: "add", initial: {}, fresh: !changing, changing: flightFlow?.changing });
  };
  // Continue on the list of flights: the steps run for the ones kept. The
  // ones taken off are part of the choice, as not added, so they land on the
  // trip as a dashed row with Add, the same as a flight skipped in the steps.
  const continueWithLegs = (kept) => {
    const f = flightFlow;
    const skipped = Object.fromEntries(f.legIdxs.filter((i) => !kept.includes(i)).map((i) => [i, null]));
    setFlightFlow({ ...f, step: "choose", legIdxs: kept, preset: skipped });
  };
  // Done in the chooser: the flights go on the itinerary, unsaved.
  const finishFlightChoice = (pickedNow) => {
    const f = flightFlow;
    const picked = { ...(f.preset || {}), ...pickedNow };
    const legs = legsFrom(f.city);
    // Legs not in this choice keep what they had. A new city leaves the
    // domestic legs where they were in the list, so their places still match.
    const next = legs.map((_, i) => (i in picked ? picked[i] : f.fresh ? null : (tfChosen[i] || null)));
    // A flight skipped because no fares came back stays on the trip as not
    // found, with the way to the consultant, rather than as one taken out.
    const stillFailed = [
      ...(f.fresh ? [] : tfTrip.failed.filter((i) => !(i in picked))),
      // A flight taken off on the list was never searched, so it is not one
      // that failed: only the ones skipped in the steps count.
      ...Object.keys(pickedNow).map(Number).filter((i) => !pickedNow[i] && fetchFails(legs[i])),
    ];
    saveTf({ city: f.city, picks: materialize(legs, next, stillFailed) });
    setFlightFlow(null);
    const added = Object.values(picked).filter(Boolean);
    if (added.length) showToast(`${f.mode === "change" ? "Flight changed" : added.length === 1 ? "Flight added" : "Flights added"}. Save the itinerary to fetch the latest fares`);
  };
  const flightPerPersonAll = useNewFlights ? tfPerPerson : flightPerPerson;
  const hasChosenFlights = flightPerPersonAll > 0;

  const d = destData[it.dest];
  const daysWithActivities = getDayActivities(it);
  // Ratings moved from tour level to day level. One rating per day, summed from
  // that day's tours and weighted by how many people rated each.
  //
  // ?dayratings=spread walks days through strong / fair / mixed so the low-tier
  // designs are reviewable — the mock generator only ever emits 74-95% loved,
  // which makes them otherwise unreachable. ?dayratings=mixed forces them all low.
  const ratingDemo = params.get("dayratings");
  const demoTierFor = (dayIdx) => {
    if (ratingDemo === "spread") return ["good", "low"][dayIdx % 2];
    if (["good", "low"].includes(ratingDemo)) return ratingDemo;
    return undefined;   // default: the prototype spread already covers both
  };
  // Wording set, colour scheme and compact style are all swappable from the URL
  // so the options can be compared on a real screen rather than on paper.
  //   ?daywording=plain|couples|repeat   ?daycolor=single|twoTone|ink
  //   ?daystyle=pct|word|dot|chip
  const ratingWording = params.get("daywording") || undefined;
  // Which day-detail treatment the day cards open into. Both are real screens
  // on real trips, so the two can be compared on the same day rather than on
  // different itineraries.
  //   default            V1, the portrait video hero in a card deck
  //   ?daymedia=collage  V2, the media collage as a band across the top
  const dayMedia = params.get("daymedia") === "collage" ? "collage" : "video";
  const pillStyle = params.get("daystyle") || "pct";
  const dayRatingFor = (day, dayIdx) => {
    const keys = tourKeysForDay(getDayTours(day, dayIdx, daysWithActivities));
    if (!keys.length) return null;
    return getDayRating(`day${dayIdx}|${keys.join("~")}`, keys, {
      forceTier: demoTierFor(dayIdx), wording: ratingWording,
    });
  };
  const dayReviewItem = (day, dayIdx) => {
    const tours = getDayTours(day, dayIdx, daysWithActivities);
    const rating = dayRatingFor(day, dayIdx);
    if (!rating) return null;
    return {
      title: `Day ${day.dayNum} · ${day.city}`,
      subtitle: tours.flatMap((t) => (t.items || []).filter((x) => x.actIdx != null && !x.onTap).map((x) => x.name)).join(", "),
      rating,
    };
  };
  const baseHotels = getHotels(it);
  // Unified itinerary design across all destinations: every dest uses the same
  // day cards (previously Vietnam had a bespoke highlights carousel + thumbnail
  // strip + day-wise drawer).
  const isVietnam = false;

  // Journey-map stops grouped by city, each carrying its activities (with the
  // day/activity index) so tapping a pin can open that place's reel.
  const mapStops = useMemo(() => {
    const groups = [];
    daysWithActivities.forEach((day, di) => {
      let g = groups[groups.length - 1];
      if (!g || g.city !== day.city) { g = { city: day.city, n: 0, activities: [], hero: null, hotel: null, transfer: null }; groups.push(g); }
      g.n += 1;
      // Only real tour days contribute previewable activities.
      if (!day.leisure && !day.departure) {
        (day.activities || []).forEach((a, ai) => {
          if (a?.name && !g.activities.some((x) => x.name === a.name)) {
            g.activities.push({ name: a.name, img: a.img, dayIndex: di, activityIndex: ai });
          }
        });
        if (!g.hero && day.activities?.[0]?.img) g.hero = day.activities[0].img;
      }
      if (!g.transfer && day.transfers?.length) g.transfer = day.transfers[0];
    });
    // Attach each city's hotel for the "where you'll stay" detail card.
    groups.forEach((g) => {
      const h = baseHotels.find((x) => x.city === g.city);
      if (h) { g.hotel = h; if (!g.hero) g.hero = h.img; }
    });
    return groups;
  }, [daysWithActivities, baseHotels]);

  // Merge saved hotel selections. In a deal, per-version picks win; otherwise
  // fall back to the app-level (Explore) selection.
  //
  // A group also gets its rooms at each hotel worked out here, city by city:
  // which rooms, how many, and whether that is what they asked for.
  const hotels = baseHotels.map((h, i) => {
    const kept = inDeal ? selectedHotelOptions?.[i] : selectedHotels?.[it.id]?.stays?.[i];
    const savedHotel = kept?.hotelId ? kept : null;
    const plan = stayRooms.group ? stayPlan(it, i, stayRooms.party, { hotelId: savedHotel?.hotelId, stayId: savedHotel?.roomId }) : null;
    const resolved = savedHotel
      ? {
          ...h,
          name: savedHotel.hotelName,
          type: savedHotel.roomName,
          img: savedHotel.image || h.img,
          rating: savedHotel.bookingScore || h.rating,
          stars: savedHotel.stars || h.stars,
          hotelId: savedHotel.hotelId,
          roomId: savedHotel.roomId,
        }
      : plan?.moved
        ? { ...h, name: plan.hotel.name, img: plan.hotel.images[0]?.url || h.img, stars: plan.hotel.stars, rating: plan.hotel.bookingScore, hotelId: plan.hotel.id }
        : { ...h, hotelId: `${h.city}-hotel-0` }; // default to first hotel
    // Pull refundability from the real generated hotel behind this stay.
    const match = stayHotels(it, i).find(x => x.id === resolved.hotelId);
    return {
      ...resolved,
      rooms: plan ? undefined : 1,
      type: plan ? [plan.stay.label, plan.stay.mealPlan].filter(Boolean).join(" · ") : resolved.type,
      plan,
      freeCancellation: match ? match.freeCancellation : undefined,
    };
  });

  // Stays the customer chose to book themselves, set from the hotel page or the
  // hotel list, stored in App selectedHotels so both screens agree. Excluded from cost.
  const selfBookedStays = new Set((selectedHotels?.[it.id]?.stays || []).map((s, i) => (s?.selfBooked ? i : -1)).filter(i => i >= 0));

  // "2 rooms" in which cities: said once above the cards.
  const roomsByCount = hotels.reduce((m, h, i) => {
    if (h.plan && !selfBookedStays.has(i)) (m[h.plan.stay.count] = m[h.plan.stay.count] || []).push(h.city);
    return m;
  }, {});
  const roomCounts = Object.keys(roomsByCount).map(Number).sort((a, b) => a - b);

  // How much of the wishlist for this destination the trip holds, said in one
  // line under the title; View opens the breakdown.
  const coverage = useCoverage({ dest: it.dest, days: it.days, dayActs: daysWithActivities, picked: selectedDayOptions, hotels });
  const [coverageOpen, setCoverageOpen] = useState(false);
  const [changeDayPick, setChangeDayPick] = useState(null); // a saved activity to start ticked

  // ─── Changes since the last finalized version ───
  // Compare current customizations against the committed (last-quoted) snapshot.
  const committed = version?.committed || {};
  const committedDays = committed.selectedDayOptions || {};
  const committedHotels = committed.selectedHotels || {};
  const dayChanges = Object.entries(selectedDayOptions)
    .filter(([di, opt]) => !committedDays[di] || committedDays[di].id !== opt.id)
    .map(([di, opt]) => ({
      kind: "day", key: di,
      title: `Day ${daysWithActivities[di]?.dayNum} · ${daysWithActivities[di]?.city}`,
      detail: (opt.activities || []).join(", "),
    }));
  const hotelChanges = Object.entries(selectedHotelOptions)
    // A different room in the same hotel is a change too, so compare rooms as
    // well as properties.
    .filter(([si, h]) => !committedHotels[si] || committedHotels[si].hotelId !== h.hotelId || committedHotels[si].roomId !== h.roomId)
    .map(([si, h]) => ({
      kind: "hotel", key: si,
      title: `Hotel · ${baseHotels[si]?.city || ""}`,
      detail: h.roomName ? `${h.hotelName} · ${h.roomName}` : h.hotelName,
    }));
  // The shape of the trip and its flights are changes too, once there is a
  // saved version to compare with.
  const cur = version?.customizations || {};
  const routeOf = (c) => (c?.builtItinerary?.route || []).map((r) => `${r.city} ${r.n}N`).join(" · ");
  const datesOf = (c) => c?.travelDates?.fromDate ? `${c.travelDates.fromDate.slice(0, 10)}:${c.travelDates.nights}` : "";
  const shapeChanges = !quoted ? [] : [
    routeOf(cur) !== routeOf(committed) && { kind: "trip", key: "route", title: "Route", detail: routeOf(cur) || "Changed" },
    datesOf(cur) !== datesOf(committed) && { kind: "trip", key: "dates", title: "Travel dates", detail: dateLabel },
  ].filter(Boolean);
  // One line per flight, against what was saved. A saved version that never
  // wrote its flights down had the default ones: none on a built trip, the
  // consultant's from Delhi on a ready-made one.
  const committedTf = committed.flights || (committed.builtItinerary ? { city: null, picks: {} } : { city: "Delhi", picks: {} });
  const flightLines = !quoted || !useNewFlights ? [] : flightChanges({
    legs: tfLegs, chosen: tfChosen, failed: tfTrip.failed, city: tf.city,
    before: committedTf,
    beforeLegs: committedTf.city && !Object.keys(committedTf.picks || {}).length ? legsFrom(committedTf.city) : [],
  });
  const flightChangesList = flightLines.map((l) => ({ kind: "flights", ...l }));
  const changes = [...shapeChanges, ...dayChanges, ...hotelChanges, ...flightChangesList];

  // ─── What new dates or a new route would change ───
  //
  // The trip is built for the new shape here, without saving anything, and
  // laid next to the one on screen: dates, route, then each hotel, the day
  // plans and every flight. This is what the review sheet reads out.
  const reviewTripChange = (kind, nextRoute, startIso) => {
    const preview = synthesizeItinerary({
      dest: it.dest, nights: routeNights(nextRoute), route: nextRoute, picksByCity: {},
      vibes: it._vibes || [], startDate: startIso, party: { travellers },
      id: it.custom ? it.id : undefined,
    });
    const day = (x) => x.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const span = (iso, n) => { const a = new Date(iso); const b = new Date(a.getTime() + n * 86400000); return `${day(a)} – ${day(b)}`; };
    const n0 = routeNights(tripRoute) || it.nights || 0;
    const n1 = routeNights(nextRoute);
    const datesMoved = String(startIso).slice(0, 10) !== new Date(tripStart).toISOString().slice(0, 10) || n0 !== n1;
    const why = datesMoved ? "the new dates" : "the new route";
    const count = (n, word) => `${n} ${word}`;
    const sections = [];

    // Hotels: by city, against what is on screen now (picks included).
    const nextHotels = getHotels(preview);
    const hl = { added: [], changed: [], kept: [], removed: [] };
    nextHotels.forEach((nh) => {
      const cur = hotels.find((h) => h.city === nh.city);
      if (!cur) hl.added.push({ name: nh.city, text: `New stay at ${nh.name}` });
      else if (cur.name !== nh.name) hl.changed.push({ name: nh.city, text: `${cur.name} changes to ${nh.name}` });
      else hl.kept.push({ name: nh.city, text: `${nh.name}, rooms and price checked again` });
    });
    hotels.filter((h) => !nextHotels.some((nh) => nh.city === h.city))
      .forEach((h) => hl.removed.push({ name: h.city, text: `${h.name} is removed`, off: true }));
    const hotelStatus = [
      hl.added.length && count(hl.added.length, "new"),
      hl.changed.length && count(hl.changed.length, "changed"),
      hl.removed.length && count(hl.removed.length, "removed"),
      hl.kept.length && count(hl.kept.length, "same"),
    ].filter(Boolean).join(" · ");
    const firstHotel = hl.added[0] || hl.changed[0] || hl.removed[0];
    sections.push({
      key: "hotels", label: "Hotels", status: hotelStatus,
      calm: !hl.added.length && !hl.changed.length && !hl.removed.length,
      sub: firstHotel ? `${firstHotel.name}: ${firstHotel.text}` : `Same hotels, rechecked for ${why}`,
      lines: [...hl.added, ...hl.changed, ...hl.removed, ...hl.kept],
    });

    // Day plans: added, removed or resized cities, and the days the couple
    // had changed, which go back to our picks.
    const nightsIn = (r) => Object.fromEntries(r.map((x) => [x.city, x.n]));
    const a0 = nightsIn(tripRoute);
    const b0 = nightsIn(nextRoute);
    const dl = { added: [], resized: [], removed: [] };
    nextRoute.forEach((x) => {
      if (!(x.city in a0)) dl.added.push({ name: x.city, text: `${x.n} new day${x.n === 1 ? "" : "s"} planned` });
      else if (a0[x.city] !== x.n) dl.resized.push({ name: x.city, text: `${a0[x.city]} nights become ${x.n}, days planned again` });
    });
    tripRoute.forEach((x) => { if (!(x.city in b0)) dl.removed.push({ name: x.city, text: `${x.n} day${x.n === 1 ? "" : "s"} removed`, off: true }); });
    const picked = Object.keys(selectedDayOptions).length;
    const dayLines = [...dl.added, ...dl.resized, ...dl.removed];
    if (!dayLines.length) dayLines.push({ name: null, text: `All ${n1 + 1} days planned again for ${why}` });
    if (picked) dayLines.push({ name: null, text: `${picked} day plan${picked === 1 ? "" : "s"} you changed go${picked === 1 ? "es" : ""} back to our picks` });
    const dayStatus = [
      dl.added.length && count(dl.added.length, "added"),
      dl.resized.length && count(dl.resized.length, "resized"),
      dl.removed.length && count(dl.removed.length, "removed"),
    ].filter(Boolean).join(" · ") || "Replanned";
    sections.push({
      key: "days", label: "Day plans", status: dayStatus,
      sub: dl.added[0] ? `${dl.added[0].name}: ${dl.added[0].text}` : dl.resized[0] ? `${dl.resized[0].name}: ${dl.resized[0].text}` : `Laid out again across ${n1 + 1} days`,
      lines: dayLines,
    });

    // Flights: the same lines the changes strip uses, worked out for the new
    // legs from the flights on the trip now.
    if (useNewFlights && tf.city && tfChosen.some(Boolean)) {
      const legs1 = getFlightLegs(preview, tf.city, legDateLabel(startIso))
        .filter((l) => l.type !== "internal" || (hop(preview.dest, l.fromCity, l.toCity)?.mode || "flight") === "flight");
      const now = { city: tf.city, picks: materialize(tfLegs, tfChosen, tfTrip.failed) };
      const r = resolveTrip(legs1, now.picks);
      const fl = flightChanges({ legs: legs1, chosen: r.chosen, failed: r.failed, city: tf.city, before: now });
      const moved = fl.filter((x) => /^Moved|^Now/.test(x.detail)).length;
      const added = fl.filter((x) => /^Added/.test(x.detail)).length;
      const removed = fl.filter((x) => /Removed|No flights/.test(x.detail)).length;
      const held = {};
      r.chosen.forEach((f) => { if (f?.pkg) held[f.pkg.id] = f.pkg; });
      const kept = Object.values(held);
      const lines = fl.map((x) => ({ name: x.title.replace(/^(Outbound|Return|Domestic) flight · /, ""), text: x.detail, off: /Removed/.test(x.detail) }));
      if (fl.length) kept.forEach((p) => lines.push({ name: null, text: `${p.name} ${p.kind === "round" ? "round trip" : p.kind === "whole" ? "whole trip" : "domestic flights"}: still booked together, priced again` }));
      const status = [
        moved && count(moved, "moved"),
        added && count(added, "new"),
        removed && count(removed, "removed"),
      ].filter(Boolean).join(" · ") || "No change";
      sections.push({
        key: "flights", label: "Flights", status, calm: !fl.length,
        sub: !fl.length ? "Your flights stay as they are" : kept.length ? `${kept.map((p) => p.name).join(", ")} deal${kept.length > 1 ? "s" : ""} kept` : "Same airlines where we can",
        lines: fl.length ? lines : [],
      });
    }

    // The version they have stays; the new one is the next number.
    const nums = (dealsCtx.getDeal(dealId)?.versions || []).map((v) => v.num || 0);
    // One of two unsaved options: confirming saves it as V1 first, so the
    // new dates or route land as V2.
    const vNow = picking ? 1 : (version?.num || 1);
    const vNew = picking ? 2 : Math.max(vNow, ...nums) + 1;
    const before = { v: vNow, label: version?.alt ? "Other option" : null, dates: span(tripStart, n0), nights: n0, route: tripRoute.map((x) => ({ city: x.city, n: x.n })), price: `₹${formatPrice(grandTotal)}` };
    const after = { v: vNew, dates: span(startIso, n1), nights: n1, route: nextRoute.map((x) => ({ city: x.city, n: x.n })), price: "Latest price on save" };
    return { kind, nextRoute, startIso, before, after, sections };
  };
  const hasChanges = changes.length > 0;
  // A plan our team made always shows its price, PDF and the consultant: there
  // is nothing for the customer to save on it.
  const validQuote = quoted && (sellerMade || (!hasChanges && !isExpired(version)));

  // Cost breakdown — splits the all-in grand total (the number shown in the
  // bottom bar) into the same headers as the price-quote PDF, reconciling
  // exactly back to that total. Land price already bakes in GST/TCS, so we
  // back those out rather than add on top.
  const landPP = !inDeal
    ? (Number(String(it.price).replace(/,/g, "")) || 0)
    : (validQuote ? (version.livePrice || 0) : (version.indicativePrice || 0));
  // A self-booked stay takes its hotel's own price off the trip, the same price
  // the hotel list shows, so picking a hotel again adds back what the list said.
  // Without a price to go on, hotels are ~62% of land, split by nights.
  const totalNights = it.days.reduce((a, d) => a + d.n, 0) || 1;
  const hotelPP = (idx) => {
    const held = stayPlan(it, idx, stayRooms.party, { hotelId: hotels[idx]?.hotelId, stayId: hotels[idx]?.roomId });
    const n = it.days[idx]?.n || 0;
    return held ? Math.round((held.stay.pricePerNight * n) / Math.max(1, travellers)) : Math.round(((landPP * 0.62) / totalNights) * n);
  };
  const hotelDeductionPP = [...selfBookedStays].reduce((s, idx) => s + hotelPP(idx), 0);
  const netLandPP = Math.max(0, landPP - hotelDeductionPP);
  const grandTotal = (netLandPP + flightPerPersonAll) * travellers;
  const flightsLine = flightPerPersonAll * travellers;
  const costSplit = (() => {
    const tcs = Math.round((grandTotal * 2) / 102);          // 2% added on top
    const discount = grandTotal > 60000 ? 5000 : 0;          // flat promo credit
    const gross = grandTotal - tcs + discount;               // pre-discount, pre-TCS
    const gst = Math.round((gross * 5) / 105);               // 5% within gross
    const nonFlight = gross - gst - flightsLine;             // hotels + activities
    const hotels = Math.round(nonFlight * 0.62);
    const activities = nonFlight - hotels;
    return { hotels, activities, flights: flightsLine, gst, discount, tcs, total: grandTotal };
  })();

  // Back to the saved shape of the trip: its route, dates, hotels and day
  // plans all came together, so they go back together.
  const revertShape = () => {
    dealsCtx.patchCustomizations(dealId, versionId, {
      builtItinerary: committed.builtItinerary,
      travelDates: committed.travelDates,
      selectedDayOptions: committedDays,
      selectedHotels: committedHotels,
    });
    setSelectedDayOptions(committedDays);
    setSelectedHotelOptions(committedHotels);
    setTravelDates(committed.travelDates || null);
    const backId = committed.builtItinerary?.id ?? dealsCtx.getDeal(dealId)?.itineraryId ?? it.id;
    if (backId !== it.id) navigate(`/itinerary/${backId}?dealId=${dealId}&versionId=${versionId}`, { replace: true });
  };

  // Revert one change back to the committed (last-version) value.
  const undoChange = (ch) => {
    if (ch.kind === "trip") { revertShape(); return; }
    if (ch.kind === "flights") {
      if (ch.revertAll) { dealsCtx.patchCustomizations(dealId, versionId, { flights: committed.flights }); return; }
      // Put back just this flight, as it was saved, or take it out again.
      const picks = materialize(tfLegs, tfChosen, tfTrip.failed);
      const cur = picks[ch.sig] || {};
      picks[ch.sig] = ch.restore
        ? { id: ch.restore.id, role: ch.restore.role, label: ch.restore.label, airline: ch.restore.airline || null, fare: ch.restore.fare ?? null, name: ch.restore.name || null, dep: ch.restore.dep || null, failed: false }
        : { ...cur, id: null, airline: null, fare: null, name: null, dep: null, failed: false };
      saveTf({ city: tf.city, picks });
      return;
    }
    if (ch.kind === "day") {
      setSelectedDayOptions(prev => {
        const next = { ...prev };
        if (committedDays[ch.key]) next[ch.key] = committedDays[ch.key]; else delete next[ch.key];
        return next;
      });
    } else {
      setSelectedHotelOptions(prev => {
        const next = { ...prev };
        if (committedHotels[ch.key]) next[ch.key] = committedHotels[ch.key]; else delete next[ch.key];
        return next;
      });
    }
  };

  // Discard all unsaved changes: revert to the quote, or drop the copy if never finalized.
  const handleDiscardChanges = () => {
    if (!quoted) { handleDiscardCopy(); return; }
    if (shapeChanges.length) revertShape();
    if (flightLines.length) dealsCtx.patchCustomizations(dealId, versionId, { flights: committed.flights });
    setSelectedDayOptions(committedDays);
    setSelectedHotelOptions(committedHotels);
    setShowChanges(false);
    showToast("Changes discarded · back to your quote");
  };

  // Upgrade drawer must show the SAME current hotels as the Hotels cards above it,
  // not the stub's own "current" entries.
  const upgradeInfoDisplay = {
    ...upgradeInfo,
    upgrades: upgradeInfo.upgrades.map(u => {
      const shown = hotels[u.cityIndex];
      if (!shown) return u;
      return {
        ...u,
        current: { ...u.current, name: shown.name, stars: shown.stars, type: shown.type, rating: shown.rating, img: shown.img },
      };
    }),
  };

  // What a day carries decides what can be said about it. A free day and a
  // departure day hold no tours, so nothing that describes a tour applies:
  // no rating, and the day is scored as the transfer it actually is rather
  // than off the stay's activity list. Used by the glance cards and the day
  // detail, so the two cannot drift apart.
  const dayIsFree = (day, i) => !selectedDayOptions[i] && (day.leisure || day.departure);
  // Demo switches, so the two empty states can be seen on a real trip:
  // ?unrated=5 shows Day 5 with no rating yet, ?noscore=6 shows Day 6 with no
  // score yet. Comma lists work too.
  const demoDays = (key) => new Set((params.get(key) || "").split(",").map(Number).filter(Boolean));
  const unratedDays = demoDays("unrated");
  const noScoreDays = demoDays("noscore");
  // The score (how the day feels) is for days with tours. A leisure day,
  // arrival or departure included, is not scored at all.
  const scoringForDay = (day, i) => {
    if (noScoreDays.has(day.dayNum) || dayIsFree(day, i)) return null;
    return getDayScoring(day, i, daysWithActivities);
  };
  const ratingForDay = (day, i) => (dayIsFree(day, i) || unratedDays.has(day.dayNum) ? null : dayRatingFor(day, i));
  // Any day built around a transfer (arriving, leaving, moving hotels) cannot
  // be changed: the rest of the day hangs off the drive. The bar inside the
  // day says why; the glance card only shows a lock. A trip that cannot be
  // edited at all is not "locked" day by day, so it says nothing.
  const lockReasonFor = (day, i) => {
    if (!editable) return null;
    const isFirst = i === 0;
    const isLast = i === daysWithActivities.length - 1;
    if (day.departure || isLast) return "Departure day, so it can't be changed.";
    if (isFirst) return "Arrival day, so it can't be changed.";
    if (day.transfers?.length) return "Hotel change day, so it can't be changed.";
    return null;
  };
  // Why a day has no rating, said where the rating would be.
  const dayKindFor = (day, i) => {
    if (dayIsFree(day, i)) return "No tours today";
    return ratingForDay(day, i) ? null : "Not rated yet";
  };
  // Dates on the glance cards only when they are the traveller's own. The
  // demo start date fills the day detail, but on the list it would read as a
  // booking somebody never made.
  // A saved plan already shows its dates at the top, so its days do too.
  const hasOwnDates = !!(inDeal || exploreStart || travelDates?.fromDate || (it.custom && it.startDate));
  const glanceDate = (i) => {
    const d = new Date(tripStart);
    d.setDate(d.getDate() + i);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  // The day detail screen takes days in its own shape. Built here so the day
  // deck can swipe across the whole trip without rebuilding on every swipe.
  const mediaDays = useMemo(() => toMediaDays(daysWithActivities, it.dest, {
    dateFor: (_day, i) => {
      const d = new Date(tripStart);
      d.setDate(d.getDate() + i);
      return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    },
    scoringFor: (day, i) => scoringForDay(day, i),
    lockFor: (day, i) => lockReasonFor(day, i),
  }), [daysWithActivities, it.dest, tripStart, editable, selectedDayOptions]);

  // Every plan on offer for the day being changed, as cards.

  // ─── Change Day handlers ───
  const pillHidden = pillAway || !!toast || topCustomiseSeen;

  const showToast = (message, undoData) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, undoData });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  // ─── Taking this trip ───
  //
  // The copy is a plan of its own from the moment it is made: its own deal, its
  // own version, its own dates and party, and every change door back open. The
  // trip it came from is untouched and stays unreadable-only, so the same one
  // can be taken again tomorrow by somebody else.
  // ─── Making it theirs ───
  //
  // One copy, its own deal and version, with the dates and the party they just
  // gave. Then one of two endings, and neither of them is a dialogue:
  //
  //   Everything available  the version is priced and saved on the spot, so
  //                         what they land on is a finished itinerary.
  //   A stay sold out       the version stays a draft and the trip opens with
  //                         the hotel marked, because the decision is theirs
  //                         and the screen they make it on is this one.
  const makeCopy = ({ startIso, adults, kids, rooms, nights, swaps }) => {
    const copy = copyOf(it, { startIso, adults, kids, rooms, nights, swaps });
    const travelers = adults + kids;
    const perPerson = Number(String(copy.price).replace(/,/g, "")) || 0;
    // A stay that is gone comes back as the nearest equivalent in the same
    // city, already in place. Handing somebody an itinerary with a hotel on it
    // that cannot be booked, and a note saying so, is worse than swapping it
    // and telling them what we swapped.
    const selectedHotelsOnCopy = {};
    (swaps || []).forEach(({ index, hotel }) => {
      if (!hotel) return;
      selectedHotelsOnCopy[index] = {
        hotelId: hotel.id,
        hotelName: hotel.name,
        roomName: hotel.roomType,
        image: hotel.images?.[0]?.url,
        bookingScore: hotel.bookingScore,
        stars: hotel.stars,
      };
    });
    const { dealId: newDeal, versionId: newVersion } = dealsCtx.createDeal({
      itineraryId: copy.id,
      dest: copy.dest,
      title: copy.name,
      img: copy.img,
      createdBy: "customer",
      customItinerary: copy,
      customizations: {
        selectedDayOptions: {}, selectedHotels: selectedHotelsOnCopy,
        travelDates: { fromDate: startIso, nights: copy.nights, travelers },
        builtItinerary: copy,
      },
      indicativePrice: perPerson,
    });
    // Nothing is left hanging now: the trip is complete on arrival, so it is
    // priced like any other finished copy.
    dealsCtx.requestPricing(newDeal, newVersion, perPerson);
    setCopyOpen(false);
    navigate(
      `/itinerary/${copy.id}?dealId=${newDeal}&versionId=${newVersion}&copied=1&saved=1`,
      { replace: true }
    );
  };

  // The copy lands on a screen that looks like any other plan, so it says once
  // where it came from, and says it again on each stay that had to move.
  //
  // The stays that moved ride on the trip itself. They used to ride in the
  // address bar, which held exactly one of them; a four-city trip over New
  // Year can lose two, and the second had nowhere to be said.
  const swapped = it.hotelSwaps || [];
  const swapFor = (i) => swapped.find((x) => x.index === i) || null;
  // Each strip closes on its own, and nothing remembers it: this is a note
  // about one arrival, not a setting.
  const [swapsSeen, setSwapsSeen] = useState([]);

  const greeted = useRef(false);
  // ─── Keyed off the url, not off the mount ───
  //
  // Both the trip being read and the copy it makes are this same component, so
  // React keeps the instance and swaps the route under it: no second mount, and
  // an effect with no dependencies never runs again. Which is why the toast
  // only ever appeared on a hard reload. It watches the flag instead.
  const copiedFlag = params.get("copied");
  useEffect(() => {
    if (greeted.current || copiedFlag !== "1") return;
    greeted.current = true;
    const moved = (it.hotelSwaps || []).length;
    showToast(moved
      ? `${moved === 1 ? "One hotel was" : `${moved} hotels were`} sold out on your dates, so we swapped ${moved === 1 ? "it" : "them"}.`
      : "Your itinerary is saved. Change anything and we will re-price it.");
    // A sold-out stay is the one thing on a new copy that needs them, so the
    // page goes to it rather than leaving the pulse to be found. A beat first,
    // so it scrolls over a page that has finished arriving.
    if (!moved) return;
    const t = setTimeout(() => {
      document.getElementById("hotels-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      // And the rail along to the first one. The stay that moved is rarely the
      // first card, and a pulse happening off the right edge is no help at all.
      const card = document.querySelector(`[data-stay="${it.hotelSwaps[0].index}"]`);
      const rail = card?.parentElement;
      if (card && rail) rail.scrollTo({ left: Math.max(0, card.offsetLeft - 16), behavior: "smooth" });
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiedFlag]);

  // ─── Saved on arrival ───
  // A trip fresh out of the wizard, or rebuilt for new dates or cities, lands
  // already saved. The toast says which version it became, then the flag goes
  // so a reload does not say it again. A copied trip has its own message.
  const savedFlag = params.get("saved");
  const fareNote = (d) => (d ? `. Latest flight fares are ${d > 0 ? "up" : "down"} ₹${formatPrice(Math.abs(d))}` : "");
  useEffect(() => {
    if (savedFlag !== "1" || copiedFlag === "1" || !version) return;
    showToast(`Itinerary saved as V${version.num}${fareNote(Number(params.get("fare")) || 0)}`);
    const next = new URLSearchParams(params);
    next.delete("saved");
    next.delete("fare");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedFlag, versionId]);

  // A trip rebuilt for confirmed new dates or a new route saves as it lands.
  const autosaveFlag = params.get("autosave");
  useEffect(() => {
    if (autosaveFlag !== "1" || !inDeal) return;
    const next = new URLSearchParams(params);
    next.delete("autosave");
    setParams(next, { replace: true });
    handleGetFinalPrice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autosaveFlag, it.id]);

  // How tall the bottom bar is right now. It changes as strips come and go, so
  // it is watched rather than read once.
  useEffect(() => {
    if (!footerEl) return;
    const read = () => setFooterH(footerEl.offsetHeight || 84);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(footerEl);
    return () => ro.disconnect();
  }, [footerEl]);

  // Watched rather than measured against a scroll position: the hero, the
  // nav and the details block are each their own height, and "has it gone"
  // is the actual question.
  useEffect(() => {
    if (!topCustomiseEl) { setTopCustomiseSeen(false); return undefined; }
    const io = new IntersectionObserver(([e]) => setTopCustomiseSeen(e.isIntersecting));
    io.observe(topCustomiseEl);
    return () => io.disconnect();
  }, [topCustomiseEl]);

  // Out of the way on the way down, back on the way up or the moment the page
  // stops moving. Coming back on a pause matters: somebody who scrolls to the
  // hotels and stops reading should still be able to see how to change them.
  useEffect(() => {
    if (!footerEl) return;
    let n = footerEl.parentElement;
    while (n) {
      const oy = getComputedStyle(n).overflowY;
      if (oy === "auto" || oy === "scroll") break;
      n = n.parentElement;
    }
    const sc = n;
    if (!sc) return;
    let last = sc.scrollTop;
    let idle;
    const onScroll = () => {
      const y = sc.scrollTop;
      const dy = y - last;
      // A few pixels of drift is a finger resting, not a scroll.
      if (Math.abs(dy) > 6) {
        setPillAway(dy > 0 && y > 140);
        last = y;
      }
      clearTimeout(idle);
      idle = setTimeout(() => setPillAway(false), 600);
    };
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); clearTimeout(idle); };
  }, [footerEl]);

  // Open the hotel-change flow, carrying deal context so the change lands back
  // in editing mode on this same copy.
  const dealQS = inDeal ? `&dealId=${dealId}&versionId=${versionId}` : "";
  const openHotelFlow = (stayIndex, currentHotelId) =>
    navigate(`/hotels/${it.id}/${stayIndex}?current=${encodeURIComponent(currentHotelId || "")}${dealQS}`);

  // Selecting a day option stages a confirmation; nothing changes until Continue.
  const handleChangeDaySelect = (dayIndex, option) => {
    setChangeDayIndex(null);
    setChangeDayPick(null);
    setPreviewDay(null);
    setAllCombosIndex(null);
    setPendingDayChange({ dayIndex, option });
  };

  // Apply the staged day change (from the confirm popup's Continue).
  const applyDayChange = () => {
    if (!pendingDayChange) return;
    const { dayIndex, option } = pendingDayChange;
    const previousOption = selectedDayOptions[dayIndex] || null;
    const next = { ...selectedDayOptions, [dayIndex]: option };
    setSelectedDayOptions(next);
    setPendingDayChange(null);

    // First edit on a plan that isn't yet a copy → start "your changes".
    if (!inDeal) {
      const { dealId: nd, versionId: nv } = dealsCtx.createDeal({
        itineraryId: it.id,
        dest: it.dest,
        title: it.route?.map(r => r.city).join(" · ") || `${it.dest} trip`,
        img: it.img,
        createdBy: "customer",
        customizations: { selectedDayOptions: next, selectedHotels: selectedHotelOptions, travelDates },
        indicativePrice: computePrice(it.price, next, selectedHotelOptions),
      });
      navigate(`/itinerary/${it.id}?dealId=${nd}&versionId=${nv}`);
      showToast(`Day ${daysWithActivities[dayIndex]?.dayNum} updated ✓ · your copy started ✦`);
      return;
    }

    const incremental = ((option.priceDelta || 0) - (previousOption?.priceDelta || 0)) * travellers;
    const pricePart = incremental !== 0
      ? ` · Trip total ${incremental > 0 ? "+" : "−"}₹${Math.abs(incremental).toLocaleString("en-IN")}`
      : "";
    showToast(
      `Day ${daysWithActivities[dayIndex]?.dayNum} updated ✓${pricePart}`,
      { dayIndex, previousOption }
    );
  };

  const handleUndo = () => {
    if (!toast?.undoData) return;
    if (toast.undoData.flights) {
      saveTf(toast.undoData.flights);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast(null);
      return;
    }
    const { dayIndex, previousOption } = toast.undoData;
    if (previousOption) {
      setSelectedDayOptions(prev => ({ ...prev, [dayIndex]: previousOption }));
    } else {
      setSelectedDayOptions(prev => {
        const next = { ...prev };
        delete next[dayIndex];
        return next;
      });
    }
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  };

  // Get current day data for the change-day sheet
  const changeDayData = changeDayIndex !== null
    ? (() => {
        const data = generateDayOptions(it, changeDayIndex, daysWithActivities);
        if (!data) return null;
        // If user previously selected a different option, mark it as current
        const prevSelected = selectedDayOptions[changeDayIndex];
        if (prevSelected) {
          data.options = data.options.map(opt => ({
            ...opt,
            isCurrent: opt.id === prevSelected.id,
          }));
        }
        return data;
      })()
    : null;

  const dayOptionCards = useMemo(() => {
    if (changeDayIndex === null || !changeDayData) return [];
    const combos = getAllDayCombinations(it, changeDayIndex, daysWithActivities)?.combinations || [];
    // The curated picks first, then the wider pool, dropping repeats of a plan
    // the traveller can already see.
    const seen = new Set();
    const plans = [];
    for (const p of [...(changeDayData.options || []), ...combos]) {
      const key = (p.activities || []).join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      plans.push(p);
    }
    return toDayOptions({ itinerary: it, dayIndex: changeDayIndex, plans, city: changeDayData.city });
  }, [changeDayIndex, changeDayData, it, daysWithActivities]);

  // The opened plan, shaped for the day detail screen.
  const optionMediaDays = useMemo(() => {
    if (!optionPreview || changeDayIndex === null) return [];
    const day = daysWithActivities[changeDayIndex];
    const pseudo = {
      dayNum: day?.dayNum,
      city: optionPreview.city,
      activities: optionPreview.activities.map((name, k) => ({
        name, img: optionPreview.images[k % (optionPreview.images.length || 1)],
      })),
    };
    return toMediaDays([pseudo], it.dest, {
      dateFor: () => {
        const d = new Date(tripStart);
        d.setDate(d.getDate() + changeDayIndex);
        return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      },
      scoringFor: () => optionScoring(getDayScoring(pseudo, 0, [pseudo]), optionPreview),
    });
  }, [optionPreview, changeDayIndex, daysWithActivities, it.dest, tripStart]);

  // Check if a day has alternate options available.
  const dayHasOptions = (dayIndex) => {
    const data = generateDayOptions(it, dayIndex, daysWithActivities);
    return data && data.options.length > 1;
  };
  // The days in a city whose plans include an activity, for "View plans".
  // Every day of the city comes back, in order; the ones that cannot take it
  // carry a reason, so the day step can show them greyed.
  const planDaysFor = (city, name) => {
    const want = String(name).toLowerCase();
    return daysWithActivities.map((d, i) => ({ d, i })).filter(({ d }) => d.city === city).map(({ d, i }) => {
      const lock = lockReasonFor(d, i);
      const plans = lock || !dayHasOptions(i) ? [] : [
        ...(generateDayOptions(it, i, daysWithActivities)?.options || []),
        ...(getAllDayCombinations(it, i, daysWithActivities)?.combinations || []),
      ].filter((p) => !p.isCurrent);
      const has = plans.some((p) => (p.activities || []).some((n) => n.toLowerCase() === want));
      const acts = (selectedDayOptions[i]?.activities || (d.activities || []).map((a) => a?.name || a)).filter(Boolean);
      return {
        index: i,
        dayNum: d.dayNum,
        date: hasOwnDates ? glanceDate(i) : null,
        now: acts.join(", "),
        free: dayIsFree(d, i) || !acts.length,
        reason: lock || (has ? null : "No plans with this activity"),
      };
    });
  };
  const openPlansFor = (name, city) => {
    const days = planDaysFor(city, name);
    const open = days.filter((x) => !x.reason);
    if (!open.length) return;
    if (open.length === 1) { setChangeDayPick(name); setChangeDayIndex(open[0].index); return; }
    setPopularDayPick({ name, days });
  };

  // ─── Deal actions ───
  const handleSaveToPlans = () => {
    const { dealId: nd, versionId: nv } = dealsCtx.createDeal({
      itineraryId: it.id,
      dest: it.dest,
      title: it.route?.map(r => r.city).join(" · ") || `${it.dest} trip`,
      img: it.img,
      customizations: { selectedDayOptions, travelDates },
      indicativePrice: computePrice(it.price, selectedDayOptions),
    });
    navigate(`/itinerary/${it.id}?dealId=${nd}&versionId=${nv}`);
    showToast("Saved to My Plans as a draft");
  };
  // "Get final price" / "Update quote" → instant quote + fresh PDF, in place.
  // The copy stays fully editable afterwards.
  // Going back to the option that was not chosen: it is saved as the next
  // version, built on it, and every version made so far is kept.
  const altNextNum = Math.max(1, ...((dealsCtx.getDeal(dealId)?.versions || []).map((v) => v.num || 0))) + 1;
  const switchToOption = () => {
    const { versionId: nv } = dealsCtx.forkVersion(dealId, versionId);
    dealsCtx.requestPricing(dealId, nv, version.livePrice ?? computePrice(it.price, selectedDayOptions, selectedHotelOptions));
    navigate(`/itinerary/${it.id}?dealId=${dealId}&versionId=${nv}&saved=1`, { replace: true });
  };

  const handleGetFinalPrice = () => {
    if (fetchingPrice) return;
    setFetchingPrice(true);
    // Prototype: a real-time availability + price check. Sold-out stays block the
    // lock until resolved; price increases auto-apply with a "change?" option.
    setTimeout(() => {
      // Everything checks out available at the indicative rates: nothing blocks
      // or bumps, so the final quote locks on the first tap.
      const resolved = new Set((hotels || []).map((_, i) => i));
      const raw = runLiveCheck(it, hotels, resolved);
      const clean = {
        ...raw,
        stays: raw.stays.map(s => ({ ...s, status: "clear", delta: 0 })),
        tour: { ...raw.tour, status: "clear", delta: 0 },
        soldOut: [], priceUps: [], hotelDelta: 0, totalDelta: 0, blocking: false,
      };
      setFetchingPrice(false);
      setLiveResult(clean);
      // Flights are fetched again with everything else: the fares on the
      // saved version are today's, and a fare that moved is said out loud.
      let fareDelta = 0;
      if (useNewFlights && tf.city && tfChosen.some(Boolean)) {
        const checked = tfChosen.map((f) => (f ? recheck(f) : null));
        fareDelta = checked.reduce((d, f) => d + (f?.was != null ? (f.price - f.was) * travellers : 0), 0);
        saveTf({ city: tf.city, picks: materialize(tfLegs, checked, tfTrip.failed) });
      }
      const saved = saveVersion({ fareDelta });
      if (saved === versionId) showToast(`Itinerary saved as V${picking ? 1 : version.num}${fareNote(fareDelta)}`);
    }, 1800);
  };

  // ─── Saving is a version ───
  //
  // A version that was never saved is saved as itself. One that was saved
  // already, and has had its day plans or hotels changed since, becomes the
  // next version: the edits go into the new one, and the old one goes back to
  // what it was when it was saved, so V3 still reads as V3 did. Returns the
  // version that was saved.
  const saveVersion = ({ stay = true, fareDelta = 0 } = {}) => {
    const live = computePrice(it.price, selectedDayOptions, selectedHotelOptions);
    if (!quoted) {
      // Saving one of the two starting options is the choice between them.
      if (picking) dealsCtx.chooseOption(dealId, versionId);
      dealsCtx.requestPricing(dealId, versionId, live);
      return versionId;
    }
    const { versionId: nextVer } = dealsCtx.forkVersion(dealId, versionId);
    dealsCtx.updateDraft(dealId, versionId, { customizations: version.committed });
    dealsCtx.requestPricing(dealId, nextVer, live);
    if (stay) navigate(`/itinerary/${it.id}?dealId=${dealId}&versionId=${nextVer}&saved=1${fareDelta ? `&fare=${fareDelta}` : ""}`, { replace: true });
    return nextVer;
  };
  const handleDownloadPdf = () => showToast(viewOnly
    ? "Itinerary PDF downloaded. No traveller details in it."
    : "Quote PDF downloaded (demo)");

  // ─── Planning a closed trip again ───
  //
  // The prices on a closed plan are the ones we quoted months ago, so nothing
  // here can be reused as it stands. Regenerate builds a NEW plan from this
  // one: same route, same length, today's prices.
  //
  // If the travel dates have gone by there is nothing to price until the
  // traveller says when, so we ask first. If they are still ahead we go
  // straight to pricing. Either way it lands on this same screen, priced, with
  // Save Itinerary where it always is. The closed plan is never touched.
  const [regen, setRegen] = useState(null);       // null | "dates" | "pricing"
  const [regenDate, setRegenDate] = useState("");
  const pastTripStart = version?.customizations?.travelDates?.fromDate;
  const datesPassed = pastTripStart ? new Date(pastTripStart).getTime() < Date.now() : true;

  // A country our team plans starts again with a request, not a new price.
  const startRegen = () => (isLeadDest(it.dest) ? navigate(`/plan?dest=${encodeURIComponent(it.dest)}`) : setRegen(datesPassed ? "dates" : "pricing"));

  useEffect(() => {
    if (regen !== "pricing") return;
    const t = setTimeout(() => {
      const fromDate = (regenDate ? new Date(regenDate) : new Date(pastTripStart || Date.now())).toISOString();
      const nights = version?.customizations?.travelDates?.nights ?? it.nights ?? 7;
      const travelers = version?.customizations?.travelDates?.travelers ?? 2;
      const { dealId: newDeal, versionId: newVersion } = dealsCtx.createDeal({
        itineraryId: it.id,
        dest: it.dest,
        title: it.name || it.dest,
        img: it.img,
        indicativePrice: Number(String(it.price || 0).replace(/[^0-9.]/g, "")) || 0,
        customizations: { travelDates: { fromDate, nights, travelers }, selectedDayOptions: {}, selectedHotels: {} },
      });
      setRegen(null);
      setRegenDate("");
      navigate(`/itinerary/${it.id}?dealId=${newDeal}&versionId=${newVersion}`);
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regen]);
  const handleDiscardCopy = () => {
    dealsCtx.discardVersion(dealId, versionId);
    navigate(`/itinerary/${it.id}`);
    showToast("Changes discarded · back to the original");
  };

  // ─── Back / leave guard ───
  // Only one open (un-finalized) version may live at a time, so leaving an edited
  // draft must resolve it: discard the changes, or create the itinerary (lock the
  // PDF). With no unsaved edits we just leave.
  const attemptLeave = () => {
    if (inDeal && hasChanges) { setLeavePrompt(true); return; }
    navigate(-1);
  };
  const createItineraryAndLeave = () => {
    saveVersion({ stay: false });
    setLeavePrompt(false);
    navigate(-1);
  };
  // Keep the edited version as a draft (edits already auto-persist) and leave.
  const saveDraftAndLeave = () => {
    setLeavePrompt(false);
    navigate(-1);
  };

  // ─── Partly booked: what is locked, item by item ───
  // Each booked flight and hotel is locked where it sits, with a tag that
  // explains. What each costs comes from the cost split below, so the
  // payment block adds up with the total.
  const stayNights = hotels.map((h, i) => (hotels.length === it.days.length ? it.days[i]?.n : 1) || 1);
  const allStayNights = stayNights.reduce((a, b) => a + b, 0) || 1;
  const partial = usePartial({
    deal: inDeal ? dealsCtx.getDeal(dealId) : null,
    dealId, dest: it.dest, travellers, dateLabel,
    routeText: it.days.map((d) => `${d.city} ${d.n}N`).join(" · "),
    fromCity: tf.city, frame: overlayFrame, total: grandTotal,
    legs: tfLegs.map((l) => ({ ...l, fromCity: airports[l.from]?.city || l.fromCity, toCity: airports[l.to]?.city || l.toCity })),
    chosen: tfChosen, stays: hotels,
    legAmount: (i) => (tfChosen[i]?.price || 0) * travellers,
    stayAmount: (i) => Math.round(costSplit.hotels * stayNights[i] / allStayNights),
    onConsultant: () => pointAt("consultant", null),
  });

  return (
    <div style={{ position: "relative" }}>

      {/* ═══ 1. Hero Image ═══ */}
      <div style={{ position: "relative", height: 240 }}>
        <img src={it.img} alt={it.dest} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 40%, rgba(0,0,0,0.75) 100%)" }} />
        {/* Top buttons */}
        <button onClick={attemptLeave} style={{ position: "absolute", top: 14, left: 14, width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.18)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={18} color="#fff" />
        </button>
        {wizardEditable && (
          <button data-tour="howitworks" onClick={() => setShowTour(true)} style={{ position: "absolute", top: 14, right: 14, display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 20, background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", cursor: "pointer", fontFamily: "inherit" }}>
            <HelpCircle size={12} color="#fff" />
            <span style={{ fontSize: 11, fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>How customising works</span>
          </button>
        )}
        {/* ─── One line, four things ───
            The trip's name, how long it is, the heart, and which version
            this is. They are the same kind of fact (what this screen is)
            and they belong on one line together. Who is going is not one of
            them: that reads below with the route and the dates, where the
            other two answers about the trip are. */}
        <div style={{ position: "absolute", bottom: 16, left: 16, right: 16, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
          <p style={{ fontSize: 22, fontWeight: 700, color: "#fff", margin: 0, lineHeight: "28px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span>{tripTitle} · <span style={{ fontWeight: 400 }}>{it.nights}N</span></span>
            {inDeal && versionId && (
              <SaveHeart onPhoto saved={dealsCtx.isWished(versionId)} onToggle={() => dealsCtx.toggleWish(versionId)} style={{ margin: "-2px -6px -2px 0" }} />
            )}
            {/* Which version this is, beside the heart. A trip that has been
                rebuilt a few times has several, and the number is how
                somebody tells the one they are reading from the one they
                remember. Only once it is priced: before that there is
                nothing to be a second version of. */}
            {(quoted || picking) && (
              <span style={{
                fontSize: 12, fontWeight: 800, color: "#fff",
                background: "rgba(255,255,255,0.24)", border: "1px solid rgba(255,255,255,0.35)",
                backdropFilter: "blur(8px)", borderRadius: 999, padding: "2px 10px", letterSpacing: 0.4,
              }}>
                {picking ? `Option ${version.num}` : versionLabel(version)}
              </span>
            )}
          </p>
          {/* No play button here. Every day card below carries its own
              videos, which is where somebody looking for them is already
              looking, and a control in the hero only competes with the one
              thing the screen is for. */}
        </div>
      </div>

      {/* ═══ 2.5 Section nav ═══
          Anchored here and lifted out of the flow, so it takes no space in the
          overview. It shows itself once the day plan comes up to meet it.
          The hotel page's chip, so jumping from the trip to a hotel and back is
          the same control twice rather than two that look unrelated. */}
      <SectionNav sections={navSections} elFor={elForSection} variant="soft" />

      {/* ─── The trip, in two lines ───
          Cities first, because that is the trip, and the one that says out loud
          what tapping it does: the other two open a sheet and come straight
          back, where this one opens a screen and rebuilds the plan.
          Dates and travellers share the second line. Labelled rows read nicely
          and cost three lines between them, which pushed the itinerary itself
          below the fold, and an icon says "when" and "how many" perfectly well
          next to a date and a number. */}
      {/* ─── The same three facts, read ───
          A trip being read opens on the same three answers in the same places:
          the cities with their nights across the top, the dates and the party
          under them. Same boxes, same order, same type. What is gone is the
          caret and the press: there is nothing here to set, so nothing here
          says it can be. */}
      {viewOnly ? (
        <ReadSummary
          days={it.days}
          plans={daysWithActivities}
          travellers={travellers}
          stays={hotels.length}
          flights={readFlights}
          total={grandTotal}
          onBreakdown={() => document.getElementById("cost-breakdown")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        />
      ) : (wizardEditable || partialOn) ? (
        /* ─── Dates first, route under it ───
            The dates and who is going are the line somebody checks, so
            they are the line in black. The route is the line somebody
            reads, and it sits under them in grey at the smaller size.

            The route wraps rather than counting. It used to measure
            itself against the width it had and fall back to "+1 city"
            once it ran out, which saves a line and loses the city that
            somebody might be opening this screen to change. Four cities
            over two lines costs seventeen pixels and names all four.

            No icons on either line. A calendar beside a date and a pin
            beside a list of places say nothing the words have not already
            said. */
        <div style={{ padding: "12px 16px 10px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: C.head }}>
              {dateLabel} · <span data-testid="hero-party">{travellers} traveller{travellers > 1 ? "s" : ""}</span>
            </p>
            <p data-testid="trip-route" style={{
              margin: "3px 0 0", fontSize: 12.5, fontWeight: 500, color: C.sub, lineHeight: "18px",
            }}>
              {it.days.map((d) => `${d.city} ${d.n}N`).join("  ·  ")}
            </p>
          </div>
          {/* ─── Outlined, not filled ───
              The ink pill had the weight of a primary action, which this
              is not: buying the trip is, and that button is in the bar at
              the foot. An outline with the pencil in it says the same
              thing at the weight the thing deserves, and it is the shape
              the rest of the app uses for "change this".

              The floating one stays filled. It has a photograph and a day
              plan behind it and has to be found; this one is sitting in
              white space next to the words it edits. */}
          {partialOn ? null : (
          <button
            ref={setTopCustomiseEl}
            data-tour="edit"
            data-testid="customise-top"
            onClick={() => setCustomiseOpen(true)}
            style={{
              flexShrink: 0, alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6,
              padding: "8px 13px 8px 11px", borderRadius: 999,
              border: `1.5px solid ${C.p300}`, background: C.white, color: C.p600,
              cursor: "pointer", fontFamily: "inherit",
              fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap",
            }}
          >
            <Pencil size={13} color={C.p600} /> Customise
          </button>
          )}
        </div>
      ) : (
      <div style={{ padding: "12px 16px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          {frozen ? (
            /* A built plan — one "Edit" entry (right) routes back to the wizard.
               A closed plan shows the same line with nothing to tap. */
            <p style={{ fontSize: 13, fontWeight: 600, color: C.head, margin: 0 }}>
              {dateLabel} · {travellers} traveller{travellers > 1 ? "s" : ""}
            </p>
          ) : inDeal ? (
            /* A curated saved plan — dates/travellers editable inline (tap the pencil) */
            <button onClick={() => setShowTripSheet(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: 0, border: "none", background: "none", cursor: "pointer", fontFamily: "inherit" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.head }}>{exploreStart ? exploreDateLabel : dateLabel} · {exploreStart ? explorePax : travellers} traveller{(exploreStart ? explorePax : travellers) > 1 ? "s" : ""}</span>
              <Pencil size={12} color={C.p600} />
            </button>
          ) : exploreStart ? (
            /* Explore: dates/party filled inline — show them, tap to edit */
            <button onClick={() => setShowTripSheet(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: 0, border: "none", background: "none", cursor: "pointer", fontFamily: "inherit" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.head }}>{exploreDateLabel} · {explorePax} traveller{explorePax > 1 ? "s" : ""}</span>
              <Pencil size={12} color={C.p600} />
            </button>
          ) : (
            /* Explore: we don't have the customer's dates/party yet — prompt to add (inline, no login) */
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[{ icon: <Calendar size={12} />, label: "Add travel dates" }, { icon: <Users size={12} />, label: "Add travellers" }].map(c => (
                <button key={c.label} onClick={() => navigate(`/build?dest=${encodeURIComponent(it.dest)}&skipActivities=1`)} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: C.p600, border: `1px dashed ${C.p300}`, borderRadius: 20, padding: "5px 10px", background: C.white, cursor: "pointer", fontFamily: "inherit" }}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          )}
          <p style={{ fontSize: 12.5, color: C.sub, margin: "3px 0 0", lineHeight: "17px" }}>{it.days.map(d => `${d.city} ${d.n}N`).join("  ·  ")}</p>
          {sellerMade && !closedDeal && (
            <p data-testid="seller-made-note" style={{ fontSize: 12.5, color: C.sub, margin: "8px 0 0", lineHeight: "17px" }}>
              Made for you by your travel consultant. Want a change? Call them.
            </p>
          )}
        </div>
      </div>
      )}

      {/* Inline trip-details sheet (explore) — set dates/travellers without login */}
      {showTripSheet && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div onClick={() => setShowTripSheet(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }} />
          <div style={{ position: "relative", background: C.white, borderRadius: "20px 20px 0 0", padding: "18px 18px 28px", maxWidth: 420, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: C.head, margin: 0 }}>Trip details</p>
              <button onClick={() => setShowTripSheet(false)} style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}><XIcon size={20} color={C.sub} /></button>
            </div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.sub, marginBottom: 6 }}>Start date</label>
            <input type="date" value={exploreStart} onChange={(e) => setExploreStart(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", borderRadius: 10, border: `1px solid ${C.div}`, fontSize: 14, color: C.head, fontFamily: "inherit", marginBottom: 16 }} />
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.sub, marginBottom: 6 }}>Travellers</label>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", border: `1px solid ${C.div}`, borderRadius: 10, padding: "8px 12px", marginBottom: 20 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: C.head }}>{explorePax} traveller{explorePax > 1 ? "s" : ""}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <button onClick={() => setExplorePax(p => Math.max(1, p - 1))} style={{ width: 30, height: 30, borderRadius: "50%", border: `1px solid ${C.div}`, background: C.white, display: "grid", placeItems: "center", cursor: "pointer" }}><Minus size={15} color={C.head} /></button>
                <button onClick={() => setExplorePax(p => Math.min(12, p + 1))} style={{ width: 30, height: 30, borderRadius: "50%", border: "none", background: C.p600, display: "grid", placeItems: "center", cursor: "pointer" }}><Plus size={15} color="#fff" /></button>
              </div>
            </div>
            <button onClick={() => setShowTripSheet(false)} disabled={!exploreStart} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: exploreStart ? C.p600 : C.div, color: exploreStart ? "#fff" : C.inact, fontSize: 15, fontWeight: 700, cursor: exploreStart ? "pointer" : "not-allowed", fontFamily: "inherit" }}>Done</button>
          </div>
        </div>
      )}

      {/* Only while part of the trip waits on the customer's consent. */}
      {partial.topStrip}
      {/* Who is planning this trip, at the top of it. */}
      {together.strip}
      <CoverageLine dest={it.dest} cov={coverage} onView={() => setCoverageOpen(true)} />
      <Divider />

      {/* ═══ 3. Itinerary at a Glance ═══ */}
      <div ref={setSectionEl("itinerary")} style={{ padding: "0 16px" }}>
        {noteOpen && (
          <MissedPicksNote
            report={actReport}
            dest={it.dest}
            variant={noteVariant}
            onClose={() => setNoteOpen(false)}
            onFix={() => customise("cities")}
          />
        )}
        <p style={{ fontSize: 17, fontWeight: 700, color: C.head, marginBottom: 16 }}>Itinerary at a glance</p>
        {/* Every day shows upfront now. The poster-left card carries the day's
            video count, pace, rating and any heads-up note, so there is nothing
            left to hide behind a "Read more". */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* A note earns its place once. Repeating the same warning on three
              days running is noise, and it teaches people to skip the band. */}
          {(() => { return daysWithActivities.map((day, i) => {
            const swapped = selectedDayOptions[i];
            // What a day carries decides what the card can say about it.
            //   tours    → pace, rating, videos, and alternatives to swap to
            //   transfer → a pace (the drive shapes the day) but nothing rated
            //              and nothing to swap
            //   neither  → a free day: no pace, no rating, but you can still
            //              add tours to it
            const free = dayIsFree(day, i);
            const isFirst = i === 0;
            const isLast = i === daysWithActivities.length - 1;
            const hasTransfer = !!day.transfers?.length || isFirst || isLast;
            const acts = swapped ? swapped.activities : (day.activities || []);
            const scoring = scoringForDay(day, i);

            // One video per activity, the same count the day detail screen shows.
            const videoCount = free ? 0 : acts.length;
            const poster = day.activities?.[0]?.img || day.transfers?.[0]?.img || it.img;

            let lines;
            if (free) {
              lines = [day.departure
                ? "Checkout, then transfer to the airport"
                : day.transfers?.length
                  ? `Transfer to ${day.transfers[0].to}, then the day is yours`
                  : "Leisure day, the day is yours"];
            } else if (swapped) {
              lines = [swapped.activities.join(", ")];
            } else {
              lines = getDayTours(day, i, daysWithActivities)
                .map((t) => t.items.filter((x) => x.actIdx != null && !x.onTap).map((x) => x.name).join(", "))
                .filter(Boolean);
            }

            // After the last day in a city: what other travellers add there.
            // Only on a trip that can still change.
            const lastInCity = isLast || daysWithActivities[i + 1]?.city !== day.city;
            const cityNames = lastInCity
              ? daysWithActivities.filter((d) => d.city === day.city)
                  .flatMap((d) => (d.activities || []).map((a) => a?.name || a?.title || a))
              : null;

            return (
              <Fragment key={i}>
              <GlanceDayCard
                testId={`day-details-${i}`}
                changeTestId={`change-day-${i}`}
                dayNum={day.dayNum}
                city={day.city}
                date={hasOwnDates ? glanceDate(i) : null}
                locked={!!lockReasonFor(day, i)}
                kind={dayKindFor(day, i)}
                lines={lines}
                poster={poster}
                videoCount={videoCount}
                pace={scoring?.pace.label}
                paceLevel={scoring?.pace.level}
                rating={ratingForDay(day, i)}
                // A transfer day has nothing to swap. A free day does: the
                // alternatives are tours you can add to it.
                canChange={editable && dayHasOptions(i) && !lockReasonFor(day, i)}
                onOpen={() => { setDayDetailJump(null); setDayDetailIndex(i); }}
                onOpenReviews={() => { setDayDetailJump("reviews"); setDayDetailIndex(i); }}
                onChange={() => setChangeDayIndex(i)}
              />
              {SHOW_POPULAR_ACTIVITIES && lastInCity && editable && (
                <PopularActivities
                  dest={it.dest}
                  city={day.city}
                  exclude={cityNames}
                  onOpen={(act) => setPopularAct({ act, city: day.city })}
                  canPlan={(name) => planDaysFor(day.city, name).some((x) => !x.reason)}
                  onPlans={(act) => openPlansFor(act.name, day.city)}
                />
              )}
              </Fragment>
            );
          }); })()}
        </div>
        {isVietnam && (
          <button
            onClick={() => { setDrawerActiveDay(0); setShowDayWiseDrawer(true); }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              width: "100%", marginTop: 16, padding: "12px 16px",
              background: "#fff", border: `1px solid ${C.div}`, borderRadius: 12,
              fontSize: 13, fontWeight: 600, color: C.head, cursor: "pointer", fontFamily: "inherit",
            }}
          >
            <Play size={12} color={C.p600} fill={C.p600} />
            View day-wise itinerary
            <ChevronRight size={14} color={C.sub} />
          </button>
        )}
      </div>

      {/* Other shapes of this trip: more relaxed, one more place, one more
          night. Each makes a new itinerary, so only on a plan that can be
          rebuilt into a new version. */}
      {wizardEditable && (
        <>
          <Divider />
          <BetterTrip
            dest={it.dest}
            route={tripRoute}
            onPick={(card) => setTripChange(reviewTripChange("route", card.route, tripStart))}
            // The ideas take 20 to 30 seconds in the app, so the prototype
            // waits 25 the first time a trip opens in a visit, then keeps
            // them. ?btload=N sets the wait every time (0: none);
            // ?btfail=relaxed (or all) fails a row once; ?btlook= picks
            // another look (route, map, scene, photo).
            loadMs={params.has("btload") ? Number(params.get("btload")) * 1000 || null : 25000}
            cacheKey={params.has("btload") ? null : `30s_bt_${dealId || id}_${versionId || ""}_${tripRoute.map((r) => `${r.city}${r.n}`).join("-")}`}
            failKey={params.get("btfail")}
            look={params.get("btlook") || "deal"}
          />
        </>
      )}

      <Divider />

      {/* ═══ 4. Hotels ═══ */}
      <div id="hotels-section" ref={setSectionEl("hotels")} style={{ scrollMarginTop: 62 }}>
        {/* Every hotel booked: said once, here, rather than on each card. */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 16px", marginBottom: 12 }}>
          <p style={{ flex: 1, fontSize: 17, fontWeight: 700, color: C.head, margin: 0 }}>Hotels</p>
          {partial.allHotels && <BookedChip label="All hotels booked" tip={partial.tip("hotel", "booked", true)} />}
        </div>
        {/* How many rooms, said once for the whole trip. The same number at
            every hotel is one line; a city that needs more is named. A couple
            in one room needs no line. */}
        {stayRooms.group && roomCounts.length > 0 && (
          <p data-testid="hotels-rooms-line" style={{ margin: "-6px 16px 12px", display: "flex", alignItems: "flex-start", gap: 6, fontSize: 12.5, color: C.sub, lineHeight: "17px" }}>
            <BedDouble size={14} color={C.sub} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              {roomCounts.length === 1
                ? <><b style={{ color: C.head, fontWeight: 700 }}>{roomsLabel(roomCounts[0])}</b> at every hotel</>
                : roomCounts.map((n, k) => (
                  <span key={n}>{k ? "; " : ""}<b style={{ color: C.head, fontWeight: 700 }}>{roomsLabel(n)}</b> in {listOf(roomsByCount[n])}</span>
                ))}
              , for {stayRooms.guests}
            </span>
          </p>
        )}

        <div
          className="hs"
          // Which card is in view, so the picks under the row follow it. Cards
          // are 280 wide with a 12 gap.
          onScroll={(e) => setHotelInView(Math.min(hotels.length - 1, Math.round(e.currentTarget.scrollLeft / 292)))}
          style={{ gap: 12, paddingLeft: 16, paddingRight: 16 }}
        >
          {hotels.map((h, i) => {
            const selfBooked = selfBookedStays.has(i);
            const ls = stayState(liveResult, i);
            // Either the live check found it, or the copy arrived knowing the
            // stay was gone on these dates. Same badge, same way out.
            const soldOut = ls && ls.status === "sold_out";
            // A stay the copy arrived having already replaced. The card shows
            // the hotel that is on the trip; the strip under it says which one
            // it stands in for.
            const swap = swapFor(i);
            const swapOpen = !!swap && !swapsSeen.includes(i);
            if (selfBooked) {
              return (
                <div key={i} style={{ width: 280, minWidth: 280, flexShrink: 0 }}>
                  <div style={{ borderRadius: 14, border: `1px dashed ${C.div}`, background: C.bg, padding: "12px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.sub }}>{h.dayRange} · {h.city}</span>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.head, margin: "4px 0 0" }}>You're booking this stay</p>
                    <p style={{ fontSize: 12, color: C.sub, margin: 0, lineHeight: "17px", flex: 1 }}>We won't arrange a hotel in {h.city}. It's removed from your total. Changed your mind? Pick any hotel and we'll book it.</p>
                    {editable && (
                      <button data-testid={`self-booked-pick-${i}`} onClick={() => openHotelFlow(i, "")} style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 20, border: `1px solid ${C.div}`, background: C.white, color: C.p600, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                        <Plus size={13} /> Choose a hotel
                      </button>
                    )}
                  </div>
                </div>
              );
            }
            return (
            <div key={i} data-stay={i} style={{
              width: 280, minWidth: 280, flexShrink: 0,
              // A stay the copy arrived knowing was gone. The toast said it on
              // the way in and then left; this is what is still saying it
              // afterwards, so nobody has to remember which city it was.
              borderRadius: 14,
              animation: swapOpen ? "soldPulse 1.7s ease-out 4" : undefined,
            }}>
              <HotelStayCard
                image={h.img}
                imageAlt={h.name}
                dayLabel={h.dayRange}
                soldOut={soldOut}
                topRightBadge={partial.hotelLock(i) && !partial.allHotels ? (
                  <BookedChip onPhoto status={partial.hotelLock(i)} tip={partial.tip("hotel", partial.hotelLock(i))} />
                ) : soldOut ? (
                  <span style={{ background: C.p600, color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999, letterSpacing: "0.3px", boxShadow: "0 1px 6px rgba(0,0,0,0.25)" }}>Sold out</span>
                ) : undefined}
                stars={h.stars}
                ratingScore={h.rating}
                name={h.name}
                roomType={h.type}
                rooms={h.rooms}
                roomsNode={h.plan && (
                  <>
                    <RoomsLine stay={h.plan.stay} meal />
                    <RoomsNote stayKey={`${it.id}-${i}`}>{roomsNote({ stays: h.plan.stays, party: stayRooms.party, city: h.city, cityFits: h.plan.cityFits })}</RoomsNote>
                  </>
                )}
                city={h.city}
                freeCancellation={h.freeCancellation}
                saved={wishlist.isSaved("hotel", it.dest, h.name)}
                onSave={() => wishlist.toggle("hotel", it.dest, h.name, { name: h.name, img: h.img, sub: `${h.city}${h.stars ? ` · ${h.stars}-star` : ""}`, city: h.city, stars: h.stars, score: h.rating })}
                to={`/hotel-detail/${it.id}/${i}/${encodeURIComponent(h.hotelId || "")}?current=${encodeURIComponent(h.hotelId || "")}${h.roomId ? `&room=${encodeURIComponent(h.roomId)}` : ""}${dealQS}${viewOnly || sellerMade || partial.hotelLock(i) ? "&view=1" : ""}${partial.hotelLock(i) === "booked" ? "&booked=1" : ""}`}
                footer={
                  <>
                    {swapOpen && (
                      <div data-testid={`hotel-swapped-${i}`} style={{
                        display: "flex", alignItems: "flex-start", gap: 7, marginTop: 8,
                        background: "#FFFAEB", border: "1px solid #FEDF89", borderRadius: 9, padding: "7px 8px 7px 9px",
                      }}>
                        <ArrowLeftRight size={12} color="#B54708" strokeWidth={2.3} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, lineHeight: "16px", color: "#93370D", fontWeight: 600 }}>
                          {swap.from} is sold out on your dates. We put this one in its place.
                        </span>
                        <button
                          aria-label="Dismiss"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSwapsSeen((prev) => [...prev, i]); }}
                          style={{ flexShrink: 0, border: "none", background: "none", padding: 0, cursor: "pointer", display: "flex", marginTop: 1 }}
                        >
                          <XIcon size={13} color="#B54708" />
                        </button>
                      </div>
                    )}
                    {ls?.status === "price_up" && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#FFF4ED", border: "1px solid #FED7AA", borderRadius: 8, padding: "6px 8px", marginTop: 4 }}>
                        <AlertTriangle size={13} color="#EA580C" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: 11.5, color: "#C2410C", fontWeight: 700, lineHeight: "15px" }}>
                          Price rose +₹{ls.delta.toLocaleString("en-IN")}/person since you saved
                        </span>
                      </div>
                    )}
                    {partial.hotelLock(i) === "booked" && (
                      <div style={{ marginTop: 8 }}><VoucherLink /></div>
                    )}
                    {editable && !partial.hotelLock(i) && (
                      <span
                        data-tour="change-hotel"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); openHotelFlow(i, h.hotelId); }}
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.p600, marginTop: 8, alignSelf: "flex-start" }}
                      >
                        <ArrowLeftRight size={13} color={C.p600} />
                        Change hotel
                      </span>
                    )}
                    {h.inclusions && (
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setInclHotel(h); }}
                        style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 0", border: "none", background: "none", color: C.p600, fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
                      >
                        <Sparkles size={13} color={C.p600} />
                        View special inclusions
                      </button>
                    )}
                  </>
                }
              />
            </div>
            );
          })}
        </div>

        {/* Special inclusions live behind a per-hotel CTA on the card (drawer),
            keeping this area free for the hotel-upgrade banner below. */}

        {/* Sold-out is communicated on the hotel card itself (badge) + toast; no section banner. */}

        {/* Single hotel-upgrade banner (per-card chips removed) */}
        {upgradeInfo.upgradeCount >= 1 && !hotels.every((h, i) => partial.hotelLock(i)) && (
          <div onClick={() => setShowUpgradeDrawer(true)} style={{
            margin: "16px 16px 0", background: "linear-gradient(135deg, #FFF8E7 0%, #FFF1D6 100%)", border: "1.5px solid #E8D5A3",
            borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", background: C.white,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <Sparkles size={16} color="#B8860B" strokeWidth={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.head, display: "flex", alignItems: "center", gap: 2, lineHeight: "18px" }}>
                Hotel upgrades available
              </span>
              <span style={{ fontSize: 12, color: C.sub, fontWeight: 500, lineHeight: "16px", marginTop: 2, display: "flex", alignItems: "center", gap: 2 }}>
                Upgrade to 5<Star size={9} fill="#F5A623" stroke="#F5A623" strokeWidth={1.5} /> from <span style={{ color: "#B8860B", fontWeight: 600 }}>+₹{Math.min(...upgradeInfo.upgrades.map(u => u.totalDelta)).toLocaleString("en-IN")}</span>
              </span>
            </div>
            <span style={{ fontSize: 12, color: "#B8860B", fontWeight: 600, whiteSpace: "nowrap" }}>View upgrade</span>
          </div>
        )}
      </div>

      <Divider />

      {/* ═══ Plan together ═══
          Only on a saved trip of their own (see `together` above): not on
          somebody else's trip, a closed plan, or an option not yet saved. */}
      {hasTogether && (
        <>
          <div ref={setSectionEl("together")}>
            {together.section}
          </div>
          {together.overlays}
          <Divider />
        </>
      )}

      {/* ═══ 5. Flights ═══
          Gone entirely on a copied trip. Showing an empty flights section, or
          one with somebody else's fares in it, invites a tap we cannot answer. */}
      {!noFlights && !picking && (
      <>
      <div id="flights-section" ref={setSectionEl("flights")}>
      {useNewFlights ? (
        <FlightsSection legs={tfLegs} chosen={tfChosen} changed={tfTrip.changed} failed={tfTrip.failed} failedNow={tfTrip.failedNow} dropped={tfTrip.dropped} cause={tfTrip.cause} refreshing={flightsRefreshing} readOnly={sellerMade} saved={validQuote} city={tf.city} travellers={travellers} startISO={tripStart} consultant={consultant} {...flightHandlers}
          lockFor={partial.on ? partial.flightLock : null}
          chipFor={(i) => (partial.allFlights ? null : <BookedChip status={partial.flightLock(i)} tip={partial.tip("flight", partial.flightLock(i))} />)}
          voucherFor={(i) => (partial.flightLock(i) === "booked" ? <VoucherLink /> : null)}
          banner={partial.allFlights ? <BookedChip label="All flights booked" tip={partial.tip("flight", "booked", true)} /> : null}
          cityLocked={partial.cityLocked} />
      ) : (() => {
        const padCard = { border: `1px solid ${C.div}`, borderRadius: 16, background: C.white, boxShadow: "0 4px 4px -2px rgba(0,0,0,0.06)", padding: "12px 14px 14px" };
        const changeStyle = { display: "inline-flex", alignItems: "center", gap: 1, flexShrink: 0, fontSize: 12.5, fontWeight: 600, color: C.p600, textDecoration: "none", border: `1px solid ${C.div}`, borderRadius: 20, padding: "5px 12px", background: C.white };
        const divider = <div style={{ borderTop: `1px solid ${C.div}`, margin: "12px 0" }} />;
        // ─── No fare on a trip being read ───
        //
        // The flights on somebody else's trip were bought on their dates. A
        // price beside them is a number this reader cannot have, so the row
        // keeps whatever control it was given and drops the fare. With neither,
        // there is no row at all.
        const priceRow = (price, left) => viewOnly ? (left || null) : (
          <div style={{ display: "flex", justifyContent: left ? "space-between" : "flex-end", alignItems: "baseline", gap: 8 }}>
            {left}
            <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: C.head }}>₹{formatPrice(price)}</span>
              <span style={{ fontSize: 12, color: C.sub }}>/Person</span>
            </div>
          </div>
        );
        // Per-leg airline header — airline shown ON its own flight so the carrier
        // for each leg is unambiguous. Optional trailing control (Remove).
        const legHead = (label, f, control) => (
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.sub, textTransform: "uppercase", letterSpacing: ".3px", flexShrink: 0 }}>{label}</span>
            <span style={{ flex: 1, textAlign: "right", fontSize: 12.5, fontWeight: 600, color: C.head, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f?.airline}</span>
            {control}
          </div>
        );

        const homeQS = `&home=${encodeURIComponent(departureCity)}`;
        const outTo = `/flights/${it.id}/${intlOutIdx}?current=${encodeURIComponent(selOut?.id || "")}${dealQS}${homeQS}`;
        // Per-leg "Change" — selection is one flight at a time, so each leg links
        // to its own single-leg chooser (one-way mode).
        // Nothing on a trip being read is changeable, flights least of all:
        // they are the one part a copy cannot carry, so the screen does not
        // offer to swap them.
        const changeCtrl = (legIdx, f) => viewOnly ? null : (
          <Link to={`/flights/${it.id}/${legIdx}?current=${encodeURIComponent(f?.id || "")}${dealQS}${homeQS}&mode=oneway`} style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, fontSize: 12, fontWeight: 600, color: C.p600, textDecoration: "none" }}>
            <ArrowLeftRight size={13} /> Change
          </Link>
        );

        const removeBtn = (onClick) => viewOnly ? null : (
          <button onClick={onClick} aria-label="Remove flight" style={{ display: "inline-flex", alignItems: "center", gap: 2, flexShrink: 0, fontSize: 12, fontWeight: 600, color: C.sub, border: "none", background: "none", padding: 0, cursor: "pointer", fontFamily: "inherit" }}>
            <XIcon size={12} /> Remove
          </button>
        );
        const addEmpty = (label, onClick) => viewOnly ? null : (
          <button onClick={onClick} style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "24px 14px", border: `1.5px dashed ${C.p300}`, borderRadius: 16, background: C.white, color: C.p600, fontSize: 13.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            <Plus size={18} /> Add {label} flight
          </button>
        );
        // One-way leg card (with per-leg Change + Remove) or an empty add slot.
        const owCard = (f, added, setAdded, label, legIdx) => (added && f) ? (
          <div style={padCard}>
            {legHead(label, f, removeBtn(() => setAdded(false)))}
            <FlightLegRow f={f} />
            {divider}
            {priceRow(f.price, changeCtrl(legIdx, f))}
          </div>
        ) : addEmpty(label.toLowerCase(), () => setAdded(true));

        // Kebab menu: lets the customer hand flight booking back to themselves
        // (drops flights from our package + cost) or undo that.
        const flightsMenu = viewOnly ? null : (
          <div style={{ position: "relative" }}>
            <button onClick={() => setFlightsMenuOpen(o => !o)} aria-label="Flight options" style={{ width: 30, height: 30, borderRadius: "50%", border: `1px solid ${C.div}`, background: C.white, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
              <MoreHorizontal size={16} color={C.sub} />
            </button>
            {flightsMenuOpen && (
              <>
                <div onClick={() => setFlightsMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 30 }} />
                <div style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 31, minWidth: 196, background: C.white, border: `1px solid ${C.div}`, borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", overflow: "hidden" }}>
                  <button onClick={() => { setFlightsIncluded(v => !v); setFlightsMenuOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "11px 14px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 600, color: C.head, textAlign: "left" }}>
                    <Plane size={15} color={C.sub} />
                    {flightsIncluded ? "I'll book the flights myself" : "Let us book the flights"}
                  </button>
                </div>
              </>
            )}
          </div>
        );

        return (
          <div style={{ padding: "0 16px" }}>
            {/* Section header: Flights + remove/add-flights toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
              <p style={{ fontSize: 18, fontWeight: 700, color: C.head, margin: 0 }}>Flights</p>
              {!draftNoFlights && flightsMenu}
            </div>

            {draftNoFlights ? (
              /* A draft: no flight cards at all, one line saying so and the
                 one way to get them. */
              <div data-testid="flights-draft" style={{ display: "flex", alignItems: "center", gap: 12, marginTop: -4 }}>
                <p style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 13, color: C.sub, lineHeight: "19px" }}>
                  <strong style={{ color: C.head, fontWeight: 700 }}>Flights not included.</strong>{" "}
                  {draftFlightsMode === "add" ? "Add them to see the full price." : "Your travel consultant can add them."}
                </p>
                {draftFlightsMode === "add" ? (
                  <button onClick={() => setDraftFlightsAdded(true)} style={{
                    flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4, padding: "7px 12px", borderRadius: 20,
                    border: `1px solid ${C.p600}`, background: C.white, color: C.p600, fontSize: 12.5, fontWeight: 700,
                    cursor: "pointer", fontFamily: "inherit",
                  }}>
                    <Plus size={13} strokeWidth={2.6} /> Add
                  </button>
                ) : null}
              </div>
            ) : !flightsIncluded ? (
              /* Package only — no flights, no flight cost */
              <div style={{ ...padCard, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center", padding: "24px 16px" }}>
                <Plane size={20} color={C.sub} />
                <span style={{ fontSize: 14, fontWeight: 700, color: C.head }}>You're booking flights yourself</span>
                <span style={{ fontSize: 12, color: C.sub }}>Flights aren't included in your total. Use the ⋯ menu to let us book them.</span>
              </div>
            ) : (
              <>
                {/* Departure city in India (re-routes + re-prices the flights) */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                  <Plane size={13} color={C.sub} />
                  <span style={{ fontSize: 12.5, color: C.sub }}>Departing from</span>
                  {viewOnly ? (
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: C.head }}>{departureCity}</span>
                  ) : (
                    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                      <select value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} style={{ appearance: "none", WebkitAppearance: "none", border: `1px solid ${C.div}`, borderRadius: 8, background: C.white, padding: "4px 24px 4px 10px", fontSize: 12.5, fontWeight: 600, color: C.head, fontFamily: "inherit", cursor: "pointer" }}>
                        {["Indore", "Delhi", "Mumbai", "Bengaluru", "Chennai", "Kolkata", "Ahmedabad"].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={13} color={C.sub} style={{ position: "absolute", right: 7, pointerEvents: "none" }} />
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {/* International */}
                  {deptChanged ? (
                    /* Departure city changed → prior selection void; prompt to choose */
                    <Link to={outTo} style={{ textDecoration: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "28px 16px", border: `1.5px dashed ${C.p300}`, borderRadius: 16, background: C.white, textAlign: "center" }}>
                      <Plane size={20} color={C.p600} />
                      <span style={{ fontSize: 14, fontWeight: 700, color: C.head }}>Select your flights from {departureCity}</span>
                      <span style={{ fontSize: 12, color: C.sub }}>Your earlier choice no longer applies. Tap to pick outbound & return.</span>
                    </Link>
                  ) : intlMode === "roundtrip" ? (
                    /* One paired card, single combined price + a single Change at the price row */
                    <div style={padCard}>
                      {selOut && <>{legHead("Outbound", selOut)}<FlightLegRow f={selOut} /></>}
                      {divider}
                      {selRet && <>{legHead("Return", selRet)}<FlightLegRow f={selRet} /></>}
                      {divider}
                      {priceRow((selOut?.price || 0) + (selRet?.price || 0),
                        viewOnly ? null : (
                          <Link to={outTo} style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, fontSize: 12, fontWeight: 600, color: C.p600, textDecoration: "none" }}>
                            <ArrowLeftRight size={13} /> Change flights
                          </Link>
                        )
                      )}
                    </div>
                  ) : (
                    <>
                      {owCard(selOut, outAdded, setOutAdded, "Outbound", intlOutIdx)}
                      {owCard(selRet, retAdded, setRetAdded, "Return", intlRetIdx)}
                    </>
                  )}

                  {/* Connecting / domestic legs — same list, airline + per-leg Change */}
                  {domesticLegs.map(({ l, i }) => {
                    const f = getFlightForLeg(i);
                    return (
                      <div key={i} style={padCard}>
                        {legHead(`${l.fromCity} → ${l.toCity}`, f, changeCtrl(i, f))}
                        {f && <FlightLegRow f={f} />}
                        {divider}
                        {priceRow(f?.price || 0)}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        );
      })()}
      </div>

      <Divider />
      </>
      )}

      {/* ═══ 6.5 Your travel consultant ═══
          The consultant belongs to a plan. A trip being read is not one yet,
          and the consultant on it was that couple's, not this one's. */}
      {!viewOnly && (
        <>
          <div ref={setSectionEl("consultant")}>
            <ConsultantSection
              consultant={consultant}
              onVersionChange={setConsultantVersion}
            />
          </div>
          <Divider />
        </>
      )}

      {/* ═══ 6. Journey Map ═══ */}
      <div ref={setSectionEl("map")} style={{ padding: "0 16px" }}>
        <p style={{ fontSize: 17, fontWeight: 700, color: C.head, marginBottom: 12 }}>Journey Map</p>
        <JourneyMap stops={mapStops} height={220} onExpand={() => setShowMap(true)} />
      </div>

      <Divider />

      {/* ═══ 8. Cost breakdown ═══ */}
      <div id="cost-breakdown" ref={setSectionEl("cost")} style={{ padding: "0 16px", scrollMarginTop: 12 }}>
        <p style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 12px" }}>Cost breakdown</p>
        <div style={{ border: `1px solid ${C.div}`, borderRadius: 14, overflow: "hidden" }}>
          {[
            { label: "Flights", value: costSplit.flights, hide: costSplit.flights <= 0, note: viewOnly ? null : "This flight price may be outdated. Contact your travel consultant for the latest fares." },
            { label: "Hotels", value: costSplit.hotels, note: !stayRooms.group || !roomCounts.length ? null : roomCounts.length === 1 ? `${roomsLabel(roomCounts[0])} at every hotel` : roomCounts.map((n) => `${roomsLabel(n)} in ${listOf(roomsByCount[n])}`).join(", ") },
            { label: "Activities", value: costSplit.activities },
            { label: "Taxes (incl. TCS)", value: costSplit.gst + costSplit.tcs },
            { label: "Discount", value: -costSplit.discount, hide: costSplit.discount <= 0, accent: true },
          ].filter(r => !r.hide).map((r, i) => (
            <div key={r.label} style={{ padding: "12px 14px", borderTop: i === 0 ? "none" : `1px solid ${C.div}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13.5, color: C.sub }}>{r.label}</span>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: r.accent ? "#027A48" : C.head }}>
                  {r.value < 0 ? "− " : ""}₹{Math.abs(r.value).toLocaleString("en-IN")}
                </span>
              </div>
              {r.note && (
                <p style={{ margin: "5px 0 0", fontSize: 11, color: C.inact, lineHeight: "15px", maxWidth: "90%" }}>{r.note}</p>
              )}
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 14px", borderTop: `1px solid ${C.div}`, background: C.p50 || "#FFF1F4" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.head }}>Total</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: C.head }}>₹{costSplit.total.toLocaleString("en-IN")}</span>
          </div>
        </div>
        <p style={{ fontSize: 11, color: C.inact, margin: "8px 2px 0", lineHeight: "15px" }}>
          You can claim the TCS amount when filing your income tax return.
        </p>
      </div>

      {/* Partly booked: what was paid, what is still to come, and the consent. */}
      {partial.paymentBlock && (
        <>
          <Divider />
          {partial.paymentBlock}
        </>
      )}

      {/* Bottom padding for sticky CTA */}
      <div style={{ height: 20 }} />

      {/* ═══ Sticky footer - changes panel (floating) + price/CTA row ═══ */}
      <div ref={setFooterEl} style={{ position: "sticky", bottom: 0, left: 0, right: 0, zIndex: 20 }}>
        {/* Floating "changes since last version" panel */}
        {inDeal && !frozen && hasChanges && !fetchingPrice && (
          <div style={{ background: C.white, borderTop: `1px solid ${C.div}`, boxShadow: "0 -6px 20px rgba(0,0,0,0.07)" }}>
            <button onClick={() => setShowChanges(s => !s)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "11px 16px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              <Sparkles size={14} color={C.p600} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: C.head, flex: 1, textAlign: "left" }}>
                {changes.length} change{changes.length !== 1 ? "s" : ""} since your last version
              </span>
              {showChanges ? <ChevronDown size={16} color={C.sub} /> : <ChevronUp size={16} color={C.sub} />}
            </button>
            {showChanges && (
              <div style={{ padding: "0 16px 12px", maxHeight: 220, overflowY: "auto" }}>
                {changes.map((ch, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderTop: `1px solid ${C.bg}` }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: C.head }}>{ch.title}</p>
                      <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: ch.kind === "flights" ? "normal" : "nowrap", lineHeight: 1.4 }}>{ch.detail}</p>
                    </div>
                    {ch.undoable === false ? (
                      <span style={{ flexShrink: 0, fontSize: 11, color: C.inact, maxWidth: 86, textAlign: "right", lineHeight: 1.3 }}>{ch.follows === "city" ? "Follows the new city" : `Follows your new ${shapeChanges.some((x) => x.key === "route") ? "route" : "dates"}`}</span>
                    ) : (
                      <button onClick={() => undoChange(ch)} style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 8, border: `1px solid ${C.div}`, background: C.white, fontSize: 12, fontWeight: 600, color: C.head, cursor: "pointer", fontFamily: "inherit" }}>
                        Undo
                      </button>
                    )}
                  </div>
                ))}
                <button data-testid="discard-copy" onClick={handleDiscardChanges} style={{ width: "100%", marginTop: 10, padding: "10px 0", borderRadius: 10, border: `1px solid ${C.div}`, background: C.white, color: C.sub, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Discard all changes
                </button>
              </div>
            )}
          </div>
        )}

        {/* Price changes (hotel + activity) — orange warning just above the action bar */}
        {liveResult && (liveResult.hotelDelta > 0 || liveResult.tour?.delta > 0) && !fetchingPrice && (
          <div style={{ background: "#FFF4ED", borderTop: "1px solid #FED7AA", padding: "9px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
            {liveResult.hotelDelta > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={13} color="#EA580C" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: C.head, lineHeight: "16px" }}>
                  <b style={{ fontWeight: 700 }}>Hotel price</b> rose +₹{liveResult.hotelDelta.toLocaleString("en-IN")}/person at today's rates. Included in your total.
                </span>
              </div>
            )}
            {liveResult.tour?.delta > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={13} color="#EA580C" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: C.head, lineHeight: "16px" }}>
                  <b style={{ fontWeight: 700 }}>{liveResult.tour.name}</b> rose +₹{liveResult.tour.delta.toLocaleString("en-IN")}/person at today's rates. Included in your total.
                </span>
              </div>
            )}
          </div>
        )}

        {/* What Save actually does, for the people who are not tapping it */}
        {/* An older version exists once this one has been priced, or once we are
            past V1. Only then is there something for saving to preserve. */}
        {/* Two options, neither saved: the switch between them sits right
            above Save, because saving is what settles it. */}
        {picking && !fetchingPrice && (
          <div data-testid="option-switcher" style={{ background: C.white, borderTop: `1px solid ${C.div}`, boxShadow: "0 -6px 20px rgba(0,0,0,0.06)", padding: "10px 16px 9px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 7 }}>
              <p style={{ margin: 0, fontSize: 12, color: C.sub }}>
                <b style={{ color: C.head }}>Pick one to save.</b> Customise it after.
              </p>
              <button data-testid="option-compare" onClick={() => navigate(`/options/${dealId}`)} style={{ border: "none", background: "none", padding: 0, fontSize: 12, fontWeight: 700, color: C.p600, fontFamily: "inherit", cursor: "pointer", flexShrink: 0 }}>
                Compare
              </button>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {optionVersions.map((v, i) => {
                const on = v.id === versionId;
                return (
                  <button key={v.id} data-testid={`option-switch-${i + 1}`} onClick={() => switchOption(v)} style={{
                    flex: 1, minWidth: 0, height: 38, borderRadius: 10, fontFamily: "inherit", cursor: "pointer",
                    border: on ? `1.5px solid ${C.p600}` : `1px solid ${C.div}`, background: C.white,
                    color: on ? C.p600 : C.head, fontSize: 12.5, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 8px",
                  }}>
                    <span style={{ width: 17, height: 17, borderRadius: "50%", background: on ? C.p600 : C.bg, color: on ? "#fff" : C.sub, fontSize: 10, fontWeight: 800, display: "grid", placeItems: "center", flexShrink: 0 }}>
                      {on ? <Check size={11} strokeWidth={3} /> : i + 1}
                    </span>
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.optionLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {inDeal && !frozen && !picking && !validQuote && !fetchingPrice && (
          <SaveVersionNote
            hasPrevious={quoted || (version?.num || 1) > 1}
            scope={`${dealId || it.id}_${versionId || version?.id || "v"}`}
          />
        )}

        {/* ═══ The one thing to do with somebody else's trip ═══
            A capsule floating over the page, the shape the day plan uses, not
            a bar: a white strip across the bottom of a screen that is being
            read is a second surface competing with the one being read. Pink,
            because it is the only action on the screen, and the icon keeps a
            slow beat so the corner stays live. */}
        {viewOnly && (
          <div style={{ padding: "0 16px calc(16px + env(safe-area-inset-bottom))", pointerEvents: "none" }}>
            <button data-testid="use-this-trip" onClick={() => (isLeadDest(it.dest) ? navigate(`/plan?dest=${encodeURIComponent(it.dest)}`) : setCopyOpen(true))} style={{
              width: "100%", pointerEvents: "auto",
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9,
              padding: "16px 0", borderRadius: 999, border: "none",
              background: C.p600, color: "#fff", fontSize: 15.5, fontWeight: 700,
              cursor: "pointer", fontFamily: "inherit",
              boxShadow: "0 12px 30px -8px rgba(227,27,83,0.55)",
            }}>
              <span style={{ display: "inline-flex", animation: "recreateSpark 2.4s ease-in-out infinite" }}>
                <Sparkles size={17} />
              </span>
              {isLeadDest(it.dest) ? "Request this trip" : "Recreate this trip"}
            </button>
          </div>
        )}

        {/* The option that was not chosen: say what it is, and offer the way
            back to it. Switching saves it as the next version; the versions
            made so far stay where they are. */}
        {altOption && !hasChanges && !fetchingPrice && (
          <div data-testid="alt-option-bar" style={{ background: C.white, borderTop: `1px solid ${C.div}`, padding: "10px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <p style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 12.5, lineHeight: "17px", color: C.sub }}>
              <b style={{ color: C.head }}>Your other option.</b> Switch to it and it is saved as V{altNextNum}.
            </p>
            <button data-testid="switch-to-option" onClick={switchToOption} style={{ flexShrink: 0, padding: "9px 12px", borderRadius: 10, border: `1.5px solid ${C.p600}`, background: C.white, color: C.p600, fontSize: 12.5, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
              Switch to this trip
            </button>
          </div>
        )}

        {/* Price + CTA row. */}
        {!viewOnly && (
        <div style={{ background: "rgba(255,255,255,0.97)", backdropFilter: "blur(10px)", padding: "10px 16px 12px", display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between", borderTop: `1px solid ${C.div}` }}>
        {fetchingPrice ? (
          <div data-testid="price-loader" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "2px 0" }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2.5px solid ${C.p100}`, borderTopColor: C.p600, animation: "spin 0.8s linear infinite", flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.head }}>Fetching your price, please wait…</p>
              <p style={{ margin: "1px 0 0", fontSize: 11.5, color: C.sub }}>{FETCH_MSGS[fetchMsgIdx % FETCH_MSGS.length]}</p>
            </div>
          </div>
        ) : viewOnly ? null : !inDeal ? (

          /* Explore itinerary - no quote/PDF; just start planning. */
          <>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 2 }}>
                <span style={{ fontSize: 11, color: C.sub }}>From</span>
                <span style={{ fontSize: 18, fontWeight: 700, color: C.head }}>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
              <p style={{ fontSize: 11, color: C.inact, margin: 0 }}>Total for {travellers} · incl. GST & TCS{hasChosenFlights ? " & flights" : ""}</p>
            </div>
            <Link to={`/build?dest=${encodeURIComponent(it.dest)}&skipActivities=1`} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "13px 20px", borderRadius: 12,
              background: C.p600, color: "#fff", fontSize: 13, fontWeight: 600, textDecoration: "none",
              boxShadow: "0 4px 16px rgba(227,27,83,0.3)",
            }}>
              Plan My Trip <ArrowRight size={14} />
            </Link>
          </>
        ) : closedDeal ? (
          /* A plan that did not go ahead: read it, keep the PDF, or start it
             again at today's prices. */
          <>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 11, color: C.sub }}>Quoted price</p>
              <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.head }}>₹{grandTotal.toLocaleString("en-IN")}</p>
              <p style={{ margin: "2px 0 0", fontSize: 10.5, color: C.inact }}>
                {version.pricedAt
                  ? `Quoted on ${new Date(version.pricedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. No longer valid.`
                  : "This price is no longer valid."}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button data-testid="download-pdf" onClick={handleDownloadPdf} style={{ display: "flex", alignItems: "center", gap: 5, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: "#027A48", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                <Download size={15} /> PDF
              </button>
              <button data-testid="regenerate" onClick={startRegen} style={{ display: "flex", alignItems: "center", gap: 6, padding: "12px 16px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 13.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)" }}>
                <RefreshCw size={14} /> Regenerate
              </button>
            </div>
          </>
        ) : (
        <>
        <div style={{ minWidth: 0 }}>
          {validQuote ? (
            <>
              <p style={{ margin: 0, fontSize: 11, color: C.sub }}>Final price</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.head }}>₹{grandTotal.toLocaleString("en-IN")}</p>
                <button onClick={() => document.getElementById("cost-breakdown")?.scrollIntoView({ behavior: "smooth", block: "start" })} aria-label="View cost breakdown" style={{ background: "none", border: "none", padding: 2, cursor: "pointer", display: "inline-flex", lineHeight: 0 }}>
                  <Info size={15} color={C.sub} />
                </button>
              </div>
              <p style={{ margin: "2px 0 0", fontSize: 10.5, color: C.inact }}>Quote generated on {new Date(version.pricedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
            </>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: 11, color: C.sub }}>Indicative total</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.head }}>₹{grandTotal.toLocaleString("en-IN")}</p>
                <button onClick={() => document.getElementById("cost-breakdown")?.scrollIntoView({ behavior: "smooth", block: "start" })} aria-label="View cost breakdown" style={{ background: "none", border: "none", padding: 2, cursor: "pointer", display: "inline-flex", lineHeight: 0 }}>
                  <Info size={15} color={C.sub} />
                </button>
              </div>
              <p style={{ margin: "2px 0 0", fontSize: 10.5, color: C.inact }}>{hasChosenFlights ? "Not saved yet · flight prices are tentative" : "Not saved yet"}</p>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          {validQuote ? (
            <>
              <button data-testid="download-pdf" onClick={handleDownloadPdf} style={{ display: "flex", alignItems: "center", gap: 5, padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: "#027A48", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                <Download size={15} /> PDF
              </button>
              <button data-testid="call-consultant" onClick={() => alert("Calling your travel consultant…")} style={{ display: "flex", alignItems: "center", gap: 6, padding: "12px 18px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)" }}>
                <Phone size={15} /> Call consultant
              </button>
            </>
          ) : hasChanges ? (
            <button data-testid="create-itinerary" data-tour="save" onClick={needsLogin ? () => setSaveAuth(true) : handleGetFinalPrice} disabled={fetchingPrice} style={{ padding: "12px 18px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)", opacity: fetchingPrice ? 0.7 : 1 }}>
              {fetchingPrice ? "Checking availability…" : "Save Itinerary"}
            </button>
          ) : (
            <button data-testid="get-final-price" data-tour="save" onClick={needsLogin ? () => setSaveAuth(true) : handleGetFinalPrice} disabled={fetchingPrice} style={{ padding: "12px 18px", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(227,27,83,0.3)", opacity: fetchingPrice ? 0.7 : 1 }}>
              {fetchingPrice ? "Checking availability…" : "Save Itinerary"}
            </button>
          )}
        </div>
        </>
        )}
        </div>
        )}
      </div>

      {/* ═══ Stories-Style Video Viewer ═══ */}
      {showViewer && (
        <VideoViewer
          days={daysWithActivities}
          dest={it.dest}
          itineraryId={it.id}
          initialDay={showViewer.day}
          initialActivity={showViewer.activity}
          onPhotoOpen={(dayNum, photoIdx) => setShowDayPhotos({ dayNum, photoIdx })}
          onClose={() => setShowViewer(null)}
        />
      )}

      {/* ═══ Day Detail: the media-hero screen, full screen over everything ═══ */}
      {dayDetailIndex !== null && (
        <div style={{ ...overlayFrame, zIndex: 120, background: "#0E1020" }}>
          <DayMediaDetail
            days={mediaDays}
            index={dayDetailIndex}
            setIndex={setDayDetailIndex}
            variant={dayMedia}
            card={dayMedia === "video"}
            scoringFor={(_day, i) => scoringForDay(daysWithActivities[i], i)}
            ratingFor={(_day, i) => ratingForDay(daysWithActivities[i], i)}
            photos={it.dest && customerPhotos[it.dest] ? customerPhotos[it.dest] : []}
            tripDays={daysWithActivities.length}
            jumpTo={dayDetailJump}
            onClose={() => { setDayDetailIndex(null); setDayDetailJump(null); }}
            // A locked day is locked here too: the glance card offers no change
            // on it, so the day itself cannot either.
            onChangeDay={editable && dayHasOptions(dayDetailIndex) && !lockReasonFor(daysWithActivities[dayDetailIndex], dayDetailIndex)
              ? () => { const i = dayDetailIndex; setDayDetailIndex(null); setDayDetailJump(null); setChangeDayIndex(i); }
              : null}
          />
        </div>
      )}

      {/* ═══ Itinerary Map (full-screen, from the Journey Map preview) ═══ */}
      {showMap && (
        <ItineraryMapScreen
          days={daysWithActivities}
          hotels={hotels}
          dest={it.dest}
          travelDates={travelDates}
          onClose={() => setShowMap(false)}
        />
      )}

      {showTour && <SpotlightTour steps={TOUR_STEPS} onClose={() => setShowTour(false)} />}
      {saveAuth && (
        <div data-testid="save-login" style={{ ...overlayFrame, zIndex: 400, background: C.white }}>
          <LoginV2
            reason="Log in to save your trip"
            onBack={() => setSaveAuth(false)}
            onComplete={() => { setOtpVerified?.(true); setSaveAuth(false); handleGetFinalPrice(); }}
            validateOtp={(otp) => (otp === "000000" ? "Invalid OTP. Please try again." : null)}
          />
        </div>
      )}

      {/* ═══ Day score metric drawer (from the day panel tiles) ═══ */}
      {/* Wrapped in a fixed viewport frame so the Sheet's inset:0 fills the
          screen (not the tall scroll content) and the drawer shows at the bottom. */}
      {dayScore && (
        <div style={{ ...overlayFrame, zIndex: 170 }}>
          <DayScoreModal
            metric={dayScore.metric}
            scoring={dayScore.scoring}
            allDaysScoring={getAllDaysScoring(daysWithActivities)}
            currentDayIdx={dayScore.dayIdx}
            dayLabel={dayScore.dayLabel}
            onClose={() => setDayScore(null)}
          />
        </div>
      )}

      {/* ═══ Leave guard: unsaved edits → discard or create the itinerary ═══ */}
      {leavePrompt && (
        <div style={{ ...overlayFrame, zIndex: 190, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div onClick={() => setLeavePrompt(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
          <div style={{ position: "relative", width: "100%", maxWidth: 360, background: C.white, borderRadius: 20, padding: 20, boxShadow: "0 12px 40px rgba(0,0,0,0.22)" }}>
            <p style={{ fontSize: 18, fontWeight: 700, color: C.head, margin: "0 0 6px" }}>Save your changes?</p>
            <p style={{ fontSize: 13.5, color: C.sub, margin: "0 0 18px", lineHeight: "20px" }}>
              You've edited this itinerary but haven't created it yet. Create it now, or save your changes as a draft to finish later.
            </p>
            <button
              onClick={createItineraryAndLeave}
              style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
            >
              Create the itinerary
            </button>
            <button
              onClick={saveDraftAndLeave}
              style={{ width: "100%", marginTop: 10, padding: "12px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
            >
              Save as draft
            </button>
            <button
              onClick={() => setLeavePrompt(false)}
              style={{ width: "100%", marginTop: 6, padding: "10px 0", border: "none", background: "none", color: C.sub, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
            >
              Keep editing
            </button>
          </div>
        </div>
      )}

      {/* ═══ Day-wise Full Screen (Vietnam) ═══ */}
      {showDayWiseDrawer && (
        <DayWiseScreen
          days={daysWithActivities}
          dest={it.dest}
          itineraryId={it.id}
          hotels={hotels}
          activeDay={drawerActiveDay}
          setActiveDay={setDrawerActiveDay}
          onPlay={(day, activity) => setShowViewer({ day, activity })}
          onChangeDay={editable ? (globalDayIndex) => setChangeDayIndex(globalDayIndex) : null}
          onPhotoOpen={(dayNum, photoIdx) => setShowDayPhotos({ dayNum, photoIdx })}
          dayHasOptions={dayHasOptions}
          onClose={() => setShowDayWiseDrawer(false)}
        />
      )}

      {/* ═══ Pricing Details Bottom Sheet ═══ */}
      {showPricingSheet && (
        <PricingSheet
          onClose={() => setShowPricingSheet(false)}
          initialDates={travelDates}
          onSubmit={(data) => {
            setTravelDates(data);
            setPricingState("loading");
            setShowPricingSheet(false);
            // Simulate live price fetch
            setTimeout(() => setPricingState("live"), 2000);
          }}
        />
      )}

      {/* ═══ Regenerating a closed plan ═══
          The dates question only when the old dates have gone by, then the
          same pricing wait the rest of the app uses. */}
      {regen && (
        <div data-testid="regen-screen" style={{ position: "absolute", inset: 0, zIndex: 320, background: C.white, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${C.div}`, flexShrink: 0 }}>
            <button onClick={() => { setRegen(null); setRegenDate(""); }} aria-label="Close" style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex" }}>
              <XIcon size={20} color={C.head} />
            </button>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.head }}>{it.dest} · {it.nights}N</p>
              <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>Planning this trip again</p>
            </div>
          </div>

          <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: 16 }}>
            {regen === "dates" && (
              <div data-testid="regen-dates">
                <div style={{ display: "flex", gap: 9, alignItems: "flex-start", padding: "12px 14px", borderRadius: 13, background: "#FFF8E1", border: "1px solid #FCEBB6", marginBottom: 18 }}>
                  <Info size={14} color="#B45309" style={{ flexShrink: 0, marginTop: 1 }} />
                  <p style={{ margin: 0, fontSize: 12.5, color: C.head, lineHeight: "18px" }}>
                    This plan was for {new Date(pastTripStart || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}, which has gone by. Tell us when you want to travel and we will price it for those dates.
                  </p>
                </div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: C.sub, marginBottom: 7 }}>New start date</label>
                <input
                  data-testid="regen-date-input"
                  type="date"
                  value={regenDate}
                  onChange={(e) => setRegenDate(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: "13px 14px", borderRadius: 13, border: `1px solid ${regenDate ? C.p600 : C.div}`, fontSize: 15, color: C.head, fontFamily: "inherit", outline: "none" }}
                />
                <p style={{ margin: "8px 2px 0", fontSize: 11.5, color: C.sub }}>
                  {version?.customizations?.travelDates?.nights ?? it.nights} nights, the same as the original plan. You can change the length on the next screen.
                </p>
                <button
                  data-testid="regen-get-prices"
                  onClick={() => setRegen("pricing")}
                  disabled={!regenDate}
                  style={{ width: "100%", marginTop: 22, padding: "15px 0", borderRadius: 14, border: "none", background: regenDate ? C.p600 : C.div, color: regenDate ? "#fff" : C.inact, fontSize: 15, fontWeight: 700, cursor: regenDate ? "pointer" : "not-allowed", fontFamily: "inherit" }}
                >
                  Fetch updated prices
                </button>
              </div>
            )}

            {regen === "pricing" && (
              <div data-testid="regen-pricing" style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ width: 34, height: 34, borderRadius: "50%", border: `3px solid ${C.p100}`, borderTopColor: C.p600, animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
                <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.head }}>Fetching updated prices</p>
                <p style={{ margin: "4px 0 0", fontSize: 12.5, color: C.sub }}>
                  Hotels and activities for {new Date(regenDate || pastTripStart || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ An activity opened from People like you also chose ═══ */}
      {popularDayPick && (
        <DayPickSheet
          activity={popularDayPick.name}
          days={popularDayPick.days}
          frameStyle={overlayFrame}
          onClose={() => setPopularDayPick(null)}
          onPick={(i) => { const name = popularDayPick.name; setPopularDayPick(null); setChangeDayPick(name); setChangeDayIndex(i); }}
        />
      )}
      {popularAct && (
        <ActivityDetailSheet
          detail={buildActivityDetail(popularAct.act, { city: popularAct.city, country: it.dest })}
          onClose={() => setPopularAct(null)}
        />
      )}

      {/* ═══ Change day plan, full screen ═══ */}
      {coverageOpen && (
        <CoverageSheet
          dest={it.dest}
          cov={coverage}
          onClose={() => setCoverageOpen(false)}
          onAdd={editable ? (r) => {
            setCoverageOpen(false);
            if (r.kind === "hotel") {
              const at = it.days.findIndex((d) => d.city === r.city);
              if (at >= 0) return openHotelFlow(at, hotels[at]?.hotelId);
            }
            if (r.kind === "activity") {
              const at = daysWithActivities.findIndex((d) => d.city === r.city);
              if (at >= 0 && dayHasOptions(at)) { setChangeDayPick(r.name); return setChangeDayIndex(at); }
            }
            customise("cities");
          } : null}
        />
      )}
      {changeDayData && (
        <ChangeDayScreen
          frameStyle={overlayFrame}
          preselect={changeDayPick}
          dayNumber={changeDayData.dayNumber}
          city={changeDayData.city}
          options={dayOptionCards}
          onOpen={(opt) => setOptionPreview(opt)}
          onClose={() => { setChangeDayIndex(null); setChangeDayPick(null); }}
          onLeisureDay={() => handleChangeDaySelect(changeDayIndex, {
            id: "leisure-day",
            activities: ["Free day, explore at your own pace"],
            scoring: { pace: "relaxed", activityHours: 0, travelHours: 0, crowdLevel: "low" },
            priceDelta: -2000,
            heroImage: daysWithActivities[changeDayIndex]?.activities?.[0]?.img || it.img,
          })}
        />
      )}

      {/* One plan, opened from the Change day plan list. The same day detail as
          the itinerary's own days, with the price difference on the CTA. */}
      {optionPreview && changeDayIndex !== null && (
        <div style={{ ...overlayFrame, zIndex: 320, background: "#0E1020" }}>
          <DayMediaDetail
            days={optionMediaDays}
            index={0}
            setIndex={() => {}}
            variant={dayMedia}
            card={dayMedia === "video"}
            scoringFor={() => optionScoring(
              getDayScoring(daysWithActivities[changeDayIndex], changeDayIndex, daysWithActivities),
              optionPreview,
            )}
            ratingFor={() => optionPreview.rating}
            photos={it.dest && customerPhotos[it.dest] ? customerPhotos[it.dest] : []}
            tripDays={daysWithActivities.length}
            ctaLabel={optionPreview.isCurrent ? "Keep this day" : "Choose this day"}
            ctaNote={optionPreview.isCurrent || !optionPreview.priceDelta ? null : {
              up: optionPreview.priceDelta > 0,
              text: `${optionPreview.priceDelta > 0 ? "More" : "Lesser"} by ₹${Math.abs(optionPreview.priceDelta).toLocaleString("en-IN")}`,
            }}
            onChangeDay={() => {
              const i = changeDayIndex;
              setOptionPreview(null);
              setChangeDayIndex(null);
              if (!optionPreview.isCurrent) handleChangeDaySelect(i, optionPreview);
            }}
            onClose={() => setOptionPreview(null)}
          />
        </div>
      )}

      {/* Day preview overlay (above the tray) - visualise an option before finalising */}
      {previewDay && (
        <DayPreviewViewer
          option={previewDay.option}
          dest={it.dest}
          days={daysWithActivities}
          dayIndex={previewDay.dayIndex}
          dayNumber={daysWithActivities[previewDay.dayIndex]?.dayNum}
          city={daysWithActivities[previewDay.dayIndex]?.city}
          itineraryId={it.id}
          onChoose={() => { handleChangeDaySelect(previewDay.dayIndex, previewDay.option); setPreviewDay(null); setAllCombosIndex(null); }}
          onBack={() => setPreviewDay(null)}
          onPhotoOpen={(dayNum, photoIdx) => setShowDayPhotos({ dayNum, photoIdx })}
        />
      )}

      {/* ═══ Day-change confirmation ═══ */}
      {pendingDayChange && (() => {
        const { dayIndex, option } = pendingDayChange;
        const day = daysWithActivities[dayIndex];
        const currentOpt = selectedDayOptions[dayIndex];
        const fromList = (currentOpt?.activities || day?.sub.split(" · ") || []).join(", ");
        const toList = (option.activities || []).join(", ");
        const incremental = (option.priceDelta || 0) - (currentOpt?.priceDelta || 0);
        return (
          <div style={{ ...overlayFrame, zIndex: 160, display: "flex", alignItems: "flex-end" }}>
            <div onClick={() => setPendingDayChange(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
            <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
              <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 14px" }}>Change Day {day?.dayNum}, {day?.city}?</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                <div style={{ borderRadius: 12, border: `1px solid ${C.div}`, padding: "10px 12px" }}>
                  <p style={{ margin: "0 0 2px", fontSize: 11, fontWeight: 700, color: C.inact, textTransform: "uppercase", letterSpacing: 0.4 }}>Current plan</p>
                  <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "18px" }}>{fromList}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <ChevronDown size={16} color={C.p600} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.p600 }}>Changing to</span>
                </div>
                <div style={{ borderRadius: 12, border: `1.5px solid ${C.p300}`, background: C.p100, padding: "10px 12px" }}>
                  <p style={{ margin: "0 0 2px", fontSize: 11, fontWeight: 700, color: C.p600, textTransform: "uppercase", letterSpacing: 0.4 }}>New plan</p>
                  <p style={{ margin: 0, fontSize: 13, color: C.head, fontWeight: 600, lineHeight: "18px" }}>{toList}</p>
                </div>
              </div>

              {(() => {
                const deltaTotal = incremental * travellers;
                const newTotal = grandTotal + deltaTotal;
                return (
                  <div style={{ padding: "12px 14px", borderRadius: 12, background: C.bg, marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, color: C.sub }}>Your trip now</span>
                      <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                        {deltaTotal !== 0 && <span style={{ fontSize: 13, color: C.inact, textDecoration: "line-through" }}>₹{grandTotal.toLocaleString("en-IN")}</span>}
                        <span style={{ fontSize: 18, fontWeight: 800, color: C.head }}>₹{newTotal.toLocaleString("en-IN")}</span>
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: C.sub }}>
                        {deltaTotal === 0 ? "No change in price" : deltaTotal > 0 ? `+₹${deltaTotal.toLocaleString("en-IN")} for this change` : `You save ₹${Math.abs(deltaTotal).toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <button onClick={applyDayChange} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
                Continue
              </button>
              <button onClick={() => setPendingDayChange(null)} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Go back
              </button>
            </div>
          </div>
        );
      })()}


      {/* ═══ Toast Notification ═══ */}
      {/* Adding, changing and reading flights */}
      {flightFlow && (
        <div style={{ ...overlayFrame, zIndex: 200 }}>
          {flightFlow.step === "city" ? (
            <CitySheet value={tf.city} changing={flightFlow.changing && tfChosen.some(Boolean)} onPick={pickFlightCity} onClose={() => setFlightFlow(null)} />
          ) : flightFlow.step === "legs" ? (
            <LegsSheet
              legs={legsFrom(flightFlow.city)}
              legIdxs={flightFlow.legIdxs}
              fromCity={flightFlow.city}
              startISO={tripStart}
              changing={!flightFlow.fresh}
              onBack={() => setFlightFlow({ step: "city", changing: flightFlow.changing })}
              onContinue={continueWithLegs}
              onClose={() => setFlightFlow(null)}
            />
          ) : (
            <FlightChooser
              legs={legsFrom(flightFlow.city)}
              legIdxs={flightFlow.legIdxs}
              initial={flightFlow.initial}
              initialPkg={flightFlow.initialPkg}
              current={flightFlow.city === tf.city ? tfChosen : []}
              mode={flightFlow.mode}
              consultant={consultant}
              fromCity={flightFlow.city}
              travellers={travellers}
              startISO={tripStart}
              onDone={finishFlightChoice}
              onClose={() => setFlightFlow(null)}
            />
          )}
        </div>
      )}
      {flightDetail && (
        <div style={{ ...overlayFrame, zIndex: 200 }}>
          <FlightDetailSheet items={flightDetail} travellers={travellers} startISO={tripStart} onClose={() => setFlightDetail(null)}
            booked={(() => {
              // A booked flight's details: its tag, and its voucher.
              const li = tfChosen.findIndex((c) => c && c.id === flightDetail[0]?.f?.id);
              const st = li >= 0 ? partial.flightLock(li) : null;
              if (!st) return null;
              return { chip: <BookedChip status={st} tip={partial.tip("flight", st)} />, voucher: st === "booked" ? <VoucherLink block /> : null };
            })()} />
        </div>
      )}

      {toast && (
        <div style={{ ...overlayFrame, zIndex: 150, pointerEvents: "none" }}>
          <div style={{
            position: "absolute",
            // Above the bar, measured the same way the Customise pill is. A
            // fixed distance up from the screen put it across the save note,
            // so the one line explaining what Save does was covered by a line
            // about something else.
            bottom: footerH + 12, left: 16, right: 16,
            background: "rgba(24,29,39,0.95)",
            color: "#fff",
            borderRadius: 12,
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            pointerEvents: "auto",
            animation: "toastSlideUp 0.3s ease-out forwards",
            fontSize: 13,
            fontWeight: 500,
          }}>
            <span>{toast.message}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
              {toast.undoData && (
                <button
                  onClick={handleUndo}
                  style={{
                    background: "none", border: "none",
                    color: C.p300, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", textDecoration: "underline",
                    fontFamily: "inherit",
                  }}
                >
                  Undo
                </button>
              )}
              <button
                onClick={() => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); setToast(null); }}
                aria-label="Dismiss"
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center" }}
              >
                <XIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Special Inclusions Drawer ═══ */}
      {inclHotel && (
        <InclusionsDrawer
          hotelName={inclHotel.name}
          city={inclHotel.city}
          inclusions={inclHotel.inclusions}
          onClose={() => setInclHotel(null)}
        />
      )}

      {/* ═══ Hotel Upgrade Drawer ═══ */}
      {showUpgradeDrawer && upgradeInfo.upgradeCount > 0 && (
        <HotelUpgradeDrawer
          upgrades={upgradeInfoDisplay.upgrades}
          totalAdditional={upgradeInfoDisplay.totalAdditional}
          onClose={() => setShowUpgradeDrawer(false)}
        />
      )}

      {/* ═══ Changing the trip ═══ */}
      {building && (
        <BuildingScreen
          frame={overlayFrame}
          dest={it.dest}
          cities={tripRoute.map((r) => r.city)}
          onDone={() => { const run = building.run; setBuilding(null); run(); }}
        />
      )}
      {tripChange && (
        <TripChangeReview
          kind={tripChange.kind}
          before={tripChange.before}
          after={tripChange.after}
          sections={tripChange.sections}
          frame={overlayFrame}
          onConfirm={confirmTripChange}
          onClose={() => setTripChange(null)}
        />
      )}
      {dateSheet && (
        <DateScreen
          dest={it.dest}
          value={tripStart}
          nights={it.nights || 0}
          minNights={destMeta[it.dest]?.minNights}
          frame={overlayFrame}
          onPick={applyDates}
          onClose={() => setDateSheet(false)}
        />
      )}
      {citiesScreen && (
        <RouteChooser
          dest={it.dest}
          route={tripRoute}
          nights={it.nights}
          startOnCities
          frame={overlayFrame}
          buildOnSave={false}
          onSave={applyCities}
          // Nothing we can fly links the cities they want. The consultant
          // can, so the screen hands them over rather than ending there.
          onSupport={() => { setCitiesScreen(false); pointAt("consultant", null); }}
          onClose={() => setCitiesScreen(false)}
        />
      )}

      {partial.overlays}

      {customiseOpen && (
        <CustomisePicker frame={overlayFrame} onPick={customise} onClose={() => setCustomiseOpen(false)} />
      )}

      {/* The way back to all five, from anywhere on the page. The other five
          doors are spread over three thousand pixels of scroll. */}
      {wizardEditable && !citiesScreen && (
        /* Inside the phone, not inside the window. Plain `position: fixed`
           pinned this to the browser's own bottom right, which on a phone is
           the same place and on a desktop is three hundred pixels off the side
           of the shell. Every other overlay here hangs off `overlayFrame`; this
           one now does too, as a layer that passes clicks through to the page
           with one button in it that does not. */
        /* Clipped, so the pill leaves at the edge of the phone rather than
           sliding across the page behind it. */
        <div style={{ ...overlayFrame, zIndex: 55, pointerEvents: "none", overflow: "hidden" }}>
        <button onClick={() => setCustomiseOpen(true)} aria-hidden={pillHidden} style={{
          position: "absolute", right: 14, pointerEvents: pillHidden ? "none" : "auto",
          // Measured off the bar, not off the screen. Twelve is the gap, and
          // the bar is whatever it is at this moment.
          bottom: footerH + 12,
          transform: pillHidden ? "translateX(calc(100% + 22px))" : "none",
          opacity: pillHidden ? 0 : 1,
          transition: "transform 0.26s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease-out, bottom 0.18s ease-out",
          display: "inline-flex", alignItems: "center", gap: 6,
          // ─── The same button, wherever it is ───
          // The one at the top of the page is an outlined pill with a
          // pencil in it. This is that button, so it is that button:
          // same border, same pink, same pencil, same word. It was ink
          // and filled, which made the two read as different doors when
          // only one of them is ever on screen at a time.
          padding: "9px 14px 9px 12px", borderRadius: 999,
          border: `1.5px solid ${C.p300}`,
          background: C.white, color: C.p600, cursor: "pointer", fontFamily: "inherit",
          fontSize: 13, fontWeight: 700, whiteSpace: "nowrap",
          // It is over a photograph and a day plan rather than white
          // space, so it keeps a shadow to lift it off them. White on
          // white needs the shadow more than ink did, not less.
          boxShadow: "0 6px 20px rgba(24,30,76,0.18)",
        }}>
          <Pencil size={14} color={C.p600} /> Customise
        </button>
        </div>
      )}

      {/* ═══ Use this trip: the copy flow, over the trip being read ═══ */}
      {copyOpen && (
        <CopyTripScreen
          it={it}
          owner={booker}
          frame={overlayFrame}
          onDone={makeCopy}
          onClose={() => setCopyOpen(false)}
        />
      )}

      {/* ═══ Day Traveller Photos Fullscreen ═══ */}
      {showDayPhotos && customerPhotos[it.dest] && (
        <DayPhotosGallery
          dest={it.dest}
          dayNum={showDayPhotos.dayNum}
          startIdx={showDayPhotos.photoIdx}
          onClose={() => setShowDayPhotos(null)}
        />
      )}
    </div>
  );
}

// ═══ Day Traveller Photos (inline in each day) ═══
function DayTravellerPhotos({ dest, dayNum, dayIndex, totalDays, onPhotoClick }) {
  const photos = customerPhotos[dest];
  const tags = getCustomerPhotos(dest);
  const names = couplePhotoNames[dest] || [];
  const count = couplesCount[dest] || 500;
  if (!photos || photos.length === 0) return null;

  // Pick 3 photos per day by rotating through the pool
  const startOffset = (dayIndex * 3) % photos.length;
  const dayPhotos = [0, 1, 2].map(i => {
    const idx = (startOffset + i) % photos.length;
    return { img: photos[idx], tag: tags[idx]?.tag || dest, couple: names[idx] || "", realIdx: idx };
  });

  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
        <Camera size={12} color={C.p600} />
        <span style={{ fontSize: 11, fontWeight: 600, color: C.head }}>Day {dayNum} photos from travelers</span>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {dayPhotos.map((p, i) => (
          <div key={i} onClick={() => onPhotoClick(p.realIdx)} style={{ flex: 1, height: 70, borderRadius: 10, overflow: "hidden", position: "relative", cursor: "pointer" }}>
            <img src={p.img} alt={p.tag} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 30%, rgba(0,0,0,0.65))" }} />
            <span style={{ position: "absolute", bottom: 4, left: 5, right: 5, fontSize: 11, fontWeight: 600, color: "#fff", lineHeight: "10px" }}>{p.tag}</span>
          </div>
        ))}
      </div>
      {/* CTA nudge */}
      <div onClick={() => onPhotoClick(dayPhotos[0].realIdx)} style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
        <Play size={10} color={C.p600} fill={C.p600} />
        <span style={{ fontSize: 11, fontWeight: 600, color: C.p600 }}>See how {count}+ couples experienced this</span>
      </div>
    </div>
  );
}

// ═══ Day Photos Fullscreen Gallery ═══
function DayPhotosGallery({ dest, dayNum, startIdx, onClose }) {
  // Full list with per-photo tag + couple name
  const urls = customerPhotos[dest] || [];
  const tags = photoTags[dest] || [];
  const names = couplePhotoNames[dest] || [];
  const allItems = urls.map((img, i) => ({ img, tag: tags[i] || dest, name: names[i] || dest }));

  // Filter chips: All + unique tags
  const uniqueTags = [...new Set(allItems.map(p => p.tag))];
  const [filter, setFilter] = useState("All");
  const items = filter === "All" ? allItems : allItems.filter(p => p.tag === filter);

  const [idx, setIdx] = useState(Math.min(startIdx || 0, allItems.length - 1));
  const touchRef = useRef(null);
  const railRef = useRef(null);
  const total = items.length;
  const current = items[idx] || items[0];

  // Mobile fills the viewport; desktop centers a phone-sized box (mirrors VideoViewer).
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const frameStyle = isMobile
    ? { position: "fixed", inset: 0, borderRadius: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  const pickFilter = (f) => { setFilter(f); setIdx(0); };
  const handleTouchStart = (e) => { touchRef.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (touchRef.current === null) return;
    const diff = touchRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && idx < total - 1) setIdx(idx + 1);
      else if (diff < 0 && idx > 0) setIdx(idx - 1);
    }
    touchRef.current = null;
  };

  return (
    <div style={{ ...frameStyle, zIndex: 450, background: "#000", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* Top bar: counter + close */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "50px 16px 10px", zIndex: 2, flexShrink: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>{idx + 1}/{total}</span>
        <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <XIcon size={18} color="#fff" />
        </button>
      </div>

      {/* Filter chips */}
      <div className="hs hide-scrollbar" style={{ gap: 8, padding: "4px 16px 12px", flexShrink: 0 }}>
        {["All", ...uniqueTags].map((f) => (
          <button
            key={f}
            onClick={() => pickFilter(f)}
            style={{
              flexShrink: 0, padding: "9px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
              display: "inline-flex", alignItems: "center", gap: 5,
              background: filter === f ? C.p600 : "rgba(255,255,255,0.12)",
              color: "#fff", border: filter === f ? "none" : "1px solid rgba(255,255,255,0.25)",
            }}
          >
            {filter === f && f === "All" && <span style={{ fontWeight: 700 }}>✓</span>}
            {f}
          </button>
        ))}
      </div>

      {/* Main image */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", minHeight: 0 }} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <img src={current?.img} alt={`Photo ${idx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {idx > 0 && <div onClick={() => setIdx(idx - 1)} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%", cursor: "pointer" }} />}
        {idx < total - 1 && <div onClick={() => setIdx(idx + 1)} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "30%", cursor: "pointer" }} />}
      </div>

      {/* Caption */}
      <div style={{ textAlign: "center", padding: "14px 16px 10px", flexShrink: 0 }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>{current?.tag}</span>
        <span style={{ fontSize: 18, fontWeight: 400, color: "rgba(255,255,255,0.5)" }}> · {dest}</span>
      </div>

      {/* Thumbnail rail */}
      <div ref={railRef} className="hs hide-scrollbar" style={{ gap: 8, padding: "0 16px 28px", flexShrink: 0 }}>
        {items.map((p, i) => (
          <div
            key={i}
            onClick={() => setIdx(i)}
            style={{
              width: 64, height: 64, minWidth: 64, borderRadius: 12, overflow: "hidden", cursor: "pointer",
              border: i === idx ? `2px solid ${C.p600}` : "2px solid transparent",
              opacity: i === idx ? 1 : 0.85,
            }}
          >
            <img src={p.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══ All Combinations browse screen (full-screen list + filters) ═══
const PACE_LABELS = { relaxed: "Relaxed", balanced: "Balanced", active: "Active" };
function AllDayCombinationsScreen({ data, onPreview, onBack }) {
  const [paceFilter, setPaceFilter] = useState([]);
  const [actFilter, setActFilter] = useState([]);
  const [openFilter, setOpenFilter] = useState(null); // null | "pace" | "activities"
  const [actSearch, setActSearch] = useState("");

  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const frameStyle = isMobile
    ? { position: "fixed", inset: 0, borderRadius: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  if (!data) return null;
  const { dayNumber, city, combinations } = data;

  // Filter facets
  const paceOpts = [...new Set(combinations.map(c => c.scoring.pace))];
  const actOpts = [...new Set(combinations.flatMap(c => c.activities))];

  const toggle = (list, setList, val) =>
    setList(list.includes(val) ? list.filter(v => v !== val) : [...list, val]);

  const filtered = combinations.filter(c => {
    const paceOk = paceFilter.length === 0 || paceFilter.includes(c.scoring.pace);
    const actOk = actFilter.length === 0 || c.activities.some(a => actFilter.includes(a));
    return paceOk && actOk;
  });

  const totalActive = paceFilter.length + actFilter.length;

  const sheetChip = (label, active, onClick) => (
    <button
      key={label}
      onClick={onClick}
      style={{
        padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit",
        fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
        border: `1px solid ${active ? C.p600 : C.div}`,
        background: active ? C.p600 : C.white,
        color: active ? "#fff" : C.head,
      }}
    >
      {label}
    </button>
  );

  // Floating filter button
  const filterPill = (label, count, key) => (
    <button
      data-testid={`filter-${key}`}
      onClick={() => { setActSearch(""); setOpenFilter(key); }}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "10px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit",
        fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
        border: `1px solid ${count > 0 ? C.p600 : C.div}`,
        background: count > 0 ? C.p100 : C.white,
        color: count > 0 ? C.p600 : C.head,
      }}
    >
      <SlidersHorizontal size={14} color={count > 0 ? C.p600 : C.sub} />
      {label}{count > 0 ? ` · ${count}` : ""}
    </button>
  );

  const visibleActOpts = actOpts.filter(a => a.toLowerCase().includes(actSearch.trim().toLowerCase()));

  return (
    <div style={{ ...frameStyle, zIndex: 350, background: C.white, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ padding: "50px 16px 12px", display: "flex", alignItems: "center", gap: 10, borderBottom: `1px solid ${C.div}`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={18} color={C.head} />
        </button>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.head }}>All day plans</p>
          <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub }}>Day {dayNumber} · {city}</p>
        </div>
      </div>

      {/* Result list */}
      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "12px 16px 84px" }}>
        <p style={{ margin: "0 0 10px", fontSize: 12, color: C.sub }}>
          {filtered.length} {filtered.length === 1 ? "plan" : "plans"}
        </p>
        {filtered.map((c, ci) => (
          <div
            key={c.id}
            data-testid={`combo-card-${ci}`}
            onClick={() => onPreview(c)}
            style={{
              display: "flex", alignItems: "center", gap: 12, padding: 10, marginBottom: 10,
              border: `1px solid ${C.div}`, borderRadius: 14, background: C.white, cursor: "pointer",
            }}
          >
            <img src={c.heroImage} alt="" style={{ width: 72, height: 72, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.head, lineHeight: 1.3 }}>
                {c.activities.join(", ")}
              </p>
              <p style={{ margin: "5px 0 0", fontSize: 11, color: C.sub }}>
                {PACE_LABELS[c.scoring.pace]}
                {c.priceDelta !== 0 && (
                  <span style={{ color: c.priceDelta > 0 ? "#D92D20" : "#039855", fontWeight: 600 }}>
                    {"  ·  "}{c.priceDelta > 0 ? "+" : "−"}₹{Math.abs(c.priceDelta).toLocaleString("en-IN")}
                  </span>
                )}
              </p>
            </div>
            <ChevronRight size={18} color={C.inact} style={{ flexShrink: 0 }} />
          </div>
        ))}
        {filtered.length === 0 && (
          <p style={{ textAlign: "center", color: C.sub, fontSize: 13, marginTop: 40 }}>
            No plans match these filters.
          </p>
        )}
      </div>

      {/* Floating filter row */}
      <div style={{
        position: "absolute", bottom: "calc(16px + env(safe-area-inset-bottom))", left: 0, right: 0,
        display: "flex", justifyContent: "center", gap: 10, zIndex: 6, pointerEvents: "none",
      }}>
        <div style={{ display: "inline-flex", gap: 10, pointerEvents: "auto", filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.18))" }}>
          {filterPill("Pace", paceFilter.length, "pace")}
          {filterPill("Activities", actFilter.length, "activities")}
          {totalActive > 0 && (
            <button
              onClick={() => { setPaceFilter([]); setActFilter([]); }}
              style={{
                display: "inline-flex", alignItems: "center", padding: "10px 14px", borderRadius: 999,
                border: `1px solid ${C.div}`, background: C.white, color: C.sub,
                fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Filter sheet */}
      {openFilter && (
        <>
          <div onClick={() => setOpenFilter(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 10 }} />
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 11,
            background: C.white, borderRadius: "20px 20px 0 0",
            display: "flex", flexDirection: "column", maxHeight: "72%",
            animation: "sheetSlideUp 0.28s ease-out forwards",
          }}>
            {/* Sheet header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 12px", flexShrink: 0 }}>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.head }}>
                {openFilter === "pace" ? "Pace" : "Activities"}
              </p>
              <button onClick={() => setOpenFilter(null)} style={{ width: 30, height: 30, borderRadius: "50%", border: "none", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <XIcon size={16} color={C.sub} />
              </button>
            </div>

            {/* Activities search */}
            {openFilter === "activities" && (
              <div style={{ padding: "0 16px 12px", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 10, background: C.bg, border: `1px solid ${C.div}` }}>
                  <Search size={16} color={C.inact} />
                  <input
                    data-testid="activity-search"
                    value={actSearch}
                    onChange={(e) => setActSearch(e.target.value)}
                    placeholder="Search activities"
                    autoFocus
                    style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 14, color: C.head, fontFamily: "inherit" }}
                  />
                  {actSearch && (
                    <button onClick={() => setActSearch("")} style={{ border: "none", background: "transparent", cursor: "pointer", display: "flex", padding: 0 }}>
                      <XIcon size={15} color={C.inact} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Options */}
            <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "0 16px 12px", display: "flex", flexWrap: "wrap", gap: 8, alignContent: "flex-start" }}>
              {openFilter === "pace"
                ? paceOpts.map(p => sheetChip(PACE_LABELS[p] || p, paceFilter.includes(p), () => toggle(paceFilter, setPaceFilter, p)))
                : visibleActOpts.length > 0
                  ? visibleActOpts.map(a => sheetChip(a, actFilter.includes(a), () => toggle(actFilter, setActFilter, a)))
                  : <p style={{ width: "100%", textAlign: "center", color: C.sub, fontSize: 13, margin: "24px 0" }}>No activities match "{actSearch}".</p>
              }
            </div>

            {/* Sheet footer */}
            <div style={{ display: "flex", gap: 10, padding: "12px 16px calc(16px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.div}`, flexShrink: 0 }}>
              <button
                onClick={() => (openFilter === "pace" ? setPaceFilter([]) : setActFilter([]))}
                style={{ flex: "0 0 auto", padding: "13px 18px", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
              >
                Clear
              </button>
              <button
                onClick={() => setOpenFilter(null)}
                style={{ flex: 1, padding: "13px 0", borderRadius: 12, border: "none", background: C.p600, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
              >
                Show {filtered.length} {filtered.length === 1 ? "plan" : "plans"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ═══ Day Preview (visualise an option before finalising) ═══
function DayPreviewViewer({ option, dest, days, dayIndex, dayNumber, city, itineraryId, onChoose, onBack, onPhotoOpen }) {
  const actImgs = destData[dest]?.actImgs || [];
  const cards = (option.activities || []).map((name, i) => ({
    name,
    img: actImgs[(i * 3 + 2) % (actImgs.length || 1)] || option.heroImage,
  }));
  const [idx, setIdx] = useState(0);
  const [sheetState, setSheetState] = useState("hidden"); // "hidden" | "peek" | "full"
  const [activeMetric, setActiveMetric] = useState(null);
  const touchStart = useRef(null);
  const total = cards.length;
  const cur = cards[idx] || cards[0];

  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const frameStyle = isMobile
    ? { position: "fixed", inset: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  // Day-detail scoring/tours for THIS option (real city/travel context, option's activities).
  const synthDay = { city, activities: cards.map(c => ({ name: c.name, img: c.img })) };
  const daysForScoring = (days && days.length)
    ? days.map((d, i) => (i === dayIndex ? synthDay : d))
    : [synthDay];
  const scoreIdx = (days && days.length) ? dayIndex : 0;
  const scoring = getDayScoring(synthDay, scoreIdx, daysForScoring);
  const tours = getDayTours(synthDay, scoreIdx, daysForScoring);
  const allDaysScoring = getAllDaysScoring(daysForScoring);
  const description = `Curated experiences in ${city}, with guided activities, transfers, and tasting stops included.`;

  const next = () => idx < total - 1 && setIdx(idx + 1);
  const prev = () => idx > 0 && setIdx(idx - 1);
  const handleTap = (e) => {
    if (sheetState !== "hidden") return;
    const rect = e.currentTarget.getBoundingClientRect();
    (e.clientX - rect.left > rect.width * 0.5) ? next() : prev();
  };
  const onTS = (e) => { touchStart.current = e.touches[0].clientX; };
  const onTE = (e) => {
    if (touchStart.current === null || sheetState !== "hidden") { touchStart.current = null; return; }
    const d = touchStart.current - e.changedTouches[0].clientX;
    if (d > 50) next(); else if (d < -50) prev();
    touchStart.current = null;
  };

  return (
    <div style={{ ...frameStyle, zIndex: 400, background: "#000", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <img src={cur?.img} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, background: "linear-gradient(180deg, rgba(0,0,0,0.7), transparent)", zIndex: 2 }} />
      {sheetState === "hidden" && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 320, background: "linear-gradient(transparent, rgba(0,0,0,0.9))", zIndex: 2 }} />
      )}
      {sheetState === "hidden" && (
        <div onClick={handleTap} onTouchStart={onTS} onTouchEnd={onTE} style={{ position: "absolute", inset: 0, zIndex: 1 }} />
      )}

      {/* Top - progress + back + preview badge */}
      <div style={{ position: "relative", zIndex: 5, padding: "50px 16px 0" }}>
        <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
          {cards.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 8, background: "rgba(255,255,255,0.4)", overflow: "hidden" }}>
              <div style={{ width: i <= idx ? "100%" : "0%", height: "100%", background: "#fff" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onBack} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            <ArrowLeft size={16} color="#fff" />
          </button>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", padding: "5px 10px", borderRadius: 999, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Preview · not selected yet
          </span>
        </div>
      </div>

      {/* Bottom - day/city, activity, customer photos, caption, day-details, choose CTA */}
      {sheetState === "hidden" && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 16px 28px", zIndex: 5 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.85)", letterSpacing: 0.2, textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>
              Day {dayNumber} · {city}
            </span>
            {option.isCurrent ? (
              <button data-testid="preview-current-day" onClick={onBack} style={{ flexShrink: 0, padding: "8px 16px", borderRadius: 999, border: "1.5px solid rgba(255,255,255,0.6)", background: "rgba(0,0,0,0.25)", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}>
                Current day
              </button>
            ) : (
              <button data-testid="preview-choose-day" onClick={onChoose} style={{ flexShrink: 0, padding: "8px 18px", borderRadius: 999, border: "none", background: C.p600, color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", boxShadow: "0 4px 14px rgba(227,27,83,0.45)" }}>
                Choose this day
              </button>
            )}
          </div>
          <p onClick={() => setSheetState("peek")} style={{ margin: "4px 0 8px", fontSize: 22, fontWeight: 700, color: "#fff", lineHeight: 1.2, textShadow: "0 1px 12px rgba(0,0,0,0.5)", cursor: "pointer", width: "fit-content" }}>
            {cur?.name}
          </p>

          {/* Customer photos - social proof, opens the gallery */}
          {dest && customerPhotos[dest] && (
            <div
              onClick={() => onPhotoOpen && onPhotoOpen(dayNumber, 0)}
              style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, cursor: "pointer", width: "fit-content" }}
            >
              <div style={{ display: "flex", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}>
                {customerPhotos[dest].slice(0, 3).map((img, i) => (
                  <div key={i} style={{ width: 22, height: 22, borderRadius: "50%", overflow: "hidden", border: "1.5px solid #fff", marginLeft: i > 0 ? -8 : 0 }}>
                    <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 12, color: "#fff", fontWeight: 600, textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>
                See {customerPhotos[dest].length} traveller photos
              </span>
            </div>
          )}

          {/* Caption - tap opens the day plan */}
          <p onClick={() => setSheetState("peek")} style={{ margin: 0, fontSize: 12, color: "#F9F9FB", lineHeight: 1.4, opacity: 0.92, textShadow: "0 1px 6px rgba(0,0,0,0.5)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", cursor: "pointer" }}>
            {description}
          </p>

          {/* View details indicator - opens the day plan */}
          <div
            onClick={() => setSheetState("peek")}
            style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 12, cursor: "pointer", width: "fit-content", opacity: 0.85 }}
          >
            <ChevronUp size={14} color="#fff" />
            <span style={{ fontSize: 11, color: "#fff", fontWeight: 500, textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>Tap to see day details</span>
          </div>
        </div>
      )}

      {/* Day-detail sheet (same component as the live video flow) */}
      {sheetState !== "hidden" && (
        <DaySheet
          state={sheetState}
          setState={setSheetState}
          day={synthDay}
          dayNum={dayNumber}
          dayIdx={scoreIdx}
          dest={dest}
          itineraryId={itineraryId}
          scoring={scoring}
          tours={tours}
          description={description}
          canChangeDay={false}
          onMetricOpen={setActiveMetric}
          onChangeDay={() => {}}
          onPhotoOpen={onPhotoOpen}
        />
      )}

      {activeMetric && (
        <DayScoreModal
          metric={activeMetric}
          scoring={scoring}
          allDaysScoring={allDaysScoring}
          currentDayIdx={scoreIdx}
          dayLabel={`Day ${dayNumber} · ${city}`}
          onClose={() => setActiveMetric(null)}
        />
      )}
    </div>
  );
}

// ═══ Flight Card (for ItineraryDetail) ═══
function FlightCard({ flight, leg, itineraryId, legIndex }) {
  return (
    <div style={{ borderRadius: 14, border: `1px solid ${C.div}`, padding: 14, background: C.white, position: "relative" }}>
      {/* Edit button */}
      <Link
        to={`/flights/${itineraryId}/${legIndex}?current=${encodeURIComponent(flight.id)}`}
        style={{
          position: "absolute", top: 10, right: 10,
          width: 30, height: 30, borderRadius: 8,
          background: C.p100, border: `1px solid ${C.p300}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", textDecoration: "none",
        }}
      >
        <ArrowLeftRight size={13} color={C.p600} />
      </Link>

      {/* Direction label */}
      <p style={{ fontSize: 11, fontWeight: 600, color: C.sub, margin: "0 0 2px", textTransform: "uppercase", letterSpacing: 0.5 }}>
        {leg.direction === "outbound" ? "Outbound" : leg.direction === "return" ? "Return" : "Transfer"}
      </p>

      {/* Airline + Price */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, paddingRight: 36 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: C.head, margin: 0 }}>{flight.airline}</p>
      </div>

      {/* Flight leg visual */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: C.head, margin: 0 }}>{flight.dep}</p>
          <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>{flight.from}</p>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 10px" }}>
          <span style={{ fontSize: 11, color: C.inact }}>{flight.duration}</span>
          <div style={{ width: "100%", height: 1, background: C.div, margin: "4px 0", position: "relative" }}>
            <Plane size={12} color="#D97706" fill="#D97706" style={{ position: "absolute", top: -6, left: "50%", transform: "translateX(-50%)" }} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 600, color: flight.stops === 0 ? "#027A48" : C.p600 }}>
            {flight.stops === 0 ? "Non-stop" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
          </span>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: C.head, margin: 0 }}>{flight.arr}</p>
          <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>{flight.to}</p>
        </div>
      </div>

      {/* Price */}
      <p style={{ fontSize: 13, fontWeight: 600, color: C.p600, margin: 0 }}>₹ {formatPrice(flight.price)} <span style={{ fontSize: 11, fontWeight: 400, color: C.inact }}>/person</span></p>
    </div>
  );
}

// ═══ Full-Screen Video/Stories Viewer ═══
function VideoViewer({ days, dest, itineraryId, initialDay, initialActivity, onPhotoOpen, onClose }) {
  const navigate = useNavigate();
  const [dayIdx, setDayIdx] = useState(initialDay);
  const [actIdx, setActIdx] = useState(initialActivity);
  const [muted, setMuted] = useState(false);
  const touchStart = useRef(null);
  const [showActivityDetail, setShowActivityDetail] = useState(false);
  const [showRecommended, setShowRecommended] = useState(false);
  const openActivityDetail = () => setShowActivityDetail(true);
  const LEISURE_IMG = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80&auto=format&fit=crop";

  // Mobile fills the viewport; desktop centers a 390x844 phone-sized box.
  // Use position:fixed so the viewer escapes the tall scrollable parent
  // (ItineraryDetail's root has position:relative and spans all content).
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const viewerStyle = isMobile
    ? { position: "fixed", inset: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  const currentDay = days[dayIdx];
  const activities = currentDay?.activities || [];
  const isLeisureDay = !!currentDay?.leisure;
  // A leisure day is a single "slide": a generic image, no per-activity reel.
  const slideCount = isLeisureDay ? 1 : activities.length;
  const currentAct = activities[actIdx] || activities[0];
  const bgImg = isLeisureDay ? LEISURE_IMG : currentAct?.img;
  const dayNum = days.slice(0, dayIdx).reduce((a, d) => a + d.n, 0) + 1;

  const description = `Curated experiences in ${currentDay?.city}, with guided activities, transfers, and tasting stops included.`;
  const actDescription = isLeisureDay
    ? `Nothing's planned today - relax at your own pace, or explore the recommended spots below. Nothing here is pre-booked.`
    : currentAct?.name
      ? `${currentAct.name} in ${currentDay?.city} - a hand-picked highlight with private transfers, a local guide, and time to truly soak it in.`
      : description;
  const title = isLeisureDay ? "Leisure day" : currentAct?.name;

  const goNext = useCallback(() => {
    if (actIdx < slideCount - 1) {
      setActIdx(a => a + 1);
    } else if (dayIdx < days.length - 1) {
      setDayIdx(d => d + 1);
      setActIdx(0);
    }
  }, [actIdx, slideCount, dayIdx, days.length]);

  const goPrev = useCallback(() => {
    if (actIdx > 0) {
      setActIdx(a => a - 1);
    } else if (dayIdx > 0) {
      const prev = days[dayIdx - 1];
      setDayIdx(d => d - 1);
      setActIdx(prev.leisure ? 0 : (prev.activities?.length || 1) - 1);
    }
  }, [actIdx, dayIdx, days]);

  const handleTap = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x > rect.width * 0.55) goNext();
    else goPrev();
  };

  const handleTouchStart = (e) => { touchStart.current = e.touches[0].clientY; };
  const handleTouchEnd = (e) => {
    if (!touchStart.current) { touchStart.current = null; return; }
    const diff = touchStart.current - e.changedTouches[0].clientY;
    if (diff > 60 && dayIdx < days.length - 1) { setDayIdx(d => d + 1); setActIdx(0); }
    else if (diff < -60 && dayIdx > 0) { setDayIdx(d => d - 1); setActIdx(0); }
    touchStart.current = null;
  };

  return (
    <div style={{ ...viewerStyle, zIndex: 200, background: "#000", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* Background image - always present */}
      <img src={bgImg} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />

      {/* Top dark gradient - always */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 100, background: "linear-gradient(180deg, rgba(0,0,0,0.8) 10%, rgba(0,0,0,0) 100%)", zIndex: 2 }} />

      {/* Bottom gradient */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 220, background: "linear-gradient(transparent, rgba(0,0,0,0.85))", zIndex: 2 }} />

      {/* Tap zone (left/right nav) */}
      <div onClick={handleTap} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} style={{ position: "absolute", inset: 0, zIndex: 1 }} />

      {/* TOP - progress bars + activity title + close (always visible) */}
      <div style={{ position: "relative", zIndex: 5, padding: "50px 16px 0" }}>
        <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
          {Array.from({ length: slideCount }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 8, background: "rgba(255,255,255,0.5)", overflow: "hidden" }}>
              <div style={{ width: i < actIdx ? "100%" : i === actIdx ? "60%" : "0%", height: "100%", background: "#fff", transition: "width 0.3s" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <button onClick={(e) => { e.stopPropagation(); setMuted(m => !m); }} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            {muted ? <VolumeX size={16} color="#fff" /> : <Volume2 size={16} color="#fff" />}
          </button>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            <XIcon size={16} color="#fff" />
          </button>
        </div>
      </div>

      {/* BOTTOM - activity only (Instagram style); opens the activity detail page */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 16px 28px", zIndex: 5 }}>
        {/* Day context kicker - plain label, not interactive */}
        <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.85)", letterSpacing: 0.2, textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>
          Day {dayNum} · {currentDay?.city}
        </span>
        <p onClick={isLeisureDay ? undefined : openActivityDetail} style={{ margin: "4px 0 8px", fontSize: 22, fontWeight: 700, color: "#fff", lineHeight: 1.2, textShadow: "0 1px 12px rgba(0,0,0,0.5)", cursor: isLeisureDay ? "default" : "pointer", width: "fit-content" }}>
          {title}
        </p>

        {/* Customer photos - social proof, opens couples' photo gallery */}
        {dest && customerPhotos[dest] && (
          <div
            onClick={(e) => { e.stopPropagation(); if (onPhotoOpen) onPhotoOpen(dayNum, 0); }}
            style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, cursor: "pointer", width: "fit-content" }}
          >
            <div style={{ display: "flex", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}>
              {customerPhotos[dest].slice(0, 3).map((img, i) => (
                <div key={i} style={{ width: 22, height: 22, borderRadius: "50%", overflow: "hidden", border: "1.5px solid #fff", marginLeft: i > 0 ? -8 : 0 }}>
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
            <span style={{ fontSize: 12, color: "#fff", fontWeight: 600, textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>
              See {customerPhotos[dest].length} traveller photos
            </span>
          </div>
        )}

        {/* Caption - tap opens the activity detail page (not on a leisure day) */}
        <p onClick={isLeisureDay ? undefined : openActivityDetail} style={{ margin: 0, fontSize: 12, color: "#F9F9FB", lineHeight: 1.4, opacity: 0.92, textShadow: "0 1px 6px rgba(0,0,0,0.5)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", cursor: isLeisureDay ? "default" : "pointer" }}>
          {actDescription}
        </p>

        {/* Bottom action - recommended places on a leisure day, else activity details */}
        {isLeisureDay ? (
          <button
            onClick={(e) => { e.stopPropagation(); setShowRecommended(true); }}
            style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 18px", borderRadius: 999, border: "none", background: "#fff", color: C.head, fontSize: 13.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
          >
            <Sparkles size={15} color={C.p600} /> View recommended activities
          </button>
        ) : (
          <div
            onClick={openActivityDetail}
            style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 12, cursor: "pointer", width: "fit-content", opacity: 0.9 }}
          >
            <ChevronRight size={14} color="#fff" />
            <span style={{ fontSize: 11, color: "#fff", fontWeight: 500, textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>View activity details</span>
          </div>
        )}
      </div>

      {/* Activity detail - bottom drawer over the reel (keeps video in context) */}
      {showActivityDetail && currentAct && (
        <ActivityDetailSheet
          detail={buildActivityDetail(currentAct, { city: currentDay?.city, country: dest, isBooked: true, dayNum })}
          onClose={() => setShowActivityDetail(false)}
        />
      )}

      {/* Recommended activities - leisure-day bottom sheet */}
      {showRecommended && (
        <RecommendedActivitiesSheet ideas={currentDay?.ideas} city={currentDay?.city} onClose={() => setShowRecommended(false)} />
      )}
    </div>
  );
}

// Bottom sheet listing self-explore ideas for a leisure day.
function RecommendedActivitiesSheet({ ideas = [], city, onClose }) {
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 20, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", animation: "fadeInBg 0.2s ease-out" }} />
      <div style={{ position: "relative", background: C.white, borderRadius: "16px 16px 0 0", maxHeight: "82%", overflowY: "auto", animation: "sheetSlideUp 0.25s ease-out", paddingBottom: "calc(20px + env(safe-area-inset-bottom))" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px 8px" }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.head }}>Recommended activities</h3>
          <button onClick={onClose} aria-label="Close" style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <XIcon size={16} color={C.sub} />
          </button>
        </div>
        <p style={{ margin: "0 20px 12px", fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>
          Ideas to explore on your own in {city}. Nothing is pre-booked, just tell your trip manager if you'd like us to arrange any.
        </p>
        <div style={{ padding: "0 16px" }}>
          {ideas.map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: 8, borderRadius: 12, border: `1px solid ${C.div}`, marginBottom: 10 }}>
              <div style={{ width: 64, height: 64, borderRadius: 8, overflow: "hidden", background: "#F5F5F5", flexShrink: 0, backgroundImage: it.photo ? `url(${it.photo})` : "none", backgroundSize: "cover", backgroundPosition: "center" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: C.head }}>{it.title}</p>
                {it.caption && <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.sub, lineHeight: "17px" }}>{it.caption}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══ Activity detail - draggable bottom drawer (opens at 50%, snaps 50% ↔ 92%) ═══
const SHEET_SNAPS = [0.5, 0.92];
// `footer` is optional: the wizard's activities step passes a select button so
// somebody can decide from the sheet without closing it first.
export function ActivityDetailSheet({ detail, onClose, footer }) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const frameStyle = isMobile
    ? { position: "fixed", inset: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const [heightPct, setHeightPct] = useState(0.5);
  const [dragging, setDragging] = useState(false);

  const onHandleDown = (e) => {
    const frame = frameRef.current;
    if (!frame) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { rect: frame.getBoundingClientRect() };
    setDragging(true);
  };
  const onHandleMove = (e) => {
    if (!dragRef.current) return;
    const { rect } = dragRef.current;
    const pct = (rect.bottom - e.clientY) / rect.height;
    setHeightPct(Math.max(0.28, Math.min(0.96, pct)));
  };
  const onHandleUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    setHeightPct(h => {
      if (h < 0.36) { onClose(); return h; }          // dragged down far enough → dismiss
      return SHEET_SNAPS.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a));
    });
  };

  return (
    <div ref={frameRef} style={{ ...frameStyle, zIndex: 210, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      {/* Scrim - tap to dismiss, keeps the video peeking above */}
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", animation: "fadeInBg 0.2s ease-out" }} />

      {/* Sheet */}
      <div style={{ position: "relative", height: `${heightPct * 100}%`, background: "#fff", borderRadius: "20px 20px 0 0", display: "flex", flexDirection: "column", overflow: "hidden", animation: "sheetSlideUp 0.28s cubic-bezier(0.32,0.72,0,1)", transition: dragging ? "none" : "height 0.28s cubic-bezier(0.32,0.72,0,1)" }}>
        {/* Drag handle + close */}
        <div
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          style={{ position: "relative", flexShrink: 0, paddingTop: 10, paddingBottom: 8, cursor: "row-resize", touchAction: "none" }}
        >
          <div style={{ width: 40, height: 5, borderRadius: 4, background: "#D5D7E0", margin: "0 auto" }} />
          <button onClick={onClose} onPointerDown={(e) => e.stopPropagation()} style={{ position: "absolute", top: 8, right: 14, width: 30, height: 30, borderRadius: "50%", background: "#F4F5F8", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}>
            <XIcon size={16} color="#181E4C" />
          </button>
        </div>
        {/* Scrollable detail body */}
        <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", paddingBottom: 24 }}>
          <ActivityDetailScroll detail={detail} />
        </div>
        {footer && (
          <div style={{ flexShrink: 0, padding: "10px 16px 18px", borderTop: `1px solid ${C.div}`, background: "#fff" }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══ Day Detail - full-screen page with prev/next day switcher ═══
function DayDetailScreen({ days, dayIndex, setDayIndex, dest, itineraryId, canChangeDay, onChangeDay, onPhotoOpen, onClose, dayRatingFor, dayReviewItem }) {
  const [activeMetric, setActiveMetric] = useState(null);
  const [transferDetail, setTransferDetail] = useState(null);
  const [reviewTour, setReviewTour] = useState(null);
  const day = days[dayIndex];

  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const frameStyle = isMobile
    ? { position: "fixed", inset: 0 }
    : { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, borderRadius: 44 };

  const scoring = useMemo(() => getDayScoring(day, dayIndex, days), [day, dayIndex, days]);
  const tours = useMemo(() => getDayTours(day, dayIndex, days), [day, dayIndex, days]);
  const allDaysScoring = useMemo(() => getAllDaysScoring(days), [days]);

  const photos = dest && customerPhotos[dest] ? customerPhotos[dest] : [];
  const galleryItems = photos.length >= 6 ? photos.slice(0, 6) : [...photos, ...(day?.activities || [])].slice(0, 6);
  const activityNames = (day?.activities || []).map(a => a.name).filter(Boolean).join(", ");

  // Day-type flags (from dayMeta). Scoring shows for every type except a full
  // leisure day; transfers come from meta, so drop getDayTours' auto intro.
  const isLeisure = !!day?.leisure;
  const isDeparture = !!day?.departure;
  const hasTransfers = (day?.transfers?.length || 0) > 0;
  const isFullLeisure = isLeisure && !hasTransfers && !isDeparture;
  const showScoring = !isFullLeisure;
  const heroTitle = isDeparture ? "Departure day" : isLeisure ? `Leisure in ${day?.city}` : activityNames;
  const toursNoIntro = tours.map((t) => ({ ...t, intro: null }));
  // Each transfer becomes its own tour-style block: route heading, car photo,
  // and a tappable card (chevron) that opens the transfer detail.
  const transferBlocks = (day?.transfers || []).map((t) => ({
    heading: t.header || `${t.from} to ${t.to} transfer`,
    intro: null,
    items: [{
      name: t.name || `Private transfer to ${t.to}`,
      img: t.img || day?.activities?.[0]?.img,
      desc: t.desc || `${t.from} to ${t.to}`,
      onTap: () => setTransferDetail(t),
    }],
  }));

  const hasPrev = dayIndex > 0;
  const hasNext = dayIndex < days.length - 1;
  const navBtn = (enabled) => ({
    width: 30, height: 30, borderRadius: "50%", border: `1px solid ${C.div}`, background: C.white,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: enabled ? "pointer" : "default",
    opacity: enabled ? 1 : 0.35, flexShrink: 0,
  });

  return (
    <div style={{ ...frameStyle, zIndex: 120, background: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* Top bar: back + prev/next day switcher - sits on the brand hero tint */}
      <div style={{ flexShrink: 0, padding: "16px 12px 12px", background: "#FFF1F4", display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={18} color={C.head} />
        </button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, minWidth: 0 }}>
          <button onClick={() => hasPrev && setDayIndex(dayIndex - 1)} style={navBtn(hasPrev)} aria-label="Previous day">
            <ChevronLeft size={16} color={C.head} />
          </button>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.head, whiteSpace: "nowrap" }}>Day {day?.dayNum} · {day?.city}</p>
          <button onClick={() => hasNext && setDayIndex(dayIndex + 1)} style={navBtn(hasNext)} aria-label="Next day">
            <ChevronRight size={16} color={C.head} />
          </button>
        </div>
        <div style={{ width: 34, flexShrink: 0 }} />
      </div>

      {/* Body */}
      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", paddingBottom: 24 }}>
        {/* Brand hero - title + scoring bonded on one soft-pink surface */}
        <div style={{ background: "linear-gradient(180deg, #FFF1F4 0%, #FFF6F8 100%)", padding: "4px 0 16px", borderBottom: `1px solid ${C.div}` }}>
          <div style={{ padding: "8px 20px 14px" }}>
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: "#181E4C", lineHeight: 1.25 }}>{heroTitle}</h2>
          </div>
          {/* Traveller rating sits above the day-pace card, and is the only
              way into the loved / liked / not-for-me breakdown. */}
          {(() => {
            const dr = dayRatingFor ? dayRatingFor(day, dayIndex) : null;
            return dr ? (
              <div style={{ padding: "0 20px 14px" }}>
                <DayRatingRow rating={dr} onOpen={() => setReviewTour(dayReviewItem(day, dayIndex))} />
              </div>
            ) : null;
          })()}
          {showScoring && (
            <div style={{ padding: "0 16px" }}>
              <div style={{ borderRadius: 16, overflow: "hidden", background: "#fff", border: "1px solid #FFE0E7", boxShadow: "0 2px 10px rgba(253,1,79,0.06)" }}>
                <DayScoreRow scoring={scoring} onOpen={setActiveMetric} bg="#fff" borderColor="transparent" divider="#FFE0E7" />
              </div>
            </div>
          )}
        </div>

        {/* Your day will cover - content varies by day type */}
        <div style={{ padding: "16px 20px 0" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500, color: "#181E4C" }}>Your day will cover:</h3>
        </div>
        {isDeparture ? (
          <div style={{ padding: "12px 20px 8px" }}>
            {transferBlocks.map((tb, ti) => (
              <TourBlock key={ti} tour={tb} itineraryId={itineraryId} dayIdx={dayIndex} />
            ))}
          </div>
        ) : isFullLeisure ? (
          <>
            <LeisureCard hasTransfer={false} />
            <ExploreIdeas ideas={day.ideas} />
          </>
        ) : (isLeisure && hasTransfers) ? (
          <>
            <div style={{ padding: "12px 20px 0" }}>
              {transferBlocks.map((tb, ti) => (
                <TourBlock key={ti} tour={tb} itineraryId={itineraryId} dayIdx={dayIndex} />
              ))}
            </div>
            <LeisureStrip />
            <ExploreIdeas ideas={day.ideas} />
          </>
        ) : (
          <div style={{ padding: "12px 20px 8px" }}>
            {transferBlocks.map((tb, ti) => (
              <TourBlock key={`tr-${ti}`} tour={tb} itineraryId={itineraryId} dayIdx={dayIndex} />
            ))}
            {(hasTransfers ? toursNoIntro : tours).map((tour, ti) => (
              <TourBlock key={ti} tour={tour} itineraryId={itineraryId} dayIdx={dayIndex} />
            ))}
          </div>
        )}

        <div style={{ height: 1, background: "#E0E2EB", margin: "8px 0" }} />

        {/* Traveller stories grid */}
        {galleryItems.length >= 3 && (
          <div style={{ padding: "8px 20px 24px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 500, color: "#181E4C" }}>Traveller stories</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {galleryItems.map((p, i) => {
                const src = p.img || p;
                return (
                  <div key={i} onClick={() => onPhotoOpen && onPhotoOpen(day?.dayNum, i)} style={{ aspectRatio: "1 / 1", borderRadius: 8, overflow: "hidden", background: "#F5F5F5", cursor: "pointer" }}>
                    <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating CTA - opens the day-selection drawer */}
      {canChangeDay && (
        <div style={{ flexShrink: 0, padding: "12px 16px calc(12px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.div}`, background: "#fff", boxShadow: "0 -2px 12px rgba(0,0,0,0.06)" }}>
          <button onClick={() => onChangeDay(dayIndex)} style={{ width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 16px", background: C.head, border: "none", borderRadius: 14, fontSize: 15, fontWeight: 600, color: "#fff", cursor: "pointer", fontFamily: "inherit" }}>
            <RefreshCw size={16} color="#fff" />
            Change this day
          </button>
        </div>
      )}

      {/* Metric drill-in modal */}
      {activeMetric && (
        <DayScoreModal
          metric={activeMetric}
          scoring={scoring}
          allDaysScoring={allDaysScoring}
          currentDayIdx={dayIndex}
          dayLabel={`Day ${day?.dayNum} · ${day?.city}`}
          onClose={() => setActiveMetric(null)}
        />
      )}

      {/* Transfer detail sheet */}
      {transferDetail && (
        <TransferDetailSheet transfer={transferDetail} onClose={() => setTransferDetail(null)} />
      )}

      {/* Tour reviews sheet */}
      {reviewTour && (
        <TourReviewsSheet item={reviewTour} onClose={() => setReviewTour(null)} />
      )}
    </div>
  );
}

// Bottom sheet with the full transfer detail, opened from a transfer card.
function TransferDetailSheet({ transfer: t, onClose }) {
  const meta = [t.sharing, t.vehicle && (t.vehicle.charAt(0).toUpperCase() + t.vehicle.slice(1)), t.duration].filter(Boolean).join(" · ");
  const included = t.included || [
    "Meet & greet at the pickup point",
    "English-speaking chauffeur",
    "Air-conditioned vehicle, bottled water",
    "All tolls, parking and taxes",
  ];
  const Row = ({ label, value }) => (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, padding: "10px 0", borderTop: `1px solid ${C.div}` }}>
      <span style={{ fontSize: 12.5, color: C.sub }}>{label}</span>
      <span style={{ fontSize: 13.5, fontWeight: 600, color: C.head, textAlign: "right" }}>{value}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 200, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", animation: "fadeInBg 0.2s ease-out" }} />
      <div style={{ position: "relative", background: C.white, borderRadius: "16px 16px 0 0", maxHeight: "86%", overflowY: "auto", animation: "sheetSlideUp 0.25s ease-out", paddingBottom: "calc(20px + env(safe-area-inset-bottom))" }}>
        {t.img && (
          <div style={{ position: "relative", height: 180, background: `url(${t.img}) center/cover no-repeat` }}>
            <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: 12, right: 12, width: 32, height: 32, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <XIcon size={18} color="#fff" />
            </button>
          </div>
        )}
        <div style={{ padding: "16px 20px 8px" }}>
          <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: C.head }}>{t.name || `Transfer to ${t.to}`}</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: C.head, fontWeight: 600 }}>
            <span>{t.from}</span>
            <ArrowRight size={14} color={C.sub} />
            <span>{t.to}</span>
          </div>
          <div style={{ marginTop: 14 }}>
            <Row label={t.vehicle === "train" ? "Train" : "Vehicle"} value={meta || "Private car"} />
            {t.duration && <Row label="Approx. time" value={t.duration} />}
            <Row label="Cost" value="Included in your package" />
          </div>
          <p style={{ margin: "16px 0 8px", fontSize: 13, fontWeight: 700, color: C.sub, letterSpacing: 0.3 }}>WHAT'S INCLUDED</p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: C.head, lineHeight: "22px" }}>
            {included.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

// One tour group: heading + dashed-line timeline of items (intro text + activity cards).
function TourBlock({ tour, itineraryId, dayIdx }) {
  const navigate = useNavigate();
  // No rating here any more — a day is rated once, on the "Your day will cover"
  // row above, not once per tour.
  return (
    <div style={{ marginBottom: 16, border: "1px solid #E0E2EB", borderRadius: 8, padding: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, margin: "0 0 8px" }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#181E4C", flex: 1, minWidth: 0 }}>{tour.heading}</h4>
      </div>
      <div style={{ position: "relative", paddingLeft: 16 }}>
        {/* Dashed timeline */}
        <div style={{ position: "absolute", left: 3, top: 12, bottom: 12, width: 0, borderLeft: "1px dashed #4EAC7E" }} />
        {tour.intro && (
          <div style={{ position: "relative", marginBottom: 12 }}>
            <div style={{ position: "absolute", left: -16, top: 4, width: 8, height: 8, borderRadius: "50%", background: "#4EAC7E" }} />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#181E4C" }}>{tour.intro.label}</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#666C99", lineHeight: 1.35 }}>{tour.intro.desc}</p>
          </div>
        )}
        {tour.items.map((it, i) => (
          <div key={i} style={{ position: "relative", marginBottom: i < tour.items.length - 1 ? 10 : 0 }}>
            <div style={{
              position: "absolute", left: -16, top: 36,
              width: 8, height: 8, borderRadius: "50%",
              background: i === 0 && tour.intro ? "#fff" : "#4EAC7E",
              border: i === 0 && tour.intro ? "1px solid #4EAC7E" : "none",
              boxSizing: "border-box",
            }} />
            <div
              onClick={() => {
                if (it.onTap) { it.onTap(); return; }
                if (it.actIdx == null || itineraryId == null || dayIdx == null) return;
                navigate(`/itinerary/${itineraryId}/day/${dayIdx}/activity/${it.actIdx}`);
              }}
              style={{
                display: "flex", alignItems: "center", padding: "0 8px 0 8px",
                background: "#fff", borderRadius: 8,
                boxShadow: "0 4px 16px -4px rgba(16,24,40,0.06)",
                border: "1px solid #F0F1F5",
                cursor: (it.actIdx != null || it.onTap) ? "pointer" : "default",
              }}
            >
              <div style={{ width: 64, height: 64, borderRadius: 8, overflow: "hidden", background: "#F5F5F5", flexShrink: 0 }}>
                <img src={it.img} alt={it.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0, padding: "8px 12px" }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#181E4C", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.name}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: "#666C99", lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{it.desc}</p>
              </div>
              {(it.actIdx != null || it.onTap) && (
                <div style={{ flexShrink: 0, paddingRight: 4, color: "#FD014F", display: "flex", alignItems: "center" }}>
                  <ChevronRight size={18} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Bottom sheet with all reviews for a tour, opened from the tour rating line.
// Exported so the day-detail lab opens the same sheet rather than a copy of it.
export function TourReviewsSheet({ item, onClose }) {
  const [filter, setFilter] = useState("all");   // all | loved | liked | not
  const [sort, setSort] = useState("newest");     // newest | oldest
  // Day-level callers pass the aggregated rating in; tour-level callers pass a key.
  const r = item.rating || getTourRating(item.ratingKey);
  if (!r) return null;
  const headColor = r.color || RATING_META.loved.color;
  const bars = [
    { key: "loved", pct: Math.round((r.loved / r.count) * 100), n: r.loved },
    { key: "liked", pct: Math.round((r.liked / r.count) * 100), n: r.liked },
    { key: "not", pct: Math.round((r.notForMe / r.count) * 100), n: r.notForMe },
  ];
  const counts = r.reviews.reduce((m, rev) => ({ ...m, [rev.rating]: (m[rev.rating] || 0) + 1 }), {});
  const chips = [
    { key: "all", label: "All", n: r.reviews.length, color: C.head },
    { key: "loved", label: "Loved it", n: counts.loved || 0, color: RATING_META.loved.color },
    { key: "liked", label: "Liked it", n: counts.liked || 0, color: RATING_META.liked.color },
    { key: "not", label: "Not for me", n: counts.not || 0, color: RATING_META.not.color },
  ];
  const shown = r.reviews
    .filter((rev) => filter === "all" || rev.rating === filter)
    .sort((a, b) => (sort === "newest" ? a.daysAgo - b.daysAgo : b.daysAgo - a.daysAgo));
  return (
    // Viewport-fixed, like the other bottom drawers. It is opened both from the
    // day details overlay and from a day card on the main scroll, and an
    // absolutely-positioned sheet resolves against the long scrolling content
    // in the second case, which drops it ~2000px down the page.
    <div style={{ position: "fixed", inset: 0, zIndex: 260, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", animation: "fadeInBg 0.2s ease-out" }} />
      <div style={{ position: "relative", background: C.white, borderRadius: "16px 16px 0 0", maxWidth: 420, margin: "0 auto", width: "100%", boxSizing: "border-box", maxHeight: "88%", overflowY: "auto", animation: "sheetSlideUp 0.25s ease-out", paddingBottom: "calc(20px + env(safe-area-inset-bottom))" }}>
        {/* Header */}
        <div style={{ position: "sticky", top: 0, background: C.white, padding: "16px 20px 12px", borderBottom: `1px solid ${C.div}`, zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: 0.4, color: C.sub, textTransform: "uppercase" }}>Traveller ratings</p>
              <h3 style={{ margin: "3px 0 0", fontSize: 17, fontWeight: 700, color: C.head, lineHeight: 1.3 }}>{item.title}</h3>
              {item.subtitle && <p style={{ margin: "2px 0 0", fontSize: 12, color: C.sub, lineHeight: 1.35 }}>{item.subtitle}</p>}
            </div>
            <button onClick={onClose} aria-label="Close" style={{ flexShrink: 0, width: 30, height: 30, borderRadius: "50%", border: `1px solid ${C.div}`, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <XIcon size={16} color={C.sub} />
            </button>
          </div>
        </div>

        {/* Summary: headline % loved + breakdown bars */}
        <div style={{ padding: "16px 20px 8px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 14 }}>
            <ThumbsUp size={20} color={headColor} fill={headColor} strokeWidth={0} />
            <span style={{ fontSize: 26, fontWeight: 800, color: C.head, lineHeight: 1 }}>{r.enjoyedPct != null ? r.enjoyedPct : r.lovedPct}%</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.head }}>{r.enjoyedPct != null ? "enjoyed it" : "loved it"}</span>
            <span style={{ fontSize: 12.5, color: C.sub, marginLeft: "auto" }}>{r.count} ratings</span>
          </div>
          {/* This is the one screen that shows what the figure is made of, and
              the only place the rating count appears. */}
          {r.enjoyedPct != null && (
            <p style={{ margin: "-6px 0 12px", fontSize: 12.5, color: C.sub }}>
              {r.lovedPct}% loved it, {r.likedPct}% liked it
            </p>
          )}
          {bars.map((b) => (
            <div key={b.key} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ width: 78, flexShrink: 0, fontSize: 12, fontWeight: 600, color: RATING_META[b.key].color }}>{RATING_META[b.key].label}</span>
              <div style={{ flex: 1, height: 8, borderRadius: 5, background: "#F0F1F5", overflow: "hidden" }}>
                <div style={{ width: `${b.pct}%`, height: "100%", background: RATING_META[b.key].color, borderRadius: 5 }} />
              </div>
              <span style={{ width: 58, flexShrink: 0, textAlign: "right", fontSize: 12, color: C.sub, fontVariantNumeric: "tabular-nums" }}>{b.pct}% &middot; {b.n}</span>
            </div>
          ))}
        </div>

        {/* In short: two-line read on the feedback */}
        {r.summary && (
          <div style={{ margin: "4px 20px 0", padding: "10px 12px", background: "#F7F8FA", borderRadius: 10 }}>
            <p style={{ margin: 0, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, color: C.sub, textTransform: "uppercase" }}>In short</p>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: C.head, lineHeight: 1.5 }}>{r.summary}</p>
          </div>
        )}

        {/* Filter chips + sort */}
        <div style={{ padding: "12px 20px 0" }}>
          <div className="hide-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
            {chips.map((c) => {
              const on = filter === c.key;
              return (
                <button
                  key={c.key}
                  onClick={() => setFilter(c.key)}
                  style={{
                    flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
                    fontSize: 12.5, fontWeight: 600,
                    background: on ? c.color : C.white,
                    color: on ? "#fff" : C.head,
                    border: `1px solid ${on ? c.color : C.div}`,
                  }}
                >
                  {c.label}
                  <span style={{ fontSize: 11, fontWeight: 700, color: on ? "rgba(255,255,255,0.85)" : C.sub }}>{c.n}</span>
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 12 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: C.head }}>{shown.length} review{shown.length === 1 ? "" : "s"}</span>
            <button
              onClick={() => setSort((s) => (s === "newest" ? "oldest" : "newest"))}
              style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, background: C.white, border: `1px solid ${C.div}`, cursor: "pointer", fontFamily: "inherit", fontSize: 12.5, fontWeight: 600, color: C.head }}
            >
              <ArrowDownUp size={13} color={C.sub} />
              {sort === "newest" ? "Newest first" : "Oldest first"}
            </button>
          </div>
        </div>

        {/* Reviews list */}
        <div style={{ padding: "6px 20px 8px" }}>
          {shown.length === 0 ? (
            <p style={{ margin: "16px 0", fontSize: 13, color: C.sub, textAlign: "center" }}>No reviews in this filter yet.</p>
          ) : shown.map((rev, i) => {
            const meta = RATING_META[rev.rating];
            return (
              <div key={i} style={{ padding: "12px 0", borderBottom: i < shown.length - 1 ? `1px solid ${C.div}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: C.head }}>{rev.name}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: meta.color, background: `${meta.color}1A`, borderRadius: 20, padding: "2px 8px" }}>{meta.label}</span>
                  <span style={{ fontSize: 11, color: C.sub, marginLeft: "auto" }}>{rev.when}</span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: 1.5 }}>{rev.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══ Pricing Bottom Sheet ═══
function PricingSheet({ onClose, initialDates, onSubmit }) {
  const travelerOpts = [2, 4, 6, 8];
  const [fromDate, setFromDate] = useState(initialDates?.fromDate || "");
  const [nights, setNights] = useState(initialDates?.nights || "");
  const [travelers, setTravelers] = useState(initialDates?.travelers || 2);
  const nightOptions = [3, 4, 5, 6, 7, 8, 9, 10];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];
  const isValid = fromDate && nights;

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 390, height: 844, zIndex: 100, borderRadius: 44, overflow: "hidden", pointerEvents: "none" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", pointerEvents: "auto" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 20px 34px", pointerEvents: "auto" }} className="animate-slide-up">
        <div style={{ width: 40, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: C.head, marginBottom: 4 }}>Get real-time pricing</h3>
        <p style={{ fontSize: 12, color: C.sub, marginBottom: 20 }}>We'll fetch live hotel rates and availability for your dates</p>

        {/* Travel Dates, exact from date + nights */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Calendar size={14} color={C.p600} />
            <p style={{ fontSize: 13, fontWeight: 600, color: C.head, margin: 0 }}>When are you travelling?</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1.3 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: C.sub, marginBottom: 4, display: "block" }}>From date</label>
              <input
                type="date"
                min={minDate}
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 10, fontSize: 13,
                  border: `1.5px solid ${fromDate ? C.p600 : C.div}`, background: fromDate ? C.p100 : C.white,
                  color: fromDate ? C.p600 : C.sub, fontFamily: "inherit", outline: "none",
                  fontWeight: fromDate ? 600 : 400, boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ flex: 0.7 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: C.sub, marginBottom: 4, display: "block" }}>Nights</label>
              <div style={{ position: "relative" }}>
                <select
                  value={nights}
                  onChange={e => setNights(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 10, fontSize: 13,
                    border: `1.5px solid ${nights ? C.p600 : C.div}`, background: nights ? C.p100 : C.white,
                    color: nights ? C.p600 : C.sub, fontFamily: "inherit", outline: "none",
                    fontWeight: nights ? 600 : 400, appearance: "none", boxSizing: "border-box",
                  }}
                >
                  <option value="">Select</option>
                  {nightOptions.map(n => <option key={n} value={n}>{n}N</option>)}
                </select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: C.sub, pointerEvents: "none" }}>▼</span>
              </div>
            </div>
          </div>
        </div>

        {/* Travelers */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Users size={14} color={C.p600} />
            <p style={{ fontSize: 13, fontWeight: 600, color: C.head, margin: 0 }}>How many adults?</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {travelerOpts.map(t => {
              const on = travelers === t;
              return (
                <button key={t} onClick={() => setTravelers(t)} style={{
                  flex: 1, padding: "10px 0", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
                  fontSize: 14, fontWeight: on ? 700 : 500,
                  color: on ? C.p600 : C.sub, background: on ? C.p100 : C.white, border: `1.5px solid ${on ? C.p600 : C.div}`,
                }}>{t}</button>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => { if (isValid) onSubmit({ fromDate, nights: Number(nights), travelers }); }}
          disabled={!isValid}
          style={{
            width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: isValid ? "pointer" : "default",
            background: isValid ? C.p600 : C.div, color: isValid ? "#fff" : C.inact,
            fontSize: 14, fontWeight: 600, fontFamily: "inherit",
            boxShadow: isValid ? "0 4px 16px rgba(227,27,83,0.3)" : "none",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          }}>
          <Zap size={14} /> Fetch live prices
        </button>
      </div>
    </div>
  );
}

// ═══ Day-wise Drawer (Vietnam) ═══
const VIETNAM_NARRATIVES = {
  Hanoi:    [{ t: "Arrival in Hanoi",    s: "Settle in, walk the Old Quarter, end with street food." },
             { t: "Old soul of the city", s: "Temples, lakes, and a water puppet show." }],
  "Ha Long":[{ t: "Sail into the bay",   s: "Cruise emerald waters and kayak through limestone caves." },
             { t: "Caves & quiet coves", s: "Hidden lagoons, sunrise tai chi, slow sailing." }],
  HCMC:     [{ t: "Saigon's pulse",      s: "War Remnants, market hopping, rooftop sundowners." },
             { t: "Cu Chi & culture",    s: "Crawl the tunnels, then watch the city dance at night." },
             { t: "Slow & savor",        s: "Coffee crawl, tailor stops, last shopping run." }],
  Sapa:     [{ t: "Into the highlands",  s: "Trek through rice terraces with hill-tribe guides." },
             { t: "Fansipan summit",     s: "Cable car to Indochina's roof; clouds at your feet." },
             { t: "Village & valley",    s: "Homestay lunch, weaving demos, slow valley walks." }],
  "Hoi An": [{ t: "Lantern town",        s: "Tailors, ancient streets, and a riverside dinner." },
             { t: "Cooking & coast",     s: "Market-to-table class, then beach time at An Bang." },
             { t: "Slow Hoi An",         s: "Bicycle the rice fields, sunset by the lanterns." },
             { t: "Memories show",       s: "Riverside spectacle that lights up the night." }],
  "Da Nang":[{ t: "Beach city welcome",  s: "Golden Bridge, sunset cruise on Han River." },
             { t: "Marble & mountains",  s: "Marble Mountains caves, Ba Na Hills cable car." },
             { t: "Spa & sand",          s: "My Khe Beach morning, full-body spa afternoon." }],
  "Phu Quoc":[{ t: "Island arrival",     s: "Sunset on Long Beach, fresh seafood by the shore." },
             { t: "Snorkel & sail",      s: "Three-island hop with snorkel gear and lunch." },
             { t: "Slow island day",     s: "Spa, kayaking, fishing village walk." }],
  Mekong:   [{ t: "Mekong Delta day",    s: "Sampan rides, floating markets, coconut candy." }],
  "Ninh Binh":[{ t: "Tam Coc rowboats",  s: "Glide past karst peaks and rice paddies." },
             { t: "Bich Dong & Bai Dinh", s: "Pagodas, caves, and a quiet boat ride." }],
  "Phong Nha":[{ t: "Paradise Cave",     s: "Walk inside a cathedral of stalactites." },
             { t: "Dark Cave adventure", s: "Zipline, mud bath, swim through a cave river." },
             { t: "Jungle & river",      s: "Botanic garden, kayaking, slow village lunch." }],
  "Nha Trang":[{ t: "Beach welcome",     s: "Promenade walk, seafood dinner by the bay." },
             { t: "Snorkel & spa",       s: "Boat day to Hon Mun, mud bath afternoon." },
             { t: "Po Nagar & ponies",   s: "Cham temples, beach hour, sunset bar." }],
  "Ha Giang":[{ t: "Loop begins",        s: "Heaven's Gate, terraced valleys, twisting roads." },
             { t: "Markets & motors",    s: "Hill-tribe markets, valley vistas, cliffside cafés." },
             { t: "Slow descent",        s: "River canyons, homestay lunch, easy ride back." }],
};

function getDayPlan(day, dayIdx, daysWithActivities) {
  const sameCityCount = daysWithActivities.slice(0, dayIdx).filter(d => d.city === day.city).length;
  const cityDayIdx = sameCityCount;
  const narrArr = VIETNAM_NARRATIVES[day.city] || [];
  const narrative = narrArr[cityDayIdx] || { t: day.city, s: day.activities.map(a => a.name).join(" · ") };

  const isFirstDay = dayIdx === 0;
  const isLastDay = dayIdx === daysWithActivities.length - 1;
  const prevCity = dayIdx > 0 ? daysWithActivities[dayIdx - 1].city : null;
  const nextCity = dayIdx < daysWithActivities.length - 1 ? daysWithActivities[dayIdx + 1].city : null;
  const cityChanged = prevCity && prevCity !== day.city;
  const departingTomorrow = nextCity && nextCity !== day.city;

  let transfer = null;
  if (isFirstDay) transfer = { ico: "✈️", text: `Mumbai → ${day.city} · arriving 10:30 AM` };
  else if (cityChanged) transfer = { ico: "🚗", text: `${prevCity} → ${day.city} · ~4 hr scenic transfer` };
  else if (isLastDay) transfer = { ico: "✈️", text: `${day.city} → Mumbai · 6:30 PM departure` };
  else if (departingTomorrow) transfer = { ico: "🛏️", text: `Last night in ${day.city} before transfer to ${nextCity}` };

  const hotelName = `${day.city} Heritage Resort`;
  const roomType = "Deluxe King · Breakfast included";

  const meals = isFirstDay
    ? ["Welcome dinner"]
    : isLastDay
      ? ["Farewell breakfast"]
      : cityChanged
        ? ["Lunch en route", "Dinner at hotel"]
        : ["Breakfast"];

  const SLOTS = ["Morning", "Afternoon", "Evening"];
  const ICONS = { Morning: "🌅", Afternoon: "☀️", Evening: "🌙" };
  const DURATIONS = ["2 hrs", "3 hrs", "1.5 hrs", "2.5 hrs"];
  const groups = { Morning: [], Afternoon: [], Evening: [] };
  day.activities.forEach((a, i) => {
    const slot = SLOTS[i % SLOTS.length];
    groups[slot].push({ ...a, duration: DURATIONS[i % DURATIONS.length], idx: i });
  });

  return { narrative, transfer, hotelName, roomType, meals, groups, ICONS, cityDayIdx };
}

function DayWiseScreen({ days, dest, itineraryId, hotels, activeDay, setActiveDay, onPlay, onChangeDay, onPhotoOpen, dayHasOptions, onClose }) {
  const [closing, setClosing] = useState(false);
  const handleClose = () => { setClosing(true); setTimeout(onClose, 280); };
  const day = days[activeDay];
  const plan = day ? getDayPlan(day, activeDay, days) : null;
  const totalActs = day?.activities.length || 0;
  const DURATIONS = ["2 hrs", "3 hrs", "1.5 hrs", "2.5 hrs"];
  const totalDuration = day?.activities.reduce((sum, _, i) => sum + parseFloat(DURATIONS[i % 4]), 0) || 0;
  const dayHotelIdx = hotels?.findIndex(h => h.city === day?.city) ?? -1;
  const dayHotel = dayHotelIdx >= 0 ? hotels[dayHotelIdx] : null;
  const destReviewsForDest = reviews.filter(r => r.dest === dest);

  // Build portrait card list: transfer (if any) + activities
  const portraitCards = [];
  if (plan?.transfer) {
    portraitCards.push({
      type: "transfer",
      icon: plan.transfer.ico,
      title: plan.transfer.text,
      img: day.activities[0]?.img,
    });
  }
  day?.activities.forEach((a, i) => {
    portraitCards.push({
      type: "activity",
      title: a.name,
      img: a.img,
      duration: DURATIONS[i % 4],
      idx: i,
    });
  });

  // Activity description bank
  const ACT_DESC = {
    "Old Quarter":      "Maze of 36 narrow streets - each named after the trade once practiced there. Walk past silk shops, herbal apothecaries, and pho stalls older than your grandparents.",
    "Street food":      "Hanoi on a plate: bun cha smoke, egg coffee crema, banh cuon steamed fresh. A local guide takes you to spots tourists never find.",
    "Temple":           "Tran Quoc Pagoda on West Lake - Vietnam's oldest, set on a quiet island. Incense, lotus ponds, and a six-tiered tower glowing at dusk.",
    "Bay cruise":       "Overnight on a luxury junk among 1,600 limestone islets. Sunset kayaking, fresh seafood, and stargazing from the upper deck.",
    "Kayaking":         "Paddle into hidden lagoons reachable only at low tide. Pass floating fishing villages and emerald grottos.",
    "Caves":            "Sung Sot ('Surprise Cave') - three vast chambers filled with stalactites lit by carefully placed warm lights.",
    "Cu Chi":           "Crawl through a section of the 250 km tunnel network used during the war. Above ground: a glimpse of village life that never stopped.",
    "Markets":          "Ben Thanh by day, Ben Thanh Night by dusk. Sip sugarcane juice, haggle for silk, eat banh xeo at a plastic-stool counter.",
    "Rooftop bars":     "Watch District 1 light up from 50 floors above. Saigon classic cocktails with a side of city skyline.",
    "Golden Bridge":    "The 150 m bridge held aloft by giant stone hands. Cloud-walking is the unofficial sport here.",
    "Beach":            "An Bang or My Khe - soft white sand, gentle surf, palm-thatched cabanas, and the sweet kick of a co-co coconut.",
    "Spa":              "Vietnamese herbal compress massage. 90 minutes of warm oils, lemongrass steam, and quiet.",
    "Lanterns":         "After sundown, Hoi An's old town turns into a river of color. Float a candle on the Thu Bon for good luck.",
    "Tailoring":        "Pick your fabric in the morning, pick up your custom-fitted suit or ao dai by evening. A Hoi An rite of passage.",
    "Cooking":          "Market shop with a chef, then cook 4 dishes in a riverside class - pho, fresh spring rolls, banh xeo, mango sticky rice.",
    "Island beach":     "Sao Beach's sugar-fine sand stretches a kilometer. Hammocks, calm water, and grilled prawns delivered to your towel.",
    "Snorkeling":       "Reefs around An Thoi archipelago - clownfish, parrotfish, and the occasional reef shark in 5 m water.",
    "Boat rides":       "Bamboo sampans through the Tam Coc waterway, paddled by women who use their feet to row.",
    "Pagodas":          "Bai Dinh - Southeast Asia's largest pagoda complex. 500 stone arhat statues line the corridor.",
    "Paradise Cave":    "31 km of cathedral-scale formations. Wooden walkways take you a kilometer in.",
    "Dark Cave":        "Zipline in, mud-bath inside, then swim back out through a cave river. Gear and guide included.",
    "Jungle":           "Phong Nha National Park trek with a former cave explorer. Birds, butterflies, and a hidden waterfall lunch spot.",
    "Lantern Night":    "The town lit by 5,000 silk lanterns. Quietest at the corners; loudest at the night market.",
  };
  const fallback = "Curated experience hand-picked by our local team. Tap to see why we love it.";

  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      width: 390, height: 844, borderRadius: 44,
      zIndex: 100, background: "#fff",
      overflow: "hidden",
      animation: closing ? "fadeOutBg 0.28s ease-out forwards" : "fadeInBg 0.28s ease-out forwards",
      display: "flex", flexDirection: "column",
    }}>
      {/* Top bar */}
      <div style={{ flexShrink: 0, padding: "44px 16px 10px", display: "flex", alignItems: "center", gap: 10, borderBottom: `1px solid ${C.div}` }}>
        <button onClick={handleClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "#F5F5F5", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={16} color={C.head} />
        </button>
        <div>
          <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>Day-wise itinerary</p>
          <p style={{ fontSize: 14, fontWeight: 700, color: C.head, margin: 0 }}>Day {day?.dayNum} · {day?.city}</p>
        </div>
      </div>

      {/* Sticky day pills */}
      <div style={{ flexShrink: 0, borderBottom: `1px solid ${C.div}`, background: "#fff" }}>
        <div className="hs" style={{ gap: 6, padding: "10px 16px" }}>
          {days.map((d, i) => (
            <button key={i} onClick={() => setActiveDay(i)} style={{
              padding: "8px 14px", borderRadius: 10, minWidth: 80, cursor: "pointer", fontFamily: "inherit", flexShrink: 0,
              background: activeDay === i ? C.p600 : "#F5F5F5",
              border: activeDay === i ? "none" : `1px solid ${C.div}`,
              textAlign: "left",
            }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: activeDay === i ? "#fff" : C.head, margin: 0 }}>Day {d.dayNum}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 2 }}>
                <MapPin size={10} color={activeDay === i ? "rgba(255,255,255,0.7)" : C.sub} />
                <span style={{ fontSize: 11, color: activeDay === i ? "rgba(255,255,255,0.7)" : C.sub }}>{d.city}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto" }}>
        {/* Day header / narrative */}
        <div style={{ padding: "16px 16px 12px" }}>
          <p style={{ fontSize: 20, fontWeight: 700, color: C.head, margin: 0 }}>{plan?.narrative.t}</p>
          <p style={{ fontSize: 11, color: C.sub, margin: "2px 0 8px" }}>{totalActs} activities · ~{totalDuration} hrs</p>
          <p style={{ fontSize: 13, color: C.sub, margin: 0, lineHeight: "19px" }}>{plan?.narrative.s}</p>

          {/* Equally-weighted action chips: Photos · Videos · Change day */}
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button
              onClick={() => onPlay(activeDay, 0)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "8px 14px", background: C.white,
                border: `1px solid ${C.div}`, borderRadius: 999,
                fontSize: 12, fontWeight: 600, color: C.head, cursor: "pointer",
                fontFamily: "inherit", lineHeight: 1,
              }}
            >
              <Play size={12} color={C.sub} fill={C.sub} />
              Videos
            </button>
            {dest && customerPhotos[dest] && (
              <button
                onClick={() => onPhotoOpen(day?.dayNum, 0)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "8px 14px", background: C.white,
                  border: `1px solid ${C.div}`, borderRadius: 999,
                  fontSize: 12, fontWeight: 600, color: C.head, cursor: "pointer",
                  fontFamily: "inherit", lineHeight: 1,
                }}
              >
                <Camera size={12} color={C.sub} />
                Photos
              </button>
            )}
            {dayHasOptions && dayHasOptions(activeDay) && (
              <button
                onClick={() => onChangeDay(activeDay)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "8px 14px", background: C.white,
                  border: `1px solid ${C.div}`, borderRadius: 999,
                  fontSize: 12, fontWeight: 600, color: C.head, cursor: "pointer",
                  fontFamily: "inherit", lineHeight: 1,
                }}
              >
                <ArrowLeftRight size={12} color={C.sub} />
                Change day
              </button>
            )}
          </div>
        </div>

        {/* Portrait thumbnails: transfer + activities */}
        <div className="hs" style={{ gap: 10, padding: "0 16px 16px" }}>
          {portraitCards.map((c, i) => (
            <div
              key={i}
              onClick={() => c.type === "activity" && onPlay(activeDay, c.idx)}
              style={{
                width: 140, minWidth: 140, height: 200, borderRadius: 14, overflow: "hidden",
                position: "relative", flexShrink: 0,
                cursor: c.type === "activity" ? "pointer" : "default",
                background: c.type === "transfer" ? C.p100 : C.div,
              }}
            >
              {c.img && (
                <img
                  src={c.img}
                  alt={c.title}
                  className={c.type === "activity" ? "" : ""}
                  style={{
                    width: "100%", height: "100%", objectFit: "cover",
                    display: "block",
                    filter: c.type === "transfer" ? "blur(2px) brightness(0.55)" : "none",
                  }}
                />
              )}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 40%, rgba(0,0,0,0.85))" }} />
              {c.type === "activity" && (
                <span style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 11, fontWeight: 600, padding: "2px 6px", borderRadius: 999 }}>
                  {c.duration}
                </span>
              )}
              {c.type === "transfer" && (
                <div style={{ position: "absolute", top: 12, left: 12, fontSize: 22 }}>{c.icon}</div>
              )}
              <p style={{
                position: "absolute", bottom: 10, left: 10, right: 10,
                fontSize: 12, fontWeight: 600, color: "#fff", margin: 0, lineHeight: "15px",
              }}>
                {c.title}
              </p>
            </div>
          ))}
        </div>

        {/* Day in detail */}
        <div style={{ padding: "0 16px 8px" }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: C.head, margin: "4px 0 12px" }}>What you'll do</p>
          {day?.activities.map((a, i) => (
            <div key={i} style={{
              display: "flex", gap: 12, padding: "10px 0",
              borderBottom: i < day.activities.length - 1 ? `1px solid ${C.div}` : "none",
            }}>
              <div onClick={() => onPlay(activeDay, i)} style={{ width: 64, height: 64, borderRadius: 10, overflow: "hidden", flexShrink: 0, position: "relative", cursor: "pointer", background: C.div }}>
                <img src={a.img} alt={a.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 22, height: 22, borderRadius: "50%", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Play size={11} color="#fff" fill="#fff" />
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: C.head, margin: 0 }}>{a.name}</p>
                  <span style={{ fontSize: 11, color: C.sub }}>· {DURATIONS[i % 4]}</span>
                </div>
                <p style={{ fontSize: 12, color: C.sub, margin: 0, lineHeight: "17px" }}>
                  {ACT_DESC[a.name] || fallback}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Hotel card - internal design language */}
        {dayHotel && (() => {
          const NEIGHBORHOODS = {
            Hanoi: "Hoan Kiem · Old Quarter",
            "Ha Long": "Bay Front",
            HCMC: "District 1 · Saigon",
            "Da Nang": "My Khe Beach",
            "Hoi An": "Ancient Town",
            "Phu Quoc": "Long Beach",
            Sapa: "Town Centre",
            Mekong: "Can Tho",
            "Ninh Binh": "Tam Coc",
            "Phong Nha": "Son Trach",
            "Nha Trang": "Tran Phu Beach",
            "Ha Giang": "Old Town",
          };
          const neighborhood = NEIGHBORHOODS[dayHotel.city] || dayHotel.city;
          const altCount = 3;
          return (
            <div style={{ padding: "16px 16px 0" }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: C.head, margin: "0 0 10px" }}>Tonight's stay</p>
              <HotelStayCard
                image={dayHotel.img}
                imageAlt={dayHotel.name}
                imageHeight={180}
                dayLabel={dayHotel.dayRange}
                recommendedBadge
                stars={dayHotel.stars}
                ratingScore={dayHotel.rating}
                name={dayHotel.name}
                roomType={dayHotel.type}
                rooms={dayHotel.rooms}
                city={`${neighborhood}, ${dayHotel.city}`}
                showChevron={false}
                to={`/hotel-detail/${itineraryId}/${dayHotelIdx}/${encodeURIComponent(dayHotel.hotelId || "")}?current=${encodeURIComponent(dayHotel.hotelId || "")}`}
                footer={
                  <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 10, marginTop: 6, borderTop: `1px solid ${C.div}` }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: C.p600 }}>
                      View details
                      <ChevronRight size={13} color={C.p600} />
                    </span>
                    <span style={{ width: 1, height: 14, background: C.div }} />
                    <span
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.href = `/hotels/${itineraryId}/${dayHotelIdx}?current=${encodeURIComponent(dayHotel.hotelId || "")}`; }}
                      style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: C.p600, cursor: "pointer" }}
                    >
                      <RefreshCw size={12} color={C.p600} />
                      See {altCount} alternatives
                    </span>
                  </div>
                }
              />
            </div>
          );
        })()}

        {/* Traveller moments - marquee, same as destination page */}
        {dest && customerPhotos[dest] && (
          <div style={{ marginTop: 24 }}>
            <div style={{ padding: "0 16px", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 16 }}>📸</span>
                <span style={{ fontSize: 17, fontWeight: 700, color: C.head }}>Traveller moments</span>
              </div>
              <p style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>Couples who explored {dest} with us</p>
            </div>
            <div style={{ overflow: "hidden", width: "100%" }}>
              <div className="marquee-strip" style={{ display: "flex", gap: 10, width: "max-content" }}>
                {(() => {
                  const photos = getCustomerPhotos(dest);
                  const names = couplePhotoNames[dest] || [];
                  return [...photos, ...photos].map((photo, i) => {
                    const realIdx = i % photos.length;
                    const coupleName = names[realIdx] || "";
                    return (
                      <div key={i} onClick={() => onPhotoOpen(day?.dayNum, realIdx)} style={{ width: 180, minWidth: 180, height: 240, borderRadius: 14, overflow: "hidden", flexShrink: 0, position: "relative", cursor: "pointer" }}>
                        <img src={photo.img} alt={photo.tag} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 45%, rgba(0,0,0,0.75))" }} />
                        <div style={{ position: "absolute", bottom: 10, left: 10, right: 10 }}>
                          {coupleName && <p style={{ fontSize: 11, fontWeight: 600, color: "#fff", margin: "0 0 2px", opacity: 0.9 }}>{coupleName}</p>}
                          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                            <MapPin size={10} color={C.p300} />
                            <span style={{ fontSize: 11, fontWeight: 600, color: "#fff" }}>{photo.tag}</span>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        )}

        {/* Reviews - same Google-card design as destination page */}
        {destReviewsForDest.length > 0 && (
          <div style={{ margin: "26px 16px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, borderRadius: 12, padding: "8px 12px", boxShadow: "0 1px 8px rgba(0,0,0,0.05)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                <span style={{ fontSize: 18, fontWeight: 700, color: C.head }}>4.6</span>
                <span style={{ fontSize: 12, color: C.sub }}>/5</span>
              </div>
              <p style={{ fontSize: 12, color: C.sub }}>1,000+ Google reviews</p>
            </div>
            {destReviewsForDest.slice(0, 3).map((r, i) => (
              <div key={i} style={{ background: C.white, borderRadius: 12, padding: 14, boxShadow: "0 1px 6px rgba(0,0,0,0.04)", borderLeft: `3px solid ${C.p300}`, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.p100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: C.p600 }}>{r.name[0]}</div>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: C.head, margin: 0 }}>{r.name}</p>
                      <p style={{ fontSize: 11, color: C.sub, margin: 0 }}>{r.dest}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 1 }}>{[1,2,3,4,5].map(s => <Star key={s} size={10} fill="#FBBC05" color="#FBBC05" strokeWidth={0} />)}</div>
                </div>
                <p style={{ fontSize: 11, lineHeight: "16px", color: C.sub, margin: 0 }}>"{r.text}"</p>
              </div>
            ))}
          </div>
        )}

        <div style={{ height: 28 }} />
      </div>
    </div>
  );
}
