import { useEffect, useState } from "react";
import styles from "../styles/flowers.module.css";

type FlowerCardProps = {
  id: string;
  name: string;
  imageSrc: string;
  fallbackImageSrc?: string;
  description: string;
  isActive: boolean;
  onToggle: (id: string) => void;
};

export function FlowerCard({
  id,
  name,
  imageSrc,
  fallbackImageSrc,
  description,
  isActive,
  onToggle,
}: FlowerCardProps) {
  const panelId = `flower-desc-${id}`;
  const [resolvedImageSrc, setResolvedImageSrc] = useState(imageSrc);

  useEffect(() => {
    setResolvedImageSrc(imageSrc);
  }, [imageSrc]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggle(id);
    }
  };

  const onImageError = () => {
    if (fallbackImageSrc && resolvedImageSrc !== fallbackImageSrc) {
      setResolvedImageSrc(fallbackImageSrc);
    }
  };

  return (
    <div className={`${styles.flowerCardWrap} ${isActive ? styles.flowerCardWrapActive : ""}`}>
      <button
        type="button"
        role="button"
        tabIndex={0}
        aria-expanded={isActive}
        aria-controls={panelId}
        className={`${styles.flowerButton} ${isActive ? styles.flowerButtonActive : ""}`}
        onClick={() => onToggle(id)}
        onKeyDown={handleKeyDown}
      >
        <img src={resolvedImageSrc} alt={name} className={styles.flowerImage} onError={onImageError} />
      </button>
      <span className={`${styles.flowerName} ${isActive ? styles.flowerNameActive : ""}`}>{name}</span>

      <div id={panelId} className={`${styles.descriptionPanel} ${isActive ? styles.descriptionPanelOpen : ""}`}>
        <p className={styles.descriptionText}>{description}</p>
      </div>
    </div>
  );
}
