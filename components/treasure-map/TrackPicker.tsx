"use client";

import { useState } from "react";
import styles from "./TreasureMap.module.css";

const TRACKS = [
  { name: "Buried Data", topic: "AI / ML" },
  { name: "Ship It", topic: "Web & Mobile" },
  { name: "The Brig", topic: "Cybersecurity" },
  { name: "Open Seas", topic: "Open innovation" },
];

export default function TrackPicker() {
  const [{ index, step }, setView] = useState({ index: 0, step: 0 });
  const go = (by: 1 | -1) =>
    setView((v) => ({ index: (v.index + by + TRACKS.length) % TRACKS.length, step: by }));
  const track = TRACKS[index];

  return (
    <div
      className={`${styles.picker} ${styles.bubble}`}
      role="group"
      aria-labelledby="tracks-title"
    >
      <button
        type="button"
        className={styles.chevron}
        aria-label="Previous track"
        onClick={() => go(-1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 4l-8 8 8 8" />
        </svg>
      </button>
      <div className={styles.trackWindow} aria-live="polite">
        {/* the key remounts the slide, which replays its CSS animation */}
        <div key={track.name} className={styles.track} data-step={step}>
          <b>{track.name}</b>
          <small>{track.topic}</small>
        </div>
      </div>
      <button
        type="button"
        className={styles.chevron}
        aria-label="Next track"
        onClick={() => go(1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 4l8 8-8 8" />
        </svg>
      </button>
    </div>
  );
}
