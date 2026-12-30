import { createContext, useContext, useState, useEffect, useCallback, useMemo, createElement } from "react";
import { allItineraries } from "../data";
import { useWishlist } from "./wishlist";
import { mvDemoDeals } from "./maldivesPlan";

// ─── Versioned deals store ───
// Mirrors the back-office model: a deal holds versions. A version is an
// editable Draft until the customer requests live pricing, which locks it into
// a Quote (priced + PDF). Editing a locked Quote forks a new Draft. Quotes go
// stale after QUOTE_VALID_DAYS and surface as Expired.

const KEY = "30s_deals_v1";
const SEED_KEY = "30s_deals_seeded_v12";
export const QUOTE_VALID_DAYS = 7;

const DAY = 86400000;
const num = (p) => Number(String(p ?? 0).replace(/,/g, "")) || 0;

// Demo deals modelling the real concepts for the Plan page:
//  - A deal (vacation) is `active` or `lost`; lost deals just sink lower.
//  - A version owns ONE immutable itinerary + destination. `status:"draft"` is
//    an OPEN/editable version; `status:"quote"` is a FINALISED PDF (locked).
//  - Versions of one deal may span DIFFERENT destinations.
//  - Maldives versions carry MULTIPLE property quotes (one per resort) via
//    `quotes`, each independently open or finalised.
// Version-level `destination`/`itineraryId`/`title` let a single deal hold
// versions for different trips; the card falls back to deal-level for older
// (real) deals that predate this shape.
function demoDeals() {
  const now = Date.now();
  const byId = (id) => allItineraries.find(i => i.id === id);
  const routeTitle = (id) => { const it = byId(id); return (it?.route || []).map(r => r.city).join(" · ") || it?.name || "Trip"; };
  const td = (startInDays, nights, travelers = 2) => ({
    fromDate: new Date(now + startInDays * DAY).toISOString(), nights, travelers,
  });
  // A single version anchored to a real itinerary id.
  const ver = (id, itinId, { num: n, status, ageDays, priceAdj = 0, pdfAgo, quotes }) => {
    const it = byId(itinId);
    const pp = num(it?.price) + priceAdj;
    return {
      id, num: n, status, parentId: null, createdBy: "customer",
      destination: it?.dest, itineraryId: itinId, title: routeTitle(itinId),
      customizations: { travelDates: td(45, it?.nights || 7), selectedDayOptions: {}, selectedHotels: {} },
      indicativePrice: pp, livePrice: status === "quote" ? pp : null,
      pricedAt: status === "quote" ? now - (pdfAgo ?? 1) * DAY : null,
      createdAt: now - ageDays * DAY,
      ...(quotes ? { quotes } : {}),
    };
  };

  // A small, legible demo set for My Plans:
  //  - exactly one open Draft (never created)
  //  - two multi-version trips (earlier versions + Compare)
  //  - three single-version trips (View)
  //  - one lost trip (older-plans accordion)

  // 1. Bali — an open draft, never created yet: the single Draft card.
  const dealDraft = {
    id: "demo_draft_bali", status: "active", itineraryId: 3, dest: "Bali", title: routeTitle(3), img: byId(3)?.img,
    customItinerary: null, createdAt: now - 0.5 * DAY,
    versions: [ver("demo_draft_bali_v1", 3, { num: 1, status: "draft", ageDays: 0.5 })],
  };

  // 2. Bali — three finalised versions → earlier versions + Compare.
  const dealBali = {
    id: "demo_bali", status: "active", itineraryId: 1, dest: "Bali", title: routeTitle(1), img: byId(1)?.img,
    customItinerary: null, createdAt: now - 6 * DAY,
    versions: [
      ver("demo_bali_v1", 1, { num: 1, status: "quote", ageDays: 6, pdfAgo: 5 }),
      ver("demo_bali_v2", 100, { num: 2, status: "quote", ageDays: 4, priceAdj: 4000, pdfAgo: 3 }),
      ver("demo_bali_v3", 3, { num: 3, status: "quote", ageDays: 2, priceAdj: 8000, pdfAgo: 1 }),
    ],
  };

  // 3. Vietnam — two finalised versions → earlier version + Compare.
  const dealVietnam = {
    id: "demo_vietnam", status: "active", itineraryId: 10, dest: "Vietnam", title: routeTitle(10), img: byId(10)?.img,
    customItinerary: null, createdAt: now - 5 * DAY,
    // The consultant has sent the final plan: it waits on the customer to
    // confirm and pay, so My Plans leads this card with Review & Pay.
    awaitingPayment: true,
    versions: [
      ver("demo_vietnam_v1", 10, { num: 1, status: "quote", ageDays: 5, pdfAgo: 4 }),
      ver("demo_vietnam_v2", 11, { num: 2, status: "quote", ageDays: 1, priceAdj: 6000, pdfAgo: 0 }),
    ],
  };

  // 4. Thailand — one finalised version → View.
  const dealThailand = {
    id: "demo_thailand", status: "active", itineraryId: 13, dest: "Thailand", title: routeTitle(13), img: byId(13)?.img,
    customItinerary: null, createdAt: now - 3 * DAY,
    versions: [ver("demo_thailand_v1", 13, { num: 1, status: "quote", ageDays: 3, pdfAgo: 2 })],
  };

  // 5. Mauritius — one finalised version → View.
  const dealMau = {
    id: "demo_mauritius", status: "active", itineraryId: 500, dest: "Mauritius", title: routeTitle(500), img: byId(500)?.img,
    customItinerary: null, createdAt: now - 2 * DAY,
    versions: [ver("demo_mau_v1", 500, { num: 1, status: "quote", ageDays: 2, pdfAgo: 1 })],
  };

  // 6. Maldives — one property, one finalised version → View.
  const dealMal = {
    id: "demo_maldives", status: "active", dest: "Maldives", title: "Maldives escape", img: byId(16)?.img,
    customItinerary: null, createdAt: now - 4 * DAY,
    properties: [
      { property: "Anantara Veli", itineraryId: 16, versions: [ver("demo_mal_v1", 16, { num: 1, status: "quote", ageDays: 4, pdfAgo: 3 })] },
    ],
  };

  // 7. A past enquiry across two countries. Both deals came out of one
  //    conversation, so they share an enquiry id and group as one past plan.
  //    Vietnam's travel dates have gone by; Thailand's have not, which is the
  //    difference that decides what "Plan this again" has to ask for.
  const dealLost = {
    id: "demo_lost", status: "lost", enquiryId: "enq_104829371045", planId: "104829371045",
    itineraryId: 12, dest: "Vietnam", title: routeTitle(12), img: byId(12)?.img,
    customItinerary: null, createdAt: now - 190 * DAY,
    versions: [{ ...ver("demo_lost_v1", 12, { num: 1, status: "quote", ageDays: 190, pdfAgo: 186 }),
      planId: "104829371061",
      customizations: { travelDates: td(-120, byId(12)?.nights || 7), selectedDayOptions: {}, selectedHotels: {} } }],
  };
  const dealLost2 = {
    id: "demo_lost_2", status: "lost", enquiryId: "enq_104829371045", planId: "104829371045",
    itineraryId: 13, dest: "Thailand", title: routeTitle(13), img: byId(13)?.img,
    customItinerary: null, createdAt: now - 188 * DAY,
    versions: [
      { ...ver("demo_lost2_v1", 13, { num: 1, status: "quote", ageDays: 188, pdfAgo: 185 }),
        planId: "104829371078",
        customizations: { travelDates: td(96, byId(13)?.nights || 7), selectedDayOptions: {}, selectedHotels: {} } },
      { ...ver("demo_lost2_v2", 13, { num: 2, status: "quote", ageDays: 183, priceAdj: 5000, pdfAgo: 180 }),
        planId: "104829371092",
        customizations: { travelDates: td(96, byId(13)?.nights || 7), selectedDayOptions: {}, selectedHotels: {} } },
    ],
  };
  // 8. An older enquiry, one country, dates long gone.
  const dealLost3 = {
    id: "demo_lost_3", status: "lost", enquiryId: "enq_998210473326", planId: "998210473326",
    itineraryId: 100, dest: "Bali", title: routeTitle(100), img: byId(100)?.img,
    customItinerary: null, createdAt: now - 415 * DAY,
    versions: [{ ...ver("demo_lost3_v1", 100, { num: 1, status: "quote", ageDays: 415, pdfAgo: 410 }),
      planId: "998210473341",
      customizations: { travelDates: td(-350, byId(100)?.nights || 7), selectedDayOptions: {}, selectedHotels: {} } }],
  };

  return [dealDraft, dealBali, dealVietnam, dealThailand, dealMau, dealMal, dealLost, dealLost2, dealLost3];
}

