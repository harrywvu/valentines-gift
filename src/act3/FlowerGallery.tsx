import { useEffect, useMemo, useState } from "react";
import { FlowerCard } from "./FlowerCard";
import styles from "../styles/flowers.module.css";
import lilyPng from "../assets/flowers/lily.png";
import lilyValleyPng from "../assets/flowers/lily-of-the-valley.png";
import tulipPng from "../assets/flowers/tulip.png";
import hydrangeasPng from "../assets/flowers/hydrangeas.png";

type Flower = {
  id: string;
  name: string;
  imageSrc: string;
  fallbackImageSrc?: string;
  description: string;
};

type FlowerGalleryProps = {
  visible: boolean;
};

export function FlowerGallery({ visible }: FlowerGalleryProps) {
  const [activeFlowerId, setActiveFlowerId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 679px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const flowers = useMemo<Flower[]>(
    () => [
      {
        id: "lily",
        name: "lily",
        imageSrc: "/assets/flowers/lily.png",
        fallbackImageSrc: lilyPng,
        description:
          "blooms upright with open petals that face the room. you meet people gently but you never shrink. i feel steadier standing beside you.",
      },
      {
        id: "lily-of-the-valley",
        name: "lily of the valley",
        imageSrc: "/assets/flowers/lily-of-the-valley.png",
        fallbackImageSrc: lilyValleyPng,
        description:
          "small bells hide low and spread quietly through shade. you move softly but you fill every space. being near you slows my thoughts.",
      },
      {
        id: "tulip",
        name: "tulip",
        imageSrc: "/assets/flowers/tulip.png",
        fallbackImageSrc: tulipPng,
        description:
          "closes at night and opens with morning light. you guard your heart but welcome warmth. i learn your timing and stay patient.",
      },
      {
        id: "hydrangeas",
        name: "hydrangeas",
        imageSrc: "/assets/flowers/hydrangeas.png",
        fallbackImageSrc: hydrangeasPng,
        description:
          "petal clusters shift color with the soil around them. you notice everything and adapt without losing yourself. you make difficult places feel livable.",
      },
    ],
    [],
  );

  const toggleFlower = (id: string) => {
    setActiveFlowerId((current) => (current === id ? null : id));
  };

  const activeFlower = flowers.find((f) => f.id === activeFlowerId) || null;

  return (
    <>
      <div className={`${styles.galleryRoot} ${visible ? styles.galleryVisible : ""}`}>
        {flowers.map((flower) => (
          <FlowerCard
            key={flower.id}
            id={flower.id}
            name={flower.name}
            imageSrc={flower.imageSrc}
            fallbackImageSrc={flower.fallbackImageSrc}
            description={isMobile ? "" : flower.description}
            isActive={activeFlowerId === flower.id}
            onToggle={toggleFlower}
          />
        ))}
      </div>

      {isMobile && activeFlower ? (
        <div className={styles.flowerModal} role="dialog" aria-modal="true">
          <div className={styles.flowerModalCard}>
            <p className={styles.flowerModalTitle}>{activeFlower.name}</p>
            <p className={styles.flowerModalCopy}>{activeFlower.description}</p>
            <button className={styles.flowerModalClose} onClick={() => setActiveFlowerId(null)} aria-label="Close flower info">
              close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
