import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { C } from "../../data";
import { areaImg } from "../../data/buildData";
import { PINK, inr, NightsBar, Stats } from "./shared";

// ─── Look C: the trip as a story ───
//
// Each trip is a card that sells itself, the way a good travel magazine lays
// out a journey: three photographs from the places it goes, a name, who it
// suits, the nights as a bar, what they will actually do there, and a price
// with its own button. Both trips are on the page, one after the other, so
// nothing is hidden behind a swipe.
//
// Their own cities is the last card, with photographs of its own, and is
// also one tap away from the top of the screen.

function Mosaic({ o, tag }) {
  const [p0, p1, p2] = [o.img, ...o.photos.filter((p) => p !== o.img)];
  const cell = (src) => ({ background: `${C.bg} url(${src}) center/cover no-repeat` });
  return (
    <div style={{ position: "relative", height: 150, display: "grid", gridTemplateColumns: p1 ? "1.9fr 1fr" : "1fr", gap: 3 }}>
      <div style={cell(p0)} />
      {p1 && (
        <div style={{ display: "grid", gridTemplateRows: p2 ? "1fr 1fr" : "1fr", gap: 3 }}>
          <div style={cell(p1)} />
          {p2 && <div style={cell(p2)} />}
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,24,40,0.28) 0%, rgba(16,24,40,0) 38%)", pointerEvents: "none" }} />
      <span style={{ position: "absolute", top: 10, left: 10, fontSize: 10, fontWeight: 800, letterSpacing: 0.5, color: C.head, background: "rgba(255,255,255,0.95)", borderRadius: 999, padding: "3px 9px" }}>{tag}</span>
    </div>
  );
}

function StoryCard({ o, i, onOpen }) {
  return (
    <div data-testid={`option-card-${i + 1}`} onClick={onOpen} style={{ borderRadius: 20, border: `1px solid ${C.div}`, overflow: "hidden", background: C.white, cursor: "pointer", boxShadow: "0 6px 18px rgba(16,24,40,0.07)" }}>
      <Mosaic o={o} tag={`OPTION ${i + 1}`} />
      <div style={{ padding: "13px 15px 14px" }}>
        <p style={{ margin: 0, display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
          <span style={{ fontSize: 20, fontWeight: 800, color: C.head, letterSpacing: "-0.3px" }}>{o.label}</span>
          <span style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{o.nights} nights</span>
        </p>
        <p style={{ margin: "2px 0 12px", fontSize: 13, color: C.sub }}>{o.bestFor}.</p>

        <NightsBar o={o} />

        <div style={{ margin: "12px 0 0", display: "flex", flexDirection: "column", gap: 5 }}>
          {o.highlights.slice(0, 3).map((x) => (
            <p key={x.city + x.name} style={{ margin: 0, display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12.5, color: C.head, lineHeight: "17px" }}>
              <Check size={13} color={C.sText} strokeWidth={3} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{x.name} <span style={{ color: C.sub }}>in {x.city}</span></span>
            </p>
          ))}
        </div>

        <div style={{ height: 12 }} />
        <Stats o={o} />

        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
          <div data-testid="opt-price" style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: C.head }}>{inr(o.pp)}</span>
              {o.less > 0 && <span style={{ fontSize: 10.5, fontWeight: 700, color: C.sText, background: C.sBg, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" }}>{inr(o.less)} less</span>}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: C.sub }}>per person, incl. taxes</p>
          </div>
          <button
            data-testid={`choose-option-${i + 1}`}
            onClick={(e) => { e.stopPropagation(); onOpen(); }}
            style={{
              flexShrink: 0, height: 46, padding: "0 17px", borderRadius: 13, border: "none", background: PINK, color: "#fff",
              fontSize: 14.5, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", boxShadow: "0 6px 16px rgba(227,27,83,0.25)",
              display: "inline-flex", alignItems: "center", gap: 6,
            }}
          >
            Choose this trip <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LookStory({ opt }) {
  const { a, b, areas, dest, lead, when, pax } = opt;
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div data-testid="trip-options" data-look="story" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.white }}>
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px 10px", borderBottom: `1px solid ${C.div}` }}>
        <button onClick={opt.back} aria-label="Back" style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: C.bg, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={18} color={C.head} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.head }}>{lead ? `${lead}, pick your trip` : "Pick your trip"}</h1>
          <p style={{ margin: "1px 0 0", fontSize: 11.5, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{dest} · {when} · {pax} travellers</p>
        </div>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "12px 16px 20px" }}>
        {/* The three choices at a glance. Each jumps to its card. */}
        <div style={{ display: "flex", gap: 7, marginBottom: 12 }}>
          {[["story-1", a.label, inr(a.pp)], ["story-2", b.label, inr(b.pp)], ["story-own", "Your own", "You choose"]].map(([id, t, s], k) => (
            <button key={id} data-testid={`jump-${k + 1}`} onClick={() => jump(id)} style={{ flex: 1, minWidth: 0, textAlign: "left", padding: "8px 10px", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, cursor: "pointer", fontFamily: "inherit" }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 800, color: k === 2 ? PINK : C.head, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</span>
              <span style={{ display: "block", fontSize: 11, color: C.sub }}>{s}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div id="story-1"><StoryCard o={a} i={0} onOpen={() => opt.open(a)} /></div>
          <div id="story-2"><StoryCard o={b} i={1} onOpen={() => opt.open(b)} /></div>

          {/* The third way, as a card of its own. */}
          <div id="story-own" data-testid="own-card" onClick={opt.ownCities} style={{ borderRadius: 20, border: `1.5px solid ${PINK}`, overflow: "hidden", background: C.white, cursor: "pointer" }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(4, areas.length)}, 1fr)`, gap: 3, height: 84 }}>
              {areas.slice(0, 4).map((x, k) => (
                <div key={x.city} style={{ position: "relative", background: `${C.bg} url(${areaImg(dest, x.city, k)}) center/cover no-repeat` }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,24,40,0) 45%, rgba(16,24,40,0.7) 100%)" }} />
                  <span style={{ position: "absolute", left: 6, right: 4, bottom: 5, fontSize: 10.5, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.city}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: "13px 15px 14px" }}>
              <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, letterSpacing: 0.5, color: PINK }}>OR MAKE IT YOURS</p>
              <p style={{ margin: "3px 0 2px", fontSize: 19, fontWeight: 800, color: C.head, letterSpacing: "-0.3px" }}>Choose your own cities</p>
              <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: "18px" }}>Pick from {areas.length} places in {dest}. We set the order, the nights and the hotels.</p>
              <button data-testid="choose-own-cities" onClick={(e) => { e.stopPropagation(); opt.ownCities(); }} style={{
                marginTop: 12, width: "100%", height: 46, borderRadius: 13, border: `1.5px solid ${PINK}`, background: C.white, color: PINK,
                fontSize: 14.5, fontWeight: 700, fontFamily: "inherit", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                Choose my cities <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        <p data-testid="opt-same" style={{ margin: "13px 2px 0", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.sub }}>
          <Check size={13} color={C.sText} strokeWidth={3} style={{ flexShrink: 0 }} />
          Every trip includes breakfast daily and airport transfers.
        </p>
      </div>
    </div>
  );
}