function load() {
  let deals;
  try { deals = JSON.parse(localStorage.getItem(KEY)) || []; } catch { deals = []; }
  // One-time demo seed (flag-guarded). This bump RESETS the list to a clean set
  // of ~4 representative vacations (the accumulated prototype test deals are
  // cleared) so the Plan screen stays legible.
  try {
    if (!localStorage.getItem(SEED_KEY)) {
      deals = demoDeals();
      localStorage.setItem(SEED_KEY, "1");
      localStorage.setItem(KEY, JSON.stringify(deals));
    }
  } catch { /* ignore */ }
  // Maldives plans used to be one card per resort quote. They are one
  // itinerary now: the old demo plan makes way for the new ones, once.
  try {
    if (!localStorage.getItem(MV_KEY)) {
      const mv = mvDemoDeals();
      const ids = new Set(mv.map((d) => d.id));
      deals = [...deals.filter((d) => !(d.properties?.length && d.dest === "Maldives") && !ids.has(d.id)), ...mv];
      localStorage.setItem(MV_KEY, "1");
      localStorage.setItem(KEY, JSON.stringify(deals));
    }
  } catch { /* ignore */ }
  // Plans the travel team made for New Zealand, Japan and Singapore, added once
  // beside whatever is already here.
  try {
    if (!localStorage.getItem(TEAM_KEY)) {
      const have = new Set(deals.map((d) => d.id));
      deals = [...teamDemoDeals().filter((d) => !have.has(d.id)), ...deals];
      localStorage.setItem(TEAM_KEY, "1");
      localStorage.setItem(KEY, JSON.stringify(deals));
    }
  } catch { /* ignore */ }
  return deals;
}
const MV_KEY = "30s_mv_plans_v2";
const TEAM_KEY = "30s_team_plans_v1";
function teamDemoDeals() {
  const now = Date.now(), DAY = 24 * 60 * 60 * 1000;
  return [["japan", 600, 60, 1], ["singapore", 700, 40, 2], ["new_zealand", 22, 75, 3]].map(([key, itinId, inDays, ago]) => {
    const it = allItineraries.find((x) => x.id === itinId);
    const pp = Number(String(it.price).replace(/[^0-9]/g, ""));
    const title = it.route.map((r) => r.city).join(" · ");
    return {
      id: `demo_${key}`, status: "active", itineraryId: itinId, dest: it.dest, title, img: it.img,
      customItinerary: null, createdAt: now - ago * DAY,
      versions: [{
        id: `demo_${key}_v1`, num: 1, status: "quote", parentId: null, createdBy: "consultant",
        destination: it.dest, itineraryId: itinId, title,
        customizations: { travelDates: { fromDate: new Date(now + inDays * DAY).toISOString(), nights: it.nights, travelers: 2 }, selectedDayOptions: {}, selectedHotels: {} },
        indicativePrice: pp, livePrice: pp, pricedAt: now - ago * DAY, createdAt: now - ago * DAY,
      }],
    };
  });
}
function persist(deals) {
  try { localStorage.setItem(KEY, JSON.stringify(deals)); } catch { /* ignore */ }
}

