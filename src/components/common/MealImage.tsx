import { useEffect, useState } from "react";
import { ImageWithFallback } from "@/components/common/ImageWithFallback";
import { getMealImage } from "@/utils/imageStorage";

interface MealImageProps {
  src?: string;
  imageStorageId?: string;
  alt: string;
  className?: string;
}

export function MealImage({
  src = "",
  imageStorageId,
  alt,
  className = "",
}: MealImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;

    setResolvedSrc(src);

    if (!imageStorageId) return;

    getMealImage(imageStorageId)
      .then((blob) => {
        if (!active || !blob) return;

        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch((error) => {
        console.error("Failed to load meal image:", error);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageStorageId, src]);

  return (
    <ImageWithFallback
      key={resolvedSrc}
      src={resolvedSrc}
      alt={alt}
      className={className}
    />
  );
}
