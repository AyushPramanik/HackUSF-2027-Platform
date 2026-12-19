"use client";

import { useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTRAIT_QUERY, ROUTES, STOPS, type Layout, type StopId } from "./route";
import styles from "./TreasureMap.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

const SAMPLES = 600;

/** Trail, ship and waypoint markers, laid over whatever map halves are passed as children. */
export default function MapJourney({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const ship = useRef<HTMLDivElement>(null);
  const goTo = useRef<(id: StopId) => void>(() => {});
  const [reached, setReached] = useState<StopId[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Re-runs, after undoing everything, whenever one of these queries flips
      mm.add(
        { any: "all", portrait: PORTRAIT_QUERY, reduced: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { portrait, reduced } = context.conditions as Record<string, boolean>;
          if (reduced) {
            setReached(STOPS.map((s) => s.id));
            goTo.current = (id) => document.getElementById(id)?.scrollIntoView();
            return;
          }
          return sail(portrait ? "portrait" : "landscape");
        },
      );

      function sail(layout: Layout) {
        const { width, height, stops } = ROUTES[layout];
        const mapEl = map.current!,
          shipEl = ship.current!;
        const shipArt = shipEl.querySelector("svg")!;
        const route = mapEl.querySelector<SVGPathElement>(`#route-${layout}`)!;
        const total = route.getTotalLength();
        const points = Array.from({ length: SAMPLES + 1 }, (_, i) =>
          route.getPointAtLength((total * i) / SAMPLES),
        );
        const rawRoute = MotionPathPlugin.getRawPath(route);
        MotionPathPlugin.cacheRawPathMeasurements(rawRoute);

        // Where each stop sits along the route, 0 to 1
        const fractions = STOPS.map(({ id }) => {
          const [x, y] = stops[id];
          const gaps = points.map((p) => Math.hypot(p.x - x, p.y - y));
          return { id, at: gaps.indexOf(Math.min(...gaps)) / SAMPLES };
        });

        // DrawSVG measures in viewBox units, MotionPath in screen pixels. They disagree once the
        // viewBox is stretched, so this table converts one to the other and keeps the ship on the trail head.
        let scaleX = 1,
          scaleY = 1,
          travelled: number[] = [];
        const measure = () => {
          scaleX = mapEl.clientWidth / width;
          scaleY = mapEl.clientHeight / height;
          let sum = 0;
          const lengths = points.map((p, i) =>
            i
              ? (sum += Math.hypot(
                  (p.x - points[i - 1].x) * scaleX,
                  (p.y - points[i - 1].y) * scaleY,
                ))
              : 0,
          );
          travelled = lengths.map((l) => l / sum);
        };
        const alongTrail = (p: number) => {
          if (p <= 0) return 0;
          if (p >= 1) return 1;
          const i = Math.floor(p * SAMPLES);
          return gsap.utils.interpolate(travelled[i], travelled[i + 1], p * SAMPLES - i);
        };

        gsap.set(shipArt, { transformOrigin: "50% 77%" });
        const turn = gsap.quickTo(shipArt, "scaleX", { duration: 0.25 });
        const tilt = gsap.quickTo(shipArt, "rotation", { duration: 0.25 });
        let facing = 1;
        const steer = (progress: number) => {
          const { angle } = MotionPathPlugin.getPositionOnPath(rawRoute, progress, true) as {
            angle: number;
          };
          const dx = Math.cos((angle * Math.PI) / 180) * scaleX;
          const dy = Math.sin((angle * Math.PI) / 180) * scaleY;
          const speed = Math.hypot(dx, dy);
          const next = Math.abs(dx / speed) < 0.05 ? facing : Math.sign(dx); // near-vertical: hold course
          if (next !== facing) turn((facing = next));
          tilt(gsap.utils.clamp(-25, 25, (dy / speed) * 30) * facing);
          shipEl.style.opacity = progress > 0.01 && progress < 0.99 ? "1" : "0";
        };

        const reach = (progress: number) =>
          setReached((prev) => {
            const next = fractions
              .filter((f) => prev.includes(f.id) || progress >= f.at - 0.005)
              .map((f) => f.id);
            return next.length === prev.length ? prev : next; // same array = no re-render
          });

        measure();
        ScrollTrigger.addEventListener("refreshInit", measure);

        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => reach(self.progress),
            onRefresh: (self) => {
              // A resize can restore the motion path without firing its onUpdate.
              steer(self.progress);
              reach(self.progress);
            },
          },
        });
        tl.fromTo(`#reveal-${layout} path`, { drawSVG: "0%" }, { drawSVG: "100%" }, 0).to(
          shipEl,
          {
            motionPath: { path: route, align: route, alignOrigin: [0.5, 0.77] },
            ease: alongTrail,
            onUpdate() {
              steer(this.time());
            },
          },
          0,
        );

        goTo.current = (id) => {
          const { start, end } = tl.scrollTrigger!;
          const at = fractions.find((f) => f.id === id)!.at;
          window.scrollTo({ top: Math.ceil(start + (end - start) * at), behavior: "smooth" });
        };

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", measure);
          shipEl.style.opacity = "";
        };
      }

      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.journey} data-reached={reached.join(" ")}>
      <div ref={map} className={styles.map}>
        {children}

        {(Object.keys(ROUTES) as Layout[]).map((layout) => {
          const { width, height, d } = ROUTES[layout];
          return (
            <svg
              key={layout}
              className={`${styles.trail} ${styles[layout]}`}
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <mask
                id={`reveal-${layout}`}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={width}
                height={height}
              >
                <path d={d} />
              </mask>
              <path id={`route-${layout}`} className={styles.ghost} d={d} />
              <path className={styles.dots} d={d} mask={`url(#reveal-${layout})`} />
            </svg>
          );
        })}

        {STOPS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            data-marker={id}
            className={styles.marker}
            aria-label={`Go to ${label}`}
            onClick={() => goTo.current(id)}
          />
        ))}

        <div ref={ship} className={styles.ship} aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <path d="M6 30h36l-6 9H12z" fill="#4a2a20" />
            <path d="M23 6v24" stroke="#4a2a20" strokeWidth="2" />
            <path d="M24 8c8 3 10 10 10 18H24z" fill="#f6e3c0" stroke="#4a2a20" strokeWidth="1.5" />
            <path d="M22 11c-6 3-8 9-8 15h8z" fill="#f6e3c0" stroke="#4a2a20" strokeWidth="1.5" />
            <path d="M23 6h7l-2 2 2 2h-7" fill="#c0392b" />
          </svg>
        </div>
      </div>
    </div>
  );
}
