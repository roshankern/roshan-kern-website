import { useEffect, useRef, useState, type RefObject } from "react";

/** Coarse pass first (every 8th frame and the last), then 4th, 2nd, and down to every `finest`. */
function loadOrder(count: number, finest: number) {
  const seen = new Set<number>();
  for (const step of [8, 4, 2, 1].filter((s) => s >= finest)) {
    for (let i = 0; i < count; i += step) seen.add(i);
    seen.add(count - 1);
  }
  return [...seen];
}

const PARALLEL = 6;

/**
 * Streams an image sequence once `near` (visible, not display: none) is within a screen of the viewport.
 * `frames` is sparse until loading ends; `onFrame` runs as each one arrives.
 * Nothing loads until `on`; the frame at `first()` comes before the rest.
 */
export function useFrames(
  near: RefObject<HTMLElement | null>,
  count: number,
  src: (index: number) => string,
  onFrame: () => void,
  on = true,
  first?: () => number,
) {
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ src, onFrame });
  useEffect(() => {
    latest.current = { src, onFrame };
  });

  useEffect(() => {
    const el = near.current;
    if (!el || !on) return;
    let live = true;

    const load = async () => {
      // Phones skip every other frame: half the download and half the decoded memory.
      const queue = loadOrder(count, matchMedia("(max-width: 640px), (max-height: 500px)").matches ? 2 : 1);
      if (first) queue.unshift(first());
      const coarse = Math.ceil(count / 8);
      let errors = 0;
      const worker = async () => {
        while (live && queue.length) {
          const i = queue.shift()!;
          const img = new Image();
          img.src = latest.current.src(i);
          try {
            await img.decode();
          } catch {
            // One missing frame is covered by its neighbour; a whole missing pass is not.
            if (++errors >= coarse && live && !frames.current.some(Boolean)) {
              queue.length = 0;
              setFailed(true);
            }
            continue;
          }
          if (!live) return;
          frames.current[i] = img;
          latest.current.onFrame();
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        load();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [near, count, on, first]);

  return { frames, failed };
}

/** Closest loaded frame at or beyond `from`, walking in one direction. */
export function loadedFrom(
  frames: (HTMLImageElement | undefined)[],
  from: number,
  direction: 1 | -1,
  count: number,
) {
  for (let i = from; i >= 0 && i < count; i += direction) if (frames[i]) return i;
  return -1;
}
