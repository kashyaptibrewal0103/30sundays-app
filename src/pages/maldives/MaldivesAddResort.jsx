import { Fragment, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronRight, Ship, Plane, Utensils, MapPin, Images, SlidersHorizontal, Sparkles, BedDouble, X as XIcon } from "lucide-react";
import { C } from "../../data";
import { useDeals } from "../../data/deals";
import { MV_RESORTS, mvPhotos, latestVersion, describeChanges, cheapestSplit, dateRange, fmtINR, MEALS, MEAL_COVERS, mvCtx, mvGroup, mvAllows, mvWho, mvWanted, stayLabel, roomsCount } from "../../data/maldivesPlan";
import { roomsLabel } from "../../data/rooms";
import CardReel from "../../components/CardReel";
import { Stars, ScoreChip, FilterChip } from "../HotelListing";
import { GoogleChip, PhotoGallery } from "../../components/maldives/mvKit";

// ─── Add resort (from Customise, or View all under Similar resorts) ───
//
// The change-hotel screen, for the Maldives: every resort not already on the
// plan, as the same card (photos with the dots under them, tap for the
// gallery; name, stars and scores; where it is; the meal plan and what it
// covers; seaplane or speedboat and the amenities as chips, the same as the
// options on the trip; the price), with the same floating bar of
// quick filters at the bottom and one sheet for the rest and the sort. Tap a
// resort for its page, choose a room split there, and add it.

const SORTS = [
  { key: "recommended", label: "Recommended" },
  { key: "price_asc", label: "Price: low to high" },
  { key: "price_desc", label: "Price: high to low" },
  { key: "rating", label: "Rating: high to low" },
];
const QUICK = [
  { key: "5", label: "5 star", test: (r) => r.stars >= 5 },
  { key: "9", label: "9+ rated", test: (r) => r.booking >= 9 },
  { key: "ai", label: "All inclusive", test: (r) => r.meal === "ai" },
  { key: "sea", label: "Seaplane", test: (r) => r.transfer.type === "seaplane" },
  { key: "boat", label: "Speedboat", test: (r) => r.transfer.type === "speedboat" },
];
const MEAL_FILTERS = ["ai", "fb", "hb"];

// The same chip the resort options on the trip use: how you get there, then
// the island's amenities.
function Chip({ icon: Icon, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0, fontSize: 11.5, fontWeight: 500, color: C.head, whiteSpace: "nowrap", padding: "4px 9px", borderRadius: 999, background: C.bg }}>
      <Icon size={12.5} color={C.sub} />{children}
    </span>
  );
}

function Fact({ icon: Icon, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0, fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>
      <Icon size={12.5} color={C.inact} />{children}
    </span>
  );
}

