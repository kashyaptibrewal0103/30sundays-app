import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus, Star, X } from "lucide-react";
import { C } from "../../data";
import SourceLogo from "../hotel_detail/SourceLogo";
import { splitRooms } from "../../data/maldivesPlan";

// ─── Small parts the Maldives screens share ───

// Photos you can swipe, with dots. The same snap scroller the glance cards use.
export function Carousel({ images, height = 190, radius = 0, children, dots = true }) {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  return (
    <div style={{ position: "relative", height, borderRadius: radius, overflow: "hidden", background: C.bg }}>
      <div ref={ref} onScroll={onScroll} className="hide-scrollbar"
        style={{ display: "flex", height: "100%", overflowX: "auto", scrollSnapType: "x mandatory" }}>
        {images.map((src, k) => (
          <img key={k} src={src} alt="" draggable={false}
            style={{ flex: "0 0 100%", width: "100%", height: "100%", objectFit: "cover", scrollSnapAlign: "start" }} />
        ))}
      </div>
      {dots && images.length > 1 && (
        <div style={{ position: "absolute", left: 10, bottom: 10, display: "flex", gap: 4, padding: "4px 6px", borderRadius: 999, background: "rgba(0,0,0,0.35)" }}>
          {images.map((_, k) => (
            <span key={k} style={{ width: k === i ? 14 : 5, height: 5, borderRadius: 999, background: "#fff", opacity: k === i ? 1 : 0.6, transition: "width .2s" }} />
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

// The rooms of a stay as one bar, each room's share in its own tint, so a
// 3-1 and a 2-2 look different at a glance.
export const ROOM_TINTS = ["#FFB4C6", "#7CC4E8", "#9AD9B4"];
export function SplitBar({ resort, split, height = 6 }) {
  const used = splitRooms(resort, split);
  const total = used.reduce((s, u) => s + u.nights, 0) || 1;
  return (
    <div style={{ display: "flex", gap: 2, height, borderRadius: 999, overflow: "hidden" }}>
      {used.map(({ room, nights }) => (
        <span key={room.id} style={{ flex: nights / total, background: ROOM_TINTS[resort.rooms.findIndex((x) => x.id === room.id) % 3] }} />
      ))}
    </div>
  );
}

export function Stepper({ value, min = 0, max = 10, onChange, size = 30, suffix }) {
  const btn = (on) => ({
    width: size, height: size, borderRadius: "50%", border: `1.5px solid ${on ? C.p300 : C.div}`,
    background: C.white, display: "grid", placeItems: "center", cursor: on ? "pointer" : "default", padding: 0,
  });
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <button aria-label="Less" style={btn(value > min)} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus size={14} color={value > min ? C.p600 : C.icon} />
      </button>
      <span style={{ minWidth: suffix ? 30 : 16, textAlign: "center", fontSize: 15, fontWeight: 700, color: C.head }}>{value}{suffix}</span>
      <button aria-label="More" style={btn(value < max)} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={14} color={value < max ? C.p600 : C.icon} />
      </button>
    </span>
  );
}

export function RatingChip({ google, count }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: C.sub }}>
      <span style={{ fontWeight: 800, color: "#4285F4" }}>G</span>
      <b style={{ color: C.head }}>{google.toFixed(1)}</b>
      <Star size={11} color="#F5A524" fill="#F5A524" />
      {count ? <span>({count.toLocaleString("en-IN")})</span> : null}
    </span>
  );
}

export function Pill({ children, tone = "grey" }) {
  const t = {
    grey: { bg: C.bg, fg: C.sub, line: C.div },
    pink: { bg: C.white, fg: C.p600, line: C.p300 },
    green: { bg: C.sBg, fg: C.sText, line: C.sBorder },
    amber: { bg: C.wBg, fg: C.wText, line: "#F5DFA0" },
    blue: { bg: "#EFF8FF", fg: "#175CD3", line: "#B2DDFF" },
  }[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 700, padding: "3px 9px", borderRadius: 999, background: t.bg, color: t.fg, border: `1px solid ${t.line}`, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

// A short-lived note at the bottom of the screen.
// What just happened, beside the thing it happened to: Added, Rooms changed.
export function DoneChip({ children, testid }) {
  return (
    <span data-testid={testid} className="mv-land-chip" style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px 2px 7px", borderRadius: 999, background: "#ECFDF3", color: "#027A48", fontSize: 11.5, fontWeight: 700, lineHeight: "16px", letterSpacing: 0, whiteSpace: "nowrap" }}>
      <Check size={12} strokeWidth={3} /> {children}
    </span>
  );
}

export function Toast({ text, bottom = 96 }) {
  if (!text) return null;
  return (
    <div style={{ position: "absolute", left: 16, right: 16, bottom, zIndex: 950, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <span style={{ background: "#1D2939", color: "#fff", fontSize: 13, fontWeight: 600, padding: "10px 14px", borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.2)", lineHeight: "18px", textAlign: "center", animation: "fadeUp .25s ease-out" }}>
        {text}
      </span>
    </div>
  );
}

export const primaryBtn = (on = true) => ({
  padding: "13px 18px", borderRadius: 12, border: "none", fontSize: 14.5, fontWeight: 700, fontFamily: "inherit",
  background: on ? C.p600 : C.div, color: on ? "#fff" : C.inact, cursor: on ? "pointer" : "default",
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
});
export const ghostBtn = {
  padding: "12px 16px", borderRadius: 12, border: `1.5px solid ${C.div}`, fontSize: 14, fontWeight: 700, fontFamily: "inherit",
  background: C.white, color: C.head, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
};

// ─── The Google score, in the change-hotel chip's shape ───
// With the Google mark the hotel page uses.
export function GoogleChip({ score }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0,
      padding: "3px 9px", borderRadius: 20, background: C.white,
      border: "1px solid #1A73E855", fontSize: 11.5, fontWeight: 700, color: "#1A73E8", whiteSpace: "nowrap",
    }}>
      <SourceLogo source="google" size={13} />
      {score.toFixed(1)}/5
    </span>
  );
}

// ─── A confirmation, the way the app asks everywhere else ───
// A sheet from the bottom: what is about to happen, a grey box with the thing
// it happens to, the action in pink, and Go back.
export function Confirm({ open, title, body, box, action, onAction, onClose, testid }) {
  if (!open) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 960, display: "flex", alignItems: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", width: "100%", background: C.white, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -8px 32px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.div, margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: 17, fontWeight: 700, color: C.head, margin: "0 0 8px" }}>{title}</h3>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 16px", lineHeight: "19px" }}>{body}</p>
        {box && <div style={{ padding: "12px 14px", borderRadius: 12, background: C.bg, marginBottom: 16 }}>{box}</div>}
        <button data-testid={testid} onClick={onAction} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: "#FD014F", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 8 }}>
          {action}
        </button>
        <button onClick={onClose} style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: `1px solid ${C.div}`, background: C.white, color: C.head, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Go back
        </button>
      </div>
    </div>
  );
}

// ─── Every photo, full bleed, the change-hotel gallery ───
export function PhotoGallery({ title, photos, start = 0, onClose }) {
  const [idx, setIdx] = useState(start);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = start * el.clientWidth;
  }, [start]);
  return (
    <div data-testid="mv-gallery" style={{ position: "absolute", inset: 0, zIndex: 980, background: "#0B0E1A", display: "flex", flexDirection: "column" }}>
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
        <button onClick={onClose} aria-label="Close gallery" style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.14)", display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
          <X size={17} color="#fff" />
        </button>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</p>
          <p style={{ margin: 0, fontSize: 11.5, color: "rgba(255,255,255,0.6)" }}>{idx + 1} of {photos.length}</p>
        </div>
      </div>
      <div ref={ref} className="hide-scrollbar" onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth || 1)))}
        style={{ flex: 1, display: "flex", overflowX: "auto", scrollSnapType: "x mandatory" }}>
        {photos.map((src, i) => (
          <div key={i} style={{ flexShrink: 0, width: "100%", height: "100%", scrollSnapAlign: "start", display: "grid", placeItems: "center" }}>
            <img src={src} alt="" style={{ width: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} />
          </div>
        ))}
      </div>
    </div>
  );
}
