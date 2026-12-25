"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadedFrom, useFrames } from "./useFrames";
import styles from "./anyderm.module.css";

const COUNT = 150;
const frameSrc = (i: number) =>
  `/anyderm/film/scan/${String(i + 1).padStart(4, "0")}.webp`;

/** Wording from the paper's own mode table. The light changes at each third of the film. */
const STAGES = [
  { name: "RGB", sees: <>Lesions, pigmentation, texture, color</> },
  {
    name: "Cross-polarized",
    sees: <>Erythema and inflammation, with the surface glare removed</>,
  },
  {
    name: "UVA fluorescence",
    sees: (
      <>
        Porphyrins produced by <em>C. acnes</em>, as a proxy for follicular activity
      </>
    ),
  },
];

export default function ScanFilm() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawn = useRef(-1);
  const [stage, setStage] = useState(0);

  const draw = useCallback(() => {
    const el = track.current;
    const c = canvas.current;
    if (!el || !c || !c.clientWidth) return;
    const { top, height } = el.getBoundingClientRect();
    const stage = c.closest<HTMLElement>("[data-stage]")!;
    const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0;
    const progress = Math.min(1, Math.max(0, (pinnedAt - top) / (height - stage.offsetHeight)));
    setStage(Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length)));

    const want = Math.round(progress * (COUNT - 1));
    const before = loadedFrom(frames.current, want, -1, COUNT);
    const after = loadedFrom(frames.current, want, 1, COUNT);
    const i =
      before < 0 || (after >= 0 && after - want < want - before) ? after : before;
    const img = frames.current[i];
    if (!img) return;

    // Never more pixels than the frame has.
    const w = Math.min(
      img.naturalWidth,
      Math.round(c.clientWidth * window.devicePixelRatio),
    );
    if (i === drawn.current && w === c.width) return;
    if (w !== c.width) {
      c.width = w;
      c.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
    }
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    drawn.current = i;
  }, []);

  // Watches the canvas, which reduced motion hides, so the frames are never fetched then.
  const { frames, failed } = useFrames(canvas, COUNT, frameSrc, draw);

  useEffect(() => {
    let raf = 0;
    const queue = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        draw();
      });
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    queue();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [draw]);

  return (
    <figure
      ref={track}
      className={`${styles.bleed} ${styles.scan}`}
      data-static={failed || undefined}
    >
      <div className={styles.scanStage} data-stage>
        <div className={styles.scanView}>
          <div className={styles.scanFrame}>
            {/* Shown until the first frame is drawn. With no frames at all, the hero still. */}
            <img
              src={failed ? "/anyderm/film/hero.webp" : frameSrc(0)}
              loading="lazy"
              alt="The robot arm moves a shrouded camera, held square to the skin, over a sleeping woman's face. Fine lines trace where it has scanned. The glow at the rim is first white, then cross-polarized, then violet."
            />
            <canvas ref={canvas} aria-hidden />
          </div>
        </div>
        <div>
          <ul className={styles.scanCaptions}>
            {STAGES.map(({ name, sees }, i) => (
              <li key={name} data-on={i === stage || undefined}>
                {/* One still per light, shown only under reduced motion. */}
                <img
                  src={frameSrc(Math.round(((i + 0.5) / STAGES.length) * COUNT))}
                  loading="lazy"
                  alt={`The robot arm lights a resting face for the ${name} image.`}
                />
                <strong>{name}</strong>
                <span>{sees}</span>
              </li>
            ))}
          </ul>
          <p className={`${styles.note} ${styles.scanNote}`}>
            Computer rendering, not footage of a working device. The lights are shown one after another for clarity.
          </p>
        </div>
      </div>
    </figure>
  );
}