// Hearted plan versions live on the one wishlist now (kind "trip", keyed by
// version id, filed under the trip's destination). The old set of version ids
// is read once and carried across so nobody loses a heart.
const OLD_WISH_KEY = "30s_wished_versions_v1";
function takeOldWished() {
  let w = null;
  try { w = JSON.parse(localStorage.getItem(OLD_WISH_KEY)); localStorage.removeItem(OLD_WISH_KEY); } catch { w = null; }
  return w && typeof w === "object" ? Object.keys(w).filter((id) => w[id]) : [];
}

// A version and the deal it sits in, whichever shape the deal has.
function findVersion(deals, versionId) {
  for (const d of deals) {
    for (const v of d.versions || []) if (v.id === versionId) return { deal: d, v };
    for (const p of d.properties || []) for (const v of p.versions || []) if (v.id === versionId) return { deal: d, v, property: p };
  }
  return null;
}

let seq = 0;
const newId = (prefix) => `${prefix}_${Date.now().toString(36)}_${(seq++).toString(36)}`;

// A Quote older than the validity window is treated as Expired.
export function isExpired(version) {
  return version?.status === "quote" && !!version.pricedAt &&
    Date.now() - version.pricedAt > QUOTE_VALID_DAYS * 86400000;
}
// Customer-facing status, folding expiry into the raw status.
export function effectiveStatus(version) {
  if (!version) return null;
  return isExpired(version) ? "expired" : version.status;
}
export const STATUS_LABEL = {
  draft: "Draft",
  quote: "Quote",
  expired: "Expired",
};

