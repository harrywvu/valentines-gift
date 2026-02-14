import { useEffect, useMemo, useRef, useState } from "react";
import { MemoryModal } from "./MemoryModal";
import { createAct3Controller, type MemoryId } from "./act3Controller";
import { useMusicPlayer } from "./useMusicPlayer";
import { FlowerGallery } from "./FlowerGallery";
import styles from "../styles/act3.module.css";
import wallpaperSrc from "../assets/wallpaper.png";
import song1 from "../assets/1 - Apo Hiking Society - Panalangin.mp3";
import song2 from "../assets/2 - Zack Tabudlo - Habang Buhay.mp3";
import song3 from "../assets/3 - Cup of Joe - Estranghero.mp3";

type Act3SceneProps = {
  onRestart?: () => void;
};

export function Act3Scene({ onRestart }: Act3SceneProps) {
  const controllerRef = useRef(createAct3Controller());
  const [activeMemory, setActiveMemory] = useState<MemoryId | null>(null);
  const [showSignature, setShowSignature] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [showMusicBar, setShowMusicBar] = useState(false);
  const [showMemoryPills, setShowMemoryPills] = useState(false);
  const [showPetals, setShowPetals] = useState(true);
  const [autoPlayed, setAutoPlayed] = useState(false);

  const tracks = useMemo(
    () => [
      { title: "Panalangin", subtitle: "Your favorite song", src: song1 },
      { title: "Habang Buhay", subtitle: "My favorite song", src: song2 },
      { title: "Estranghero", subtitle: "How our story started", src: song3 },
    ],
    [],
  );

  const player = useMusicPlayer({ tracks });

  useEffect(() => {
    console.log("Act 3 mounted");

    const timers = [
      window.setTimeout(() => setShowSignature(true), 700),
      window.setTimeout(() => setShowDownload(true), 1200),
      window.setTimeout(() => setShowMusicBar(true), 1800),
      window.setTimeout(() => setShowMemoryPills(true), 2400),
      window.setTimeout(() => setShowPetals(false), 1200),
    ];

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    controllerRef.current.state.musicPlaying = player.isPlaying;
    controllerRef.current.state.activeTrackIndex = player.activeTrackIndex;
  }, [player.activeTrackIndex, player.isPlaying]);

  useEffect(() => {
    if (!autoPlayed) {
      player.playNow();
      setAutoPlayed(true);
    }
  }, [autoPlayed, player]);

  const downloadWallpaper = () => {
    controllerRef.current.downloadWallpaper();

    const anchor = document.createElement("a");
    anchor.href = wallpaperSrc;
    anchor.download = "for-your-home-screen.png";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const togglePlay = () => {
    controllerRef.current.togglePlay();
    player.togglePlay();
  };

  const nextTrack = () => {
    controllerRef.current.nextTrack();
    player.nextTrack();
  };

  const openMemory = (id: MemoryId) => {
    controllerRef.current.openMemory(id);
    setActiveMemory(id);
  };

  const closeMemory = () => {
    controllerRef.current.closeMemory();
    setActiveMemory(null);
  };

  const renderSpectrum = (samples: number[]) => (
    <div className={styles.spectrumWrap} aria-hidden="true">
      {samples.map((v, idx) => (
        <span key={idx} className={styles.spectrumBar} style={{ height: `${8 + v * 24}px` }} />
      ))}
    </div>
  );

  return (
    <section className={styles.scene}>
      <div className={styles.topOverlay}>
        <div className={styles.downloadWrap}>
          <button
            className={`${styles.downloadButton} ${showDownload ? styles.fadeIn : ""}`}
            onClick={downloadWallpaper}
            aria-label="Save wallpaper"
          >
            save for your home screen
          </button>
        </div>

        {onRestart ? (
          <button className={styles.restartBtn} onClick={onRestart} aria-label="Restart experience">
            restart experience
          </button>
        ) : null}
      </div>

      <div className={styles.wallpaperLayer}>
        <div className={styles.wallpaperFrame}>
          <img className={styles.wallpaperImage} src={wallpaperSrc} alt="" aria-hidden="true" />
        </div>
      </div>

      {showPetals ? (
        <div className={styles.petalLayer} aria-hidden="true">
          <span className={styles.petal} />
          <span className={styles.petal} />
          <span className={styles.petal} />
          <span className={styles.petal} />
          <span className={styles.petal} />
          <span className={styles.petal} />
        </div>
      ) : null}

      <div className={styles.bottomStack}>
        <p className={`${styles.signatureText} ${showSignature ? styles.fadeIn : ""}`}>painted by hand. built for you.</p>

        <div className={`${styles.memoryPills} ${showMemoryPills ? styles.fadeIn : ""}`}>
          <button className={styles.memoryPill} onClick={() => openMemory("first")}>first</button>
          <button className={styles.memoryPill} onClick={() => openMemory("hard")}>hard days</button>
          <button className={styles.memoryPill} onClick={() => openMemory("home")}>home</button>
        </div>

        <div className={`${styles.musicBar} ${showMusicBar ? styles.fadeIn : ""}`}>
          <span className={styles.musicLabel}>our frequency</span>
          <div className={styles.musicMain}>
            <div className={styles.trackMeta}>
              <span className={styles.trackTitle}>{player.activeTrack.title}</span>
              <span className={styles.trackSubtitle}>{player.activeTrack.subtitle}</span>
            </div>
            <button className={styles.iconButton} onClick={togglePlay} aria-label="Play or pause">
              {player.isPlaying ? (
                <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1.2" />
                  <rect x="14" y="5" width="4" height="14" rx="1.2" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
                  <path d="M8 5.5v13l10-6.5z" />
                </svg>
              )}
            </button>
            {renderSpectrum(player.spectrum)}
            <button className={styles.iconButton} onClick={nextTrack} aria-label="Next track">
              <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
                <path d="M6 5.5v13l9-6.5z" />
                <rect x="17" y="5.5" width="2" height="13" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.flowerOverlay}>
        <FlowerGallery visible={showMemoryPills} />
      </div>

      {activeMemory ? <MemoryModal memoryId={activeMemory} onClose={closeMemory} /> : null}
    </section>
  );
}

