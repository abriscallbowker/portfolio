"use client";

import Image, {type StaticImageData} from "next/image";
import {useState} from "react";
import {MediaGhost} from "@/components/media-ghost";

export function WritingImage({
  image,
  alt,
}: {
  image: StaticImageData;
  alt: string;
}) {
  const [readySrc, setReadySrc] = useState<string | null>(null);

  return (
    <MediaGhost ready={readySrc === image.src}>
      <Image
        key={image.src}
        src={image}
        alt={alt}
        className="block h-auto w-full"
        sizes="(min-width: 640px) 608px, calc(100vw - 32px)"
        quality={80}
        onLoad={() => setReadySrc(image.src)}
      />
    </MediaGhost>
  );
}
