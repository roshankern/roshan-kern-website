"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadedFrom, useFrames } from "./useFrames";
import styles from "./anyderm.module.css";

const range = (from: number, count: number, step: number) =>
  Array.from({ length: count }, (_, i) => +(from + i * step).toFixed(1));

/** The day each frame shows: closer together while the lesion changes fast. Same list as .render/out/acne/days.py. */
const DAYS = [
  ...range(-14, 14, 1),
  ...range(0, 20, 0.4),
  ...range(8, 35, 0.2),
  ...range(15, 15, 0.4),
  ...range(21, 29, 2),
];
const COUNT = DAYS.length;
const LAST = COUNT - 1;
const FIRST_DAY = DAYS[0];
const LAST_DAY = DAYS[LAST];
const PLAY_SECONDS = 18;
const MARKS = [-14, 0, 14, 28, 42, 56, 70];

// What each light shows is worded as in the table under Design.
const LIGHTS = [
  { id: "rgb", name: "RGB", sees: "Lesions, pigmentation, texture, color" },
  {
    id: "xpol",
    name: "Cross-polarized",
    sees: "Erythema and inflammation, with the surface glare removed",
  },
  {
    id: "uv",
    name: "UV",
    sees: (
      <>
        Porphyrins produced by <em>C. acnes</em>, as a proxy for follicular activity
      </>
    ),
  },
] as const;
type Light = (typeof LIGHTS)[number]["id"];

const rgbSrc = (i: number) => frameSrc("rgb", i);
const xpolSrc = (i: number) => frameSrc("xpol", i);
const uvSrc = (i: number) => frameSrc("uv", i);
function frameSrc(light: Light, i: number) {
  return `/anyderm/film/acne/${light}/${String(i).padStart(3, "0")}.webp`;
}

/** Frame position, with a fraction, that shows a given day; and the way back. */
function frameAt(day: number) {
  const hi = Math.max(1, DAYS.findIndex((d) => d >= day));
  return hi - 1 + (day - DAYS[hi - 1]) / (DAYS[hi] - DAYS[hi - 1]);
}
function dayAt(frame: number) {
  const lo = Math.min(LAST - 1, Math.floor(frame));
  return DAYS[lo] + (frame - lo) * (DAYS[lo + 1] - DAYS[lo]);
}

const across = (day: number) =>
  ({ "--at": (day - FIRST_DAY) / (LAST_DAY - FIRST_DAY) }) as React.CSSProperties;
