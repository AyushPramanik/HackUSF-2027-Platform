/** One layout per screen shape. Coordinates are in viewBox units across BOTH halves of the map. */
export const ROUTES = {
  landscape: {
    width: 1366,
    height: 1536,
    d: `M 810 5 C 900 8, 960 15, 985 50 C 1005 90, 1005 150, 975 185
        C 940 225, 880 245, 800 245 C 650 245, 500 215, 380 218
        C 280 222, 170 260, 140 335 C 150 400, 200 480, 330 590
        C 430 670, 560 725, 705 768 C 830 815, 930 870, 970 975
        C 985 1060, 950 1150, 860 1220 C 780 1260, 650 1275, 610 1310
        C 570 1350, 545 1430, 540 1465`,
    stops: { about: [140, 335], tracks: [970, 975] },
  },
  portrait: {
    width: 390,
    height: 1688,
    d: `M 235 6 C 300 6, 340 40, 335 90 C 330 150, 250 160, 190 160
        C 120 160, 60 185, 60 250 C 60 480, 330 640, 320 964
        C 312 1230, 150 1330, 150 1640`,
    stops: { about: [60, 250], tracks: [320, 964] },
  },
} as const;

export type Layout = keyof typeof ROUTES;
export type StopId = "about" | "tracks";
export const STOPS: { id: StopId; label: string }[] = [
  { id: "about", label: "About" },
  { id: "tracks", label: "Tracks" },
];

/** Must match the portrait @media query in TreasureMap.module.css. */
export const PORTRAIT_QUERY = "(max-width: 640px), (max-aspect-ratio: 1/1)";
