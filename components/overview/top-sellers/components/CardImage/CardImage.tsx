"use client";

import Image from "next/image";

const FALLBACK_IMAGE = "/no-image.svg";

interface CardImageProps {
  src?: string;
  alt: string;
}

export default function CardImage({ alt, src }: CardImageProps) {
  const imgSrc = src || FALLBACK_IMAGE;

  return (
    // Steam header images are 460×215; reserving the ratio avoids layout shift.
    <div className="relative aspect-[460/215] w-full overflow-hidden bg-muted">
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
        className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
      />
    </div>
  );
}
