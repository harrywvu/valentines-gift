import { useRef, useState } from "react";
import { useFogSwipe } from "./useFogSwipe";
import styles from "../styles/act2.module.css";
import WALLPAPER_URL from "../../assets/WALLPAPER.png";

type FogSwipeSceneProps = {
  onComplete: () => void;
};

export function FogSwipeScene({ onComplete }: FogSwipeSceneProps) {
  const fog = useFogSwipe({ onComplete });
  const wallpaperCandidatesRef = useRef<string[]>([
    WALLPAPER_URL,
    "/WALLPAPER.png",
    "/assets/WALLPAPER.png",
  ]);
  const wallpaperIndexRef = useRef(0);
  const [wallpaperSrc, setWallpaperSrc] = useState(WALLPAPER_URL);

  const onWallpaperError = () => {
    if (wallpaperIndexRef.current >= wallpaperCandidatesRef.current.length - 1) {
      return;
    }
    wallpaperIndexRef.current += 1;
    const next = wallpaperCandidatesRef.current[wallpaperIndexRef.current];
    const bust = `${next}${next.includes("?") ? "&" : "?"}v=${Date.now()}`;
    setWallpaperSrc(bust);
  };

  return (
    <section className={styles.scene}>
      <p className={styles.topCopy}>wipe the fog, my love.</p>

      <div
        ref={fog.frameRef}
        className={`${styles.phoneFrame} ${fog.isDissolving ? styles.phoneSettling : ""}`}
        style={{ ["--reveal" as string]: String(fog.reveal) }}
      >
        <div className={styles.wallpaper}>
          <img
            className={styles.wallpaperImage}
            src={wallpaperSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            onError={onWallpaperError}
          />
        </div>

        <canvas
          ref={fog.fogCanvasRef}
          className={`${styles.fogCanvas} ${fog.isDissolving ? styles.fogDissolve : ""}`}
          onPointerDown={fog.onPointerDown}
          onPointerMove={fog.onPointerMove}
          onPointerUp={fog.onPointerUp}
          onPointerCancel={fog.onPointerCancel}
          aria-label="Swipe to clear fog"
          role="img"
        />

        <div className={`${styles.hint} ${fog.hasFirstStroke ? styles.hintHidden : ""}`}>use your finger.</div>

        <div className={`${styles.petalLayer} ${fog.petalBurst ? styles.petalLayerActive : ""}`} aria-hidden="true">
          {fog.petals.map((petal) => (
            <span
              key={`${petal.left}-${petal.delay}`}
              className={styles.petal}
              style={{ left: `${petal.left}%`, animationDelay: `${petal.delay}ms` }}
            />
          ))}
        </div>

        <div className={`${styles.microcopy} ${fog.showMicrocopy ? styles.microcopyActive : ""}`}>there it is.</div>
      </div>

      <button
        type="button"
        className={`${styles.skipButton} ${fog.showSkip ? styles.skipButtonVisible : ""}`}
        onClick={fog.forceComplete}
      >
        skip
      </button>
    </section>
  );
}
