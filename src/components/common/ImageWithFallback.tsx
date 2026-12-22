import { useState } from "react";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageWithFallback({ src, alt, className = "" }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return <div className={`grid place-items-center bg-orange-50 text-orange-400 ${className}`}>No image</div>;
  }

  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