export default function MaldivesAddResort() {
  const { dealId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { deals } = useDeals();
  const deal = deals.find((d) => d.id === dealId);
  const [quick, setQuick] = useState(new Set());
  const [filters, setFilters] = useState({ stars: new Set(), minRating: 0, meals: new Set(), sort: "recommended" });
  const [sheet, setSheet] = useState(null); // "Filters" | "Sort"
  const [gallery, setGallery] = useState(null);

  const version = deal ? (deal.versions.find((v) => v.id === params.get("v")) || latestVersion(deal)) : null;
  const draftHere = deal?.draft?.baseId === version?.id ? deal.draft.mv : null;
  const mv = draftHere && describeChanges(version.mv, draftHere).length ? draftHere : version?.mv;

  const rows = useMemo(() => {
    if (!mv) return [];
    const ctx = mvCtx(mv);
    const onPlan = new Set(mv.options.map((o) => o.resortId));
    return MV_RESORTS.filter((r) => !onPlan.has(r.id) && mvAllows(r, ctx)).map((r) => { const c = cheapestSplit(r, ctx); return { r, p: c.p, split: c.split, fits: !c.extra }; });
  }, [mv]);

  if (!deal || !mv) return null;
  const people = mv.adults + (mv.children || 0);
  // For a group: the resorts that can do it in the rooms they asked for, then a
  // heading and the ones that need more. With none that can, one plain list.
  const ctx = mvCtx(mv);
  const group = mvGroup(ctx);
  const split = group && !!mv.rooms && rows.some((x) => x.fits) && rows.some((x) => !x.fits);
  const noneFit = group && !rows.some((x) => x.fits);

  const toggle = (set, k) => { const n = new Set(set); if (n.has(k)) n.delete(k); else n.add(k); return n; };
  const shown = rows
    .filter(({ r }) => [...quick].every((k) => QUICK.find((q) => q.key === k).test(r)))
    .filter(({ r }) => !filters.stars.size || filters.stars.has(r.stars))
    .filter(({ r }) => r.booking >= filters.minRating)
    .filter(({ r }) => !filters.meals.size || filters.meals.has(r.meal))
    .sort((a, b) => (filters.sort === "price_asc" ? a.p.total - b.p.total
      : filters.sort === "price_desc" ? b.p.total - a.p.total
        : filters.sort === "rating" ? b.r.booking - a.r.booking : 0))
    .sort((a, b) => (split ? Number(b.fits) - Number(a.fits) : 0));
  const firstMore = split ? shown.find((x) => !x.fits) : null;
  const activeCount = filters.stars.size + (filters.minRating ? 1 : 0) + filters.meals.size + (filters.sort !== "recommended" ? 1 : 0);
  const open = (id) => navigate(`/maldives/trip/${deal.id}/resort/${id}?v=${version.id}`, { state: { fromAdd: true } });

  return (
    <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", background: "#FAFAFA" }}>
      <div style={{ background: C.white, padding: "12px 16px 10px", borderBottom: `1px solid ${C.div}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button aria-label="Back" onClick={() => navigate(-1)} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: C.bg, display: "grid", placeItems: "center", cursor: "pointer" }}><ArrowLeft size={17} color={C.head} /></button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.head }}>Add resort <span style={{ fontSize: 12, fontWeight: 500, color: C.inact }}>{shown.length} options</span></p>
            <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub }}>{dateRange(mv.start, mv.nights)} · {mv.nights} nights · {group ? `${noneFit ? "" : `${roomsLabel(mvWanted(ctx))} · `}${mvWho(ctx)}` : `${people} travellers`}</p>
          </div>
        </div>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "14px 16px 90px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {shown.map((row) => {
            const { r, p } = row;
            const TIcon = r.transfer.type === "seaplane" ? Plane : Ship;
            const photos = mvPhotos(r);
            return (
              <Fragment key={r.id}>
              {row === firstMore && (
                <div data-testid="mv-more-rooms-head" style={{ marginTop: 6 }}>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.head }}>Resorts that need more rooms</h2>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.sub }}>These can&apos;t fit {mvWho(ctx)} in {roomsLabel(mvWanted(ctx))}.</p>
                </div>
              )}
              <div data-testid={`mv-add-${r.id}`} onClick={() => open(r.id)} role="button"
                style={{ borderRadius: 14, overflow: "hidden", background: C.white, cursor: "pointer", border: `1px solid ${C.div}`, boxShadow: "0 1px 4px rgba(24,30,76,0.05)" }}>
                <CardReel imgs={photos} alt={r.name} height={168} onTap={(i) => setGallery({ r, start: i })}>
                  <button onClick={(e) => { e.stopPropagation(); setGallery({ r, start: 0 }); }}
                    style={{ position: "absolute", right: 9, bottom: 7, display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(12,16,40,0.78)", borderRadius: 6, padding: "4px 9px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                    <Images size={11} color="#fff" />
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: "#fff" }}>{photos.length} photos</span>
                  </button>
                </CardReel>
                <div style={{ padding: "10px 12px 11px", display: "flex", flexDirection: "column", gap: 7 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <p style={{ margin: 0, flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 700, color: C.head, lineHeight: 1.3 }}>{r.name}</p>
                    {/* The whole card opens the resort; the chevron says so. */}
                    <span aria-hidden style={{ flexShrink: 0, width: 26, height: 26, borderRadius: "50%", background: C.bg, display: "grid", placeItems: "center", marginTop: -1 }}>
                      <ChevronRight size={16} color={C.head} />
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <Stars n={r.stars} />
                    <ScoreChip score={r.booking} />
                    <GoogleChip score={r.google} />
                  </div>
                  <Fact icon={MapPin}>{r.atoll}</Fact>
                  {/* The meal plan, and what it does and does not cover. */}
                  <div data-testid={`mv-add-meal-${r.id}`} style={{ display: "flex", gap: 7, alignItems: "flex-start" }}>
                    <Utensils size={13} color={C.sub} style={{ flexShrink: 0, marginTop: 3 }} />
                    <p style={{ margin: 0, fontSize: 12.5, color: C.sub, lineHeight: "18px" }}>
                      <b style={{ color: C.head, fontWeight: 700 }}>{MEALS[r.meal]}</b>{MEAL_COVERS[r.meal] ? `: ${MEAL_COVERS[r.meal]}` : ""}
                    </p>
                  </div>
                  <div data-testid={`mv-add-amenities-${r.id}`} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Chip icon={TIcon}>{r.transfer.type === "seaplane" ? "Seaplane" : "Speedboat"}</Chip>
                    {(r.amenities || r.facts).map((f) => <Chip key={f} icon={Sparkles}>{f}</Chip>)}
                  </div>
                  {group && (
                    <div data-testid={`mv-add-rooms-${r.id}`} style={{ display: "flex", gap: 7, alignItems: "flex-start" }}>
                      <BedDouble size={14} color={C.head} style={{ flexShrink: 0, marginTop: 2 }} />
                      <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: C.head, lineHeight: "18px" }}>{stayLabel(r, row.split, ctx)}</p>
                    </div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, borderTop: `1px solid ${C.div}`, paddingTop: 9, marginTop: 1 }}>
                    <span>
                      <span style={{ display: "block", fontSize: 10.5, color: C.sub }}>Starting from</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: C.head }}>{fmtINR(p.total)}</span>
                      <span style={{ fontSize: 11.5, color: C.sub }}> · {group ? `for ${roomsCount(r, row.split, ctx)}, ` : ""}{mv.nights} nights</span>
                    </span>
                  </div>
                </div>
              </div>
              </Fragment>
            );
          })}
          {shown.length === 0 && <p style={{ fontSize: 13, color: C.sub, textAlign: "center", padding: 20 }}>No resorts match. Try fewer filters.</p>}
        </div>
      </div>

      {/* Floating bar: quick chips, a separator, one control for the rest */}
      <div style={{ position: "absolute", bottom: 12, left: 12, right: 12, zIndex: 10, background: "rgba(255,255,255,0.94)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderRadius: 16, padding: "8px 10px", boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
        <div className="hide-scrollbar" style={{ flex: 1, display: "flex", gap: 6, overflowX: "auto", minWidth: 0 }}>
          {QUICK.map((q) => {
            const on = quick.has(q.key);
            return (
              <button key={q.key} data-testid={`mv-quick-${q.key}`} onClick={() => setQuick((s) => toggle(s, q.key))} style={{ flexShrink: 0, borderRadius: 20, padding: "6px 12px", cursor: "pointer", fontFamily: "inherit", border: on ? "1.5px solid #FD014F" : `1.5px solid ${C.div}`, background: on ? "#FFEBF1" : C.white, fontSize: 12, fontWeight: 500, color: on ? "#FD014F" : C.head, whiteSpace: "nowrap" }}>
                {q.label}
              </button>
            );
          })}
        </div>
        <div style={{ width: 1, height: 24, background: C.div, flexShrink: 0 }} />
        <button data-testid="mv-open-filters" onClick={() => setSheet("Filters")} aria-label="Sorting and filters" style={{ position: "relative", width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: activeCount ? "#FFEBF1" : "transparent", border: activeCount ? "1.5px solid #FD014F" : `1px solid ${C.div}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <SlidersHorizontal size={14} color={activeCount ? "#FD014F" : C.sub} />
          {activeCount > 0 && <div style={{ position: "absolute", top: -6, right: -6, width: 16, height: 16, borderRadius: "50%", background: "#FD014F", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{activeCount}</div>}
        </button>
      </div>

      {/* Sorting and filters, one tabbed sheet */}
      {sheet && (
        <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }} onClick={() => setSheet(null)} />
          <div style={{ position: "relative", background: C.white, borderRadius: "20px 20px 0 0", zIndex: 1, height: "62%", display: "flex", flexDirection: "column" }}>
            <div style={{ flexShrink: 0, padding: "14px 20px 0", display: "flex", alignItems: "flex-start" }}>
              <div style={{ flex: 1, display: "flex" }}>
                {["Filters", "Sort"].map((tab) => (
                  <button key={tab} data-testid={`mv-sheet-${tab}`} onClick={() => setSheet(tab)} style={{ flex: 1, fontSize: 15, fontWeight: sheet === tab ? 600 : 500, color: sheet === tab ? C.head : C.inact, background: "none", border: "none", cursor: "pointer", padding: "0 0 12px", fontFamily: "inherit", borderBottom: sheet === tab ? "2px solid #FD014F" : "2px solid transparent" }}>{tab}</button>
                ))}
              </div>
              <button onClick={() => setSheet(null)} aria-label="Close" style={{ width: 28, height: 28, borderRadius: "50%", background: C.bg, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, marginLeft: 4 }}>
                <XIcon size={14} color={C.sub} />
              </button>
            </div>
            {sheet === "Sort" ? (
              <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "8px 20px 24px" }}>
                {SORTS.map((o, i) => (
                  <button key={o.key} data-testid={`mv-sort-${o.key}`} onClick={() => { setFilters((f) => ({ ...f, sort: o.key })); setSheet(null); }} style={{ display: "block", width: "100%", textAlign: "left", padding: "12px 0", background: "none", border: "none", borderBottom: i < SORTS.length - 1 ? `1px solid ${C.div}` : "none", fontSize: 14, color: filters.sort === o.key ? "#FD014F" : C.head, fontWeight: filters.sort === o.key ? 600 : 400, cursor: "pointer", fontFamily: "inherit" }}>
                    {o.label} {filters.sort === o.key && "✓"}
                  </button>
                ))}
              </div>
            ) : (
              <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "16px 20px 24px" }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: C.head, margin: "0 0 8px" }}>Resort category</p>
                <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                  {[4, 5].map((n) => <FilterChip key={n} label={`${n} star`} on={filters.stars.has(n)} onClick={() => setFilters((f) => ({ ...f, stars: toggle(f.stars, n) }))} />)}
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: C.head, margin: "0 0 8px" }}>Rating</p>
                <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                  {[8.5, 9].map((n) => <FilterChip key={n} label={`${n}+`} on={filters.minRating === n} onClick={() => setFilters((f) => ({ ...f, minRating: f.minRating === n ? 0 : n }))} />)}
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: C.head, margin: "0 0 8px" }}>Meal plan</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {MEAL_FILTERS.map((m) => <FilterChip key={m} label={MEALS[m]} on={filters.meals.has(m)} onClick={() => setFilters((f) => ({ ...f, meals: toggle(f.meals, m) }))} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {gallery && <PhotoGallery title={gallery.r.name} photos={mvPhotos(gallery.r)} start={gallery.start} onClose={() => setGallery(null)} />}
    </div>
  );
}