const dayName = (day: number) => `Day ${String(day).replace("-", "−")}`;
/** Seconds between two frames, capped so a hidden tab does not skip ahead when it returns. */
const elapsed = (last: number, now: number) => Math.min(100, Math.max(0, now - last)) / 1000;
const lessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function AcneTimeline() {
  const root = useRef<HTMLElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const taken = useRef(false); // the reader has moved the slider
  const target = useRef(0); // where the slider is, in frames
  const shown = useRef(0); // what is on screen, which eases toward the target
  const raf = useRef(0);
  const lit = useRef<{ from: Light; to: Light; mix: number }>({ from: "rgb", to: "rgb", mix: 1 });
  const [day, setDay] = useState(FIRST_DAY);
  const [playing, setPlaying] = useState(false);
  const [light, setLight] = useState<Light>("rgb");
  const [wanted, setWanted] = useState<Light[]>([]); // the other lights load once someone reaches for them

  /** Paints one light, blending the two loaded frames either side of `shown`. False if none has arrived. */
  const paint = useCallback((which: Light, alpha: number) => {
    const c = canvas.current;
    if (!c) return false;
    const loaded = sets.current[which].current;
    const at = shown.current;
    let lo = loadedFrom(loaded, Math.floor(at), -1, COUNT);
    let hi = loadedFrom(loaded, Math.ceil(at), 1, COUNT);
    if (lo < 0) lo = hi;
    if (hi < 0) hi = lo;
    const a = loaded[lo];
    const b = loaded[hi];
    if (!a || !b) return false;
    if (c.width !== a.naturalWidth) {
      c.width = a.naturalWidth;
      c.height = a.naturalHeight;
    }
    const ctx = c.getContext("2d")!;
    ctx.globalAlpha = alpha;
    ctx.drawImage(a, 0, 0, c.width, c.height);
    if (hi > lo) {
      ctx.globalAlpha = (alpha * (at - lo)) / (hi - lo);
      ctx.drawImage(b, 0, 0, c.width, c.height);
    }
    return true;
  }, []);

  const draw = useCallback(() => {
    const { from, to, mix } = lit.current;
    if (mix < 1) paint(from, 1);
    return paint(to, mix);
  }, [paint]);

  const here = useCallback(() => Math.round(shown.current), []);
  const rgb = useFrames(root, COUNT, rgbSrc, draw);
  const xpol = useFrames(root, COUNT, xpolSrc, draw, wanted.includes("xpol"), here);
  const uv = useFrames(root, COUNT, uvSrc, draw, wanted.includes("uv"), here);
  const sets = useRef({ rgb: rgb.frames, xpol: xpol.frames, uv: uv.frames });
  const failed = { rgb, xpol, uv }[light].failed;

  const ease = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const still = lessMotion();
    const step = () => {
      const gap = target.current - shown.current;
      const done = still || Math.abs(gap) < 0.02;
      shown.current = done ? target.current : shown.current + gap * 0.25;
      draw();
      if (!done) raf.current = requestAnimationFrame(step);
    };
    step();
  }, [draw]);

  useEffect(() => {
    if (!playing) return;
    cancelAnimationFrame(raf.current);
    if (target.current >= LAST) target.current = 0;
    shown.current = target.current;
    let last = performance.now();
    let id = requestAnimationFrame(step);
    function step(now: number) {
      shown.current = Math.min(
        LAST,
        shown.current + (elapsed(last, now) * LAST) / PLAY_SECONDS,
      );
      last = now;
      target.current = shown.current;
      setDay(Math.floor(dayAt(shown.current)));
      draw();
      if (shown.current >= LAST) setPlaying(false);
      else id = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(id);
  }, [playing, draw]);

  // Plays each time it comes into view, until the reader takes the slider.
  useEffect(() => {
    const el = image.current;
    if (!el || lessMotion()) return;
    const io = new IntersectionObserver(
      ([entry]) => setPlaying(entry.isIntersecting && !taken.current),
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Changes the light on the same day of the same skin. The old light stays until the new one has loaded.
  useEffect(() => {
    if (failed || lit.current.to === light) return;
    const from = lit.current.mix > 0.5 ? lit.current.to : lit.current.from;
    lit.current = { from, to: light, mix: 0 };
    const seconds = lessMotion() ? 0 : 0.4;
    let last = performance.now();
    let id = requestAnimationFrame(step);
    function step(now: number) {
      const l = lit.current;
      if (draw()) l.mix = seconds ? Math.min(1, l.mix + elapsed(last, now) / seconds) : 1;
      last = now;
      if (l.mix < 1) id = requestAnimationFrame(step);
      else draw();
    }
    return () => cancelAnimationFrame(id);
  }, [light, failed, draw]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const take = () => {
    taken.current = true;
    setPlaying(false);
  };

  const move = (next: number) => {
    take();
    target.current = frameAt(next);
    setDay(next);
    ease();
  };

  const choose = (next: Light) => {
    setWanted((w) => [...w, next]);
    setLight(next);
    // A finished run starts over, so the new light is seen changing too.
    if (!taken.current && target.current >= LAST && !lessMotion()) setPlaying(true);
  };

  return (
    <figure ref={root} className={styles.acne}>
      <div ref={image} className={styles.acneImage}>
        <img
          src={rgbSrc(0)}
          loading="lazy"
          alt="Simulated close-up of a patch of skin as one acne lesion forms, heals and leaves a fading mark over 13 weeks."
        />
        <canvas ref={canvas} aria-hidden />
      </div>

      <div className={styles.acneReadout}>
        {/* The image is exactly 4.5 mm wide, so this bar is 1 / 4.5 of its width. */}
        <div className={styles.scaleBar}>1 mm</div>
        <div className={styles.day}>{dayName(Math.floor(day))}</div>
      </div>

      {failed ? (
        <p className={styles.note}>The images did not load. Reload the page to try again.</p>
      ) : (
        <div className={styles.slider}>
          <input
            type="range"
            min={FIRST_DAY}
            max={LAST_DAY}
            step={0.2}
            value={day}
            aria-label="Day"
            aria-valuetext={dayName(day)}
            style={across(day)}
            // A finger landing here may only be scrolling past.
            onPointerDown={(e) => e.pointerType === "mouse" && take()}
            onChange={(e) => move(Number(e.target.value))}
            onKeyDown={(e) => {
              // One whole day per press; the 0.2 step is for dragging.
              const up = e.key === "ArrowRight" || e.key === "ArrowUp";
              if (!up && e.key !== "ArrowLeft" && e.key !== "ArrowDown") return;
              e.preventDefault();
              move(up ? Math.min(LAST_DAY, Math.floor(day) + 1) : Math.max(FIRST_DAY, Math.ceil(day) - 1));
            }}
          />
          <div className={styles.weeks} aria-hidden>
            {MARKS.map((d) => (
              <span key={d} style={across(d)}>
                {String(d).replace("-", "−")}
              </span>
            ))}
          </div>
        </div>
      )}

      <fieldset
        className={styles.lights}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setWanted(["xpol", "uv"]);
        }}
      >
        <legend>Light</legend>
        {LIGHTS.map(({ id, name }) => (
          <label key={id}>
            <input type="radio" name="light" checked={light === id} onChange={() => choose(id)} />
            {name}
          </label>
        ))}
      </fieldset>
      <p className={styles.sees} aria-live="polite">
        {LIGHTS.find((l) => l.id === light)!.sees}
      </p>
      <figcaption className={styles.note}>Simulated. The image is 4.5 mm wide.</figcaption>
    </figure>
  );
}
