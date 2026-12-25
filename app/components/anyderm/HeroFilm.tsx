"use client";

import { useEffect, useRef } from "react";
import styles from "./anyderm.module.css";

const FILM = "/anyderm/film";
const PHONE = "(max-width: 640px) and (orientation: portrait)";

export default function HeroFilm() {
  const video = useRef<HTMLVideoElement>(null);

  // Started here rather than with autoplay, so reduced motion never downloads it.
  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true; // React does not render the muted attribute on the server
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);

    // A video picks its source only when it loads, so a turned phone would keep the wrong film.
    const phone = matchMedia(PHONE);
    const swap = () => {
      v.load();
      io.unobserve(v); // observing again reports at once, which starts the film if it is in view
      io.observe(v);
    };
    phone.addEventListener("change", swap);
    return () => {
      io.disconnect();
      phone.removeEventListener("change", swap);
    };
  }, []);

  return (
    <figure className={`${styles.bleed} ${styles.hero}`}>
      {/* The still sits under the video, which is transparent until its first frame. */}
      <picture>
        <source media={PHONE} srcSet={`${FILM}/hero-tall.webp`} />
        <img
          src={`${FILM}/hero.webp`}
          alt="A young woman with acne on her cheek sleeps in bed while a slim robot arm on the headboard holds a shrouded camera close to her forehead."
          fetchPriority="high"
        />
      </picture>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
      >
        <source media={PHONE} src={`${FILM}/hero-tall.mp4`} type="video/mp4" />
        <source src={`${FILM}/hero.mp4`} type="video/mp4" />
      </video>
      <figcaption className={`${styles.note} ${styles.heroNote}`}>
        Computer rendering, not footage of a working device.
      </figcaption>
    </figure>
  );
}
