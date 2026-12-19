import Image from "next/image";
import MapJourney from "./MapJourney";
import TrackPicker from "./TrackPicker";
import styles from "./TreasureMap.module.css";

/** Decorative art. Position and size live in the CSS module, one class per item. */
function Art({
  name,
  width,
  height,
  className,
}: {
  name: string;
  width: number;
  height: number;
  className: string;
}) {
  return (
    <Image
      src={`/map/${name}.png`}
      alt=""
      width={width}
      height={height}
      loading="eager"
      sizes="(max-width: 640px) 45vw, 17vw"
      className={`${styles.art} ${className}`}
    />
  );
}

const Wave = ({ className }: { className: string }) => (
  <Art name="wave" width={114} height={41} className={className} />
);

/** On tall screens the paper is cropped to fit, so it is drawn much wider than the viewport. */
const PAPER_SIZES = "(max-aspect-ratio: 1/1) 180vh, 100vw";

export default function TreasureMap() {
  return (
    <MapJourney>
      <section
        id="about"
        data-stop="about"
        aria-labelledby="about-title"
        className={`${styles.half} ${styles.top}`}
      >
        <Image
          src="/map/parchment-top.webp"
          alt=""
          fill
          preload
          sizes={PAPER_SIZES}
          className={styles.parchment}
        />
        <Art name="palm" width={149} height={132} className={styles.palm} />
        <Art name="compass" width={300} height={293} className={styles.compass} />
        <Art name="shark" width={192} height={102} className={styles.shark} />
        <Art name="bottle" width={183} height={161} className={styles.bottle} />
        <Wave className={styles.waveA} />
        <Wave className={styles.waveB} />
        <Wave className={styles.waveC} />

        <div className={`${styles.card} ${styles.about}`}>
          <h2 id="about-title">About</h2>
          <p className={styles.bubble}>
            HackUSF is a 24-hour hackathon where crews of students learn, build and ship something
            new. It&apos;s beginner friendly, free to attend and stocked with mentors, workshops,
            food and swag.
          </p>
        </div>
      </section>

      <section
        id="tracks"
        data-stop="tracks"
        aria-labelledby="tracks-title"
        className={`${styles.half} ${styles.bottom}`}
      >
        <Image
          src="/map/parchment-bottom.webp"
          alt=""
          fill
          sizes={PAPER_SIZES}
          className={styles.parchment}
        />
        <Art name="swords" width={163} height={155} className={styles.swords} />
        <Art name="kraken" width={370} height={300} className={styles.kraken} />
        <Wave className={styles.waveD} />
        <Wave className={styles.waveE} />

        <div className={`${styles.card} ${styles.tracks}`}>
          <h2 id="tracks-title">Tracks</h2>
          <TrackPicker />
        </div>
      </section>
    </MapJourney>
  );
}
