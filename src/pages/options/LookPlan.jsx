import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { C } from "../../data";
import { PINK, inr, NightsBar, Stats, CityStack } from "./shared";

// ─── Look B: pick one, then one button ───
//
// The way a good plan picker works: every choice is on the screen at once as
// a row that can be tapped, one of them is already picked, the picked one
// opens to show what is in it, and a single button at the foot acts on it.
// Nothing to compare across a swipe, and never three buttons competing.
//
// Their own cities is the third row, the same size and shape as the two
// trips, so it is a real choice. The most booked trip starts picked, because
// most people should take it and a screen with nothing picked asks a question
// before it has shown anything.

function Radio({ on }) {
  return (
    <span style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, display: "grid", placeItems: "center", background: on ? PINK : C.white, border: on ? "none" : `1.5px solid ${C.icon}`, transition: "background .15s" }}>
      {on && <Check size={13} color="#fff" strokeWidth={3.5} />}
    </span>
  );
}

const shell = (on) => ({
  borderRadius: 18, background: C.white, cursor: "pointer", overflow: "hidden",
  border: on ? `1.5px solid ${PINK}` : `1px solid ${C.div}`,
  boxShadow: on ? "0 8px 22px rgba(227,27,83,0.13)" : "0 1px 2px rgba(16,24,40,0.04)",
  transition: "box-shadow .2s, border-color .2s",
});

function TripRow({ o, i, on, onPick }) {
  return (
    <div data-testid={`pick-${i === 0 ? "a" : "b"}`} role="radio" aria-checked={on} onClick={onPick} style={shell(on)}>
      {/* Picked: the photograph opens up across the card. */}
      {on && (
        <div style={{ position: "relative", height: 96, background: `${C.bg} url(${o.img}) center/cover no-repeat` }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,24,40,0) 30%, rgba(16,24,40,0.55) 100%)" }} />
          <div style={{ position: "absolute", left: 10, bottom: 8, display: "flex", gap: 5 }}>
            {o.photos.filter((p) => p !== o.img).slice(0, 3).map((p) => (
              <span key={p} style={{ width: 34, height: 34, borderRadius: 9, border: "1.5px solid #fff", background: `${C.bg} url(${p}) center/cover no-repeat` }} />
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: on ? "11px 13px 0" : "11px 13px" }}>
        {!on && <span style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0, background: `${C.bg} url(${o.img}) center/cover no-repeat` }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 15.5, fontWeight: 800, color: C.head, whiteSpace: "nowrap" }}>{o.label}</span>
            {i === 0 && on && <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 0.4, color: PINK, border: `1px solid ${PINK}`, borderRadius: 999, padding: "1px 7px" }}>POPULAR</span>}
          </p>
          <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {!on && i === 0 && <b style={{ color: PINK }}>Popular · </b>}
            {on ? o.note : o.route.map((r) => r.city).join(" · ")}
          </p>
        </div>
        <div style={{ flexShrink: 0, textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: C.head }}>{inr(o.pp)}</p>
          <p style={{ margin: 0, fontSize: 10.5, color: C.sub }}>per person</p>
        </div>
        <Radio on={on} />
      </div>
      {on && (
        <div style={{ padding: "12px 13px 13px" }}>
          <NightsBar o={o} />
          <div style={{ height: 10 }} />
          <Stats o={o} />
          <p style={{ margin: "10px 0 0", fontSize: 12, color: C.sub, lineHeight: "17px" }}>
            <b style={{ color: C.head }}>You will do:</b> {o.highlights.map((x) => x.name).join(", ")}.
          </p>
        </div>
      )}
    </div>
  );
}

export default function LookPlan({ opt }) {
  const { a, b, areas, dest, lead, when, pax } = opt;
  const [pick, setPick] = useState("a"); // a | b | own
  const own = pick === "own";
  const sel = pick === "b" ? b : a;

  return (
    <div data-testid="trip-options" data-look="plan" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.white }}>
      <div style={{ flexShrink: 0, padding: "12px 16px 4px", display: "flex", alignItems: "center" }}>
        <button onClick={opt.back} aria-label="Back" style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: C.bg, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft size={18} color={C.head} />
        </button>
      </div>

      <div className="hide-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "6px 16px 16px" }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: 0.6, color: PINK }}>{dest.toUpperCase()} · {when.toUpperCase()} · {pax} TRAVELLERS</p>
        <h1 style={{ margin: "5px 0 3px", fontSize: 24, fontWeight: 800, color: C.head, letterSpacing: "-0.5px", lineHeight: "29px" }}>
          {lead ? `${lead}, your trips are ready` : "Your trips are ready"}
        </h1>
        <p style={{ margin: "0 0 14px", fontSize: 13.5, color: C.sub }}>Pick one to open. You can switch until you save.</p>

        <div role="radiogroup" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <TripRow o={a} i={0} on={pick === "a"} onPick={() => setPick("a")} />
          <TripRow o={b} i={1} on={pick === "b"} onPick={() => setPick("b")} />

          {/* The third way, the same weight as the two trips. */}
          <div data-testid="pick-own" role="radio" aria-checked={own} onClick={() => setPick("own")} style={shell(own)}>
            <div style={{ display: "flex", alignItems: "center", gap: 11, padding: own ? "12px 13px 0" : "11px 13px" }}>
              <CityStack dest={dest} areas={areas} size={own ? 40 : 36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: C.head }}>Choose your own cities</p>
                <p style={{ margin: "1px 0 0", fontSize: 12, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Tell us where, we plan the rest</p>
              </div>
              <Radio on={own} />
            </div>
            {own && (
              <div style={{ padding: "11px 13px 13px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {areas.map((x) => (
                    <span key={x.city} style={{ fontSize: 12, fontWeight: 600, color: C.head, border: `1px solid ${C.div}`, borderRadius: 999, padding: "4px 10px" }}>{x.city}</span>
                  ))}
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 12, color: C.sub, lineHeight: "17px" }}>
                  <b style={{ color: C.head }}>2 short steps:</b> pick cities, then activities. We set the order, the nights and the hotels.
                </p>
              </div>
            )}
          </div>
        </div>

        <p data-testid="opt-same" style={{ margin: "12px 2px 0", display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.sub }}>
          <Check size={13} color={C.sText} strokeWidth={3} style={{ flexShrink: 0 }} />
          Every trip includes breakfast daily and airport transfers.
        </p>
      </div>

      <div style={{ flexShrink: 0, borderTop: `1px solid ${C.div}`, background: C.white, padding: "10px 16px calc(12px + env(safe-area-inset-bottom))" }}>
        <button
          data-testid={own ? "choose-own-cities" : `choose-option-${pick === "b" ? 2 : 1}`}
          onClick={own ? opt.ownCities : () => opt.open(sel)}
          style={{
            width: "100%", height: 52, borderRadius: 14, border: "none", background: PINK, color: "#fff",
            fontSize: 15.5, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", boxShadow: "0 6px 16px rgba(227,27,83,0.28)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          {own ? "Choose my cities" : `Continue with ${sel.label}`} <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