const DealsContext = createContext(null);

export function DealsProvider({ children }) {
  const [deals, setDeals] = useState(load);
  useEffect(() => { persist(deals); }, [deals]);

  // Hearted versions, on the one wishlist. `wished` keeps the old shape
  // (version id -> true) for the screens that read it.
  const wishlist = useWishlist();
  const tripMeta = useCallback((versionId) => {
    const hit = findVersion(deals, versionId);
    if (!hit) return null;
    const { deal, v, property } = hit;
    const dest = v.destination ?? deal.dest ?? "Trips";
    const it = allItineraries.find(i => i.id === (v.itineraryId ?? deal.itineraryId));
    return {
      dest,
      meta: {
        name: `${dest} trip`,
        img: deal.img || it?.img || null,
        sub: property || (it?.route || []).map(r => `${r.n}N ${r.city}`).join(" · ") || deal.title || null,
        city: null,
      },
    };
  }, [deals]);
  const wished = useMemo(() => {
    const w = {};
    wishlist.ofKind("trip").forEach((it) => { w[it.id] = true; });
    return w;
  }, [wishlist]);
  const isWished = useCallback((id) => !!wished[id], [wished]);
  const toggleWish = useCallback((id) => {
    const t = tripMeta(id);
    if (!t) return;
    wishlist.toggle("trip", t.dest, id, t.meta);
  }, [tripMeta, wishlist]);
  // One-time carry-over of the hearts from before the lists merged.
  useEffect(() => {
    takeOldWished().forEach((id) => {
      const t = tripMeta(id);
      if (t && !wishlist.isSaved("trip", t.dest, id)) wishlist.save("trip", t.dest, id, t.meta, { silent: true });
    });
    // Runs once, on mount, against whatever deals loaded with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Create a brand-new deal with an editable Draft (Version 1).
  const createDeal = useCallback((init) => {
    const versionId = newId("ver");
    const dealId = newId("deal");
    const version = {
      id: versionId,
      num: 1,
      status: "draft",
      parentId: null,
      createdBy: init.createdBy || "customer",
      customizations: init.customizations || {},
      indicativePrice: init.indicativePrice ?? null,
      livePrice: null,
      pricedAt: null,
      createdAt: Date.now(),
    };
    const deal = {
      id: dealId,
      itineraryId: init.itineraryId,
      dest: init.dest,
      title: init.title,
      img: init.img,
      // For trips built from scratch, the full synthesized itinerary lives here
      // so the itinerary screen (and hotel/flight subpages) can resolve a trip
      // that isn't in the static seed data.
      customItinerary: init.customItinerary || null,
      versions: [version],
      createdAt: Date.now(),
    };
    setDeals(prev => [deal, ...prev]);
    return { dealId, versionId };
  }, []);

  // ─── A new trip that starts as two options ───
  //
  // The wizard now ends on two trips, not one, and the couple picks. Both are
  // kept as unsaved drafts of one deal, and the deal is marked as waiting on
  // the choice. Either can be opened, changed and swapped for the other until
  // one of them is saved. Nothing is version 1 until then: the one they save
  // becomes V1, and the other is let go.
  const createOptionsDeal = useCallback((init) => {
    const dealId = newId("deal");
    const now = Date.now();
    const versions = init.options.map((o, i) => ({
      id: newId("ver"),
      num: i + 1,
      status: "draft",
      parentId: null,
      createdBy: "customer",
      optionKey: o.key,
      optionLabel: o.label,
      optionNote: o.note,
      title: o.title,
      itineraryId: o.itinerary.id,
      customizations: o.customizations,
      indicativePrice: o.price,
      livePrice: null,
      pricedAt: null,
      createdAt: now,
    }));
    const first = init.options[0];
    const deal = {
      id: dealId,
      itineraryId: first.itinerary.id,
      dest: init.dest,
      title: first.title,
      img: first.itinerary.img,
      customItinerary: first.itinerary,
      pendingChoice: true,
      versions,
      createdAt: now,
    };
    setDeals(prev => [deal, ...prev]);
    return { dealId, versionIds: versions.map(v => v.id) };
  }, []);

  // The choice, made by saving one of the two. The saved option becomes V1
  // (the caller prices it) and the deal takes its trip as its own. The other
  // is dropped: switching is something done before saving, and a plan that
  // kept a second trip beside its versions was two plans in one card.
  const chooseOption = useCallback((dealId, versionId) => {
    setDeals(prev => prev.map(d => {
      if (d.id !== dealId || !d.pendingChoice) return d;
      const chosen = d.versions.find(v => v.id === versionId);
      if (!chosen) return d;
      const built = chosen.customizations?.builtItinerary;
      return {
        ...d,
        pendingChoice: false,
        itineraryId: chosen.itineraryId ?? d.itineraryId,
        title: chosen.title ?? d.title,
        img: built?.img || d.img,
        customItinerary: built || d.customItinerary,
        versions: [{ ...chosen, num: 1, alt: false }],
      };
    }));
  }, []);

  // Patch a copy's customizations / indicative price in place. Works on any
  // copy (draft or quote) - changes are allowed from anywhere; we reconcile a
  // quote's price/PDF on the next "Update quote".
  const updateDraft = useCallback((dealId, versionId, patch) => {
    setDeals(prev => prev.map(d => d.id !== dealId ? d : {
      ...d,
      versions: d.versions.map(v => {
        if (v.id !== versionId) return v;
        return {
          ...v,
          customizations: patch.customizations ?? v.customizations,
          indicativePrice: patch.indicativePrice ?? v.indicativePrice,
        };
      }),
    }));
  }, []);

  // Merge a few customization keys into a copy, leaving the rest as they are.
  // Two edits landing together (a new route, then its flights) cannot undo
  // each other this way.
  const patchCustomizations = useCallback((dealId, versionId, patch) => {
    setDeals(prev => prev.map(d => d.id !== dealId ? d : {
      ...d,
      versions: d.versions.map(v => v.id !== versionId ? v : {
        ...v,
        customizations: { ...(v.customizations || {}), ...patch },
      }),
    }));
  }, []);

  // Price the copy into a Quote and snapshot the committed customizations, so
  // later edits surface as "changes since your last version".
  const requestPricing = useCallback((dealId, versionId, livePrice) => {
    setDeals(prev => prev.map(d => d.id !== dealId ? d : {
      ...d,
      versions: d.versions.map(v => v.id !== versionId ? v : {
        ...v,
        status: "quote",
        livePrice,
        pricedAt: Date.now(),
        committed: JSON.parse(JSON.stringify(v.customizations || {})),
      }),
    }));
  }, []);

  // Fork a new editable Draft from an existing version. Returns the new id.
  const forkVersion = useCallback((dealId, versionId) => {
    const newVerId = newId("ver");
    setDeals(prev => prev.map(d => {
      if (d.id !== dealId) return d;
      const parent = d.versions.find(v => v.id === versionId);
      if (!parent) return d;
      const maxNum = Math.max(...d.versions.map(v => v.num));
      const draft = {
        id: newVerId,
        num: maxNum + 1,
        status: "draft",
        parentId: versionId,
        createdBy: "customer",
        customizations: JSON.parse(JSON.stringify(parent.customizations || {})),
        indicativePrice: parent.livePrice ?? parent.indicativePrice ?? null,
        livePrice: null,
        pricedAt: null,
        createdAt: Date.now(),
        // A version made from one of the two starting options is that
        // option's trip, so it keeps the option's route line and its id.
        ...(parent.optionKey || parent.fromOption ? { title: parent.title, itineraryId: parent.itineraryId, fromOption: true } : {}),
      };
      return { ...d, versions: [...d.versions, draft] };
    }));
    return { dealId, versionId: newVerId };
  }, []);

  const deleteDeal = useCallback((dealId) => {
    setDeals(prev => prev.filter(d => d.id !== dealId));
  }, []);

  // Drop a single version; remove the whole deal if it was the last one.
  const discardVersion = useCallback((dealId, versionId) => {
    setDeals(prev => prev.flatMap(d => {
      if (d.id !== dealId) return [d];
      const remaining = d.versions.filter(v => v.id !== versionId);
      return remaining.length ? [{ ...d, versions: remaining }] : [];
    }));
  }, []);

  const getDeal = useCallback((dealId) => deals.find(d => d.id === dealId) || null, [deals]);
  const getVersion = useCallback((dealId, versionId) => {
    const d = deals.find(x => x.id === dealId);
    if (!d) return null;
    const inVersions = (d.versions || []).find(v => v.id === versionId);
    if (inVersions) return inVersions;
    // Maldives deals keep versions per property.
    for (const p of (d.properties || [])) {
      const pv = (p.versions || []).find(v => v.id === versionId);
      if (pv) return pv;
    }
    return null;
  }, [deals]);

  // Resolve a from-scratch itinerary by its (high, synthetic) id, so pages that
  // look up `allItineraries.find(...)` can fall back to a built trip.
  //
  // Every built trip carries the same synthetic id, so the id alone does not
  // say which trip is meant. The version asked for wins, wherever it lives;
  // then the deal named in the URL; only then the first deal that has a trip
  // with that id, which is what every route change used to land on.
  const findCustomItinerary = useCallback((itineraryId, versionId, dealId) => {
    const pool = dealId ? [...deals.filter(d => d.id === dealId), ...deals.filter(d => d.id !== dealId)] : deals;
    const builtOf = (v) => v.customizations?.builtItinerary;
    // 1. The version itself.
    if (versionId) {
      for (const d of pool) {
        for (const v of (d.versions || [])) {
          const bi = builtOf(v);
          if (bi && bi.id === itineraryId && v.id === versionId) return bi;
        }
      }
    }
    // 2. A deal's base trip with that id, the named deal first.
    for (const d of pool) {
      if (d.customItinerary && d.customItinerary.id === itineraryId) return d.customItinerary;
      for (const v of (d.versions || [])) {
        const bi = builtOf(v);
        if (bi && bi.id === itineraryId) return bi;
      }
    }
    // 3. Legacy fallback: deal keyed by itineraryId (built-from-scratch deals).
    for (const d of pool) {
      if (d.itineraryId !== itineraryId) continue;
      if (versionId) {
        const v = d.versions.find(x => x.id === versionId);
        if (builtOf(v)) return builtOf(v);
      }
      return d.customItinerary || builtOf(d.versions[0] || {}) || null;
    }
    return null;
  }, [deals]);

  // Replace a deal's base built itinerary (used when the route is reworked).
  const setCustomItinerary = useCallback((dealId, customItinerary) => {
    setDeals(prev => prev.map(d => d.id !== dealId ? d : { ...d, customItinerary }));
  }, []);

  // Merge fields into a deal. `patch` is an object, or a function of the deal
  // that returns one. Plan together keeps who is on the trip (`people`) and
  // what they did (`activity`) on the deal this way.
  const patchDeal = useCallback((dealId, patch) => {
    setDeals(prev => prev.map(d => d.id !== dealId ? d : { ...d, ...(typeof patch === "function" ? patch(d) : patch) }));
  }, []);

  // Put whole deals in, replacing any with the same id. The partly booked
  // demo trips go into My Plans this way, from their own lab page.
  const upsertDeals = useCallback((list) => {
    setDeals(prev => {
      const ids = new Set(list.map(d => d.id));
      return [...list, ...prev.filter(d => !ids.has(d.id))];
    });
  }, []);

  const value = {
    deals, createDeal, createOptionsDeal, chooseOption, updateDraft, patchCustomizations, requestPricing, forkVersion,
    deleteDeal, discardVersion, getDeal, getVersion, patchDeal, upsertDeals,
    findCustomItinerary, setCustomItinerary,
    wished, toggleWish, isWished,
  };
  return createElement(DealsContext.Provider, { value }, children);
}

export function useDeals() {
  const ctx = useContext(DealsContext);
  if (!ctx) throw new Error("useDeals must be used within DealsProvider");
  return ctx;
}

// What a version is called. One of the two starting options that was not
// chosen is not a numbered version, it is "the other option".
export const versionLabel = (v) => (v?.alt ? "Other option" : `V${v?.num ?? 1}`);

// ─── Pricing helper ───
// Per-person total = base itinerary price + day-plan deltas + hotel deltas.
export function computePrice(basePriceStr, selectedDayOptions, selectedHotels) {
  const base = Number(String(basePriceStr ?? 0).replace(/,/g, "")) || 0;
  const dayDeltas = Object.values(selectedDayOptions || {})
    .reduce((sum, opt) => sum + (opt?.priceDelta || 0), 0);
  const hotelDeltas = Object.values(selectedHotels || {})
    .reduce((sum, h) => sum + (h?.priceDelta || 0), 0);
  return base + dayDeltas + hotelDeltas;
}
