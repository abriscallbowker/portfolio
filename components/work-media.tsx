"use client";

import {MediaGhost} from "@/components/media-ghost";
import {WritingVideo} from "@/components/writing-video";
import {PHONE_ASPECT, type GalleryMedia, type ScreenshotItem} from "@/lib/screenshot-media";
import Image from "next/image";
import {useEffect, useRef, useState, type CSSProperties} from "react";
import {MONITOR_ASPECT, WorkMonitor} from "./work-monitor";
import WorkShowcase from "./work-showcase";
import {WorkLogo} from "./work-logo";

function deviceAspect(item: ScreenshotItem) {
  if (item.type === "monitor") return MONITOR_ASPECT;
  const dimensions = item.image;
  if (dimensions?.width && dimensions.height > 0) {
    return dimensions.width / dimensions.height;
  }
  return item.type === "laptop" ? 16 / 10 : PHONE_ASPECT;
}

export function WorkGallery({item}: {item: ScreenshotItem}) {
  const gallerySizes = "(max-width: 640px) calc(100vw - 32px), 608px";
  return (
    <div className="work-gallery-media flex flex-col gap-4 md:gap-6">
      {item.gallery.map((media, index) => media.type === "showcase" ? (
        <WorkShowcase key={media.brand} brand={media.brand} />
      ) : (
        <WorkGalleryItem
          key={media.type === "image" ? media.src.src : media.src}
          item={item}
          media={media}
          sizes={gallerySizes}
          first={index === 0}
        />
      ))}
      {item.closingLogo && <WorkLogo brand={item.closingLogo} />}
    </div>
  );
}

function WorkGalleryItem({
  item,
  media,
  sizes,
  first,
}: {
  item: ScreenshotItem;
  media: GalleryMedia;
  sizes: string;
  first: boolean;
}) {
  const [ready, setReady] = useState(false);
  const content = media.type === "image" ? (
    <Image
      src={media.src}
      alt={media.alt ?? item.title}
      sizes={sizes}
      loading={first ? "eager" : "lazy"}
      ref={(image) => {
        // A cached image can be complete before the load event fires.
        if (image?.complete && image.naturalWidth) setReady(true);
      }}
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
      className="block h-auto w-full"
    />
  ) : (
    <WritingVideo {...media} />
  );

  const frame = item.type === "monitor" ? (
    <div className="relative aspect-[17/10] bg-inset">
      <div className="absolute top-[7%] left-[6%] w-full" style={{aspectRatio: MONITOR_ASPECT}}>
        <WorkMonitor>{content}</WorkMonitor>
      </div>
    </div>
  ) : content;

  const container = (
    <div className="overflow-hidden rounded-[20px] bg-foreground md:rounded-[18px]">
      {media.type === "image" ? <MediaGhost ready={ready}>{frame}</MediaGhost> : frame}
    </div>
  );

  if (media.type !== "video" || !media.caption) return container;

  return (
    <figure>
      {container}
      <figcaption className="mt-2 text-center text-xs leading-4 text-balance text-subdued">
        {media.caption}
      </figcaption>
    </figure>
  );
}

export function WorkDevice({item, eager = false, detail = false}: {
  item: ScreenshotItem;
  eager?: boolean;
  detail?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!item.hardware) return;
    const host = frame.current?.querySelector<HTMLElement>("[data-hardware]");
    if (!host) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("./chatplc/renderer")
      .then(({createDeviceRenderer}) => cancelled ? null : createDeviceRenderer())
      .then((renderer) => {
        if (cancelled) return renderer?.dispose();
        dispose = renderer?.dispose;
        renderer?.draw(host);
      })
      .catch(() => {
        // The static device poster remains visible without WebGL.
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [item.hardware]);

  const aspect = deviceAspect(item);
  const sizes = item.type === "mobile" ? "220px" : "(max-width: 640px) calc(100vw - 32px), 608px";
  const media = <WorkMedia item={item} sizes={sizes} eager={eager} />;
  return (
    <div
      ref={frame}
      className="mx-auto w-full"
      style={{
        aspectRatio: aspect,
        maxWidth: item.type === "mobile" ? (detail ? 440 : 240) * aspect : undefined,
      }}
    >
      {item.type === "monitor" ? (
        <WorkMonitor hardware={item.hardware} wideBezel={item.wideBezel}>{media}</WorkMonitor>
      ) : (
        <div className="size-full drop-shadow-md">{media}</div>
      )}
    </div>
  );
}

// Images that have finished loading once this session; skipping the blur
// placeholder on remount avoids an LQIP flash every time the Work tab
// is revisited.
const loadedImageSrcs = new Set<string>();

function WorkMedia({
  item,
  sizes,
  eager,
}: {
  item: ScreenshotItem;
  sizes: string;
  eager: boolean;
}) {
  const videoUrl = item.video ?? null;
  const image = item.image;
  const alt = item.alt || item.title;

  if (videoUrl) {
    return <WorkVideo src={videoUrl} alt={alt} poster={image?.src} />;
  }

  if (!image) return null;

  const { src, width, height } = image;
  const monitor = item.type === "monitor";
  const loaded = loadedImageSrcs.has(src);
  // A rectangular placeholder shows through the transparent phone corners.
  const blur = item.type !== "mobile" && Boolean(image.blurDataURL) && !loaded;

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      style={monitor ? {"--screen-aspect": width / height} as CSSProperties : undefined}
      unoptimized={monitor}
      loading={eager || loaded ? "eager" : "lazy"}
      decoding="sync"
      placeholder={blur ? "blur" : "empty"}
      blurDataURL={blur ? image.blurDataURL : undefined}
      sizes={sizes}
      quality={80}
      onLoad={() => loadedImageSrcs.add(src)}
      className="pointer-events-none size-full object-cover"
    />
  );
}

function WorkVideo({
  src,
  alt,
  poster,
}: {
  src: string;
  alt: string;
  poster?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.muted = true;
    const play = () => {
      void el.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) play();
        else el.pause();
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    el.addEventListener("canplay", play);
    return () => {
      observer.disconnect();
      el.removeEventListener("canplay", play);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      controlsList="nodownload nofullscreen noremoteplayback"
      disablePictureInPicture
      preload="metadata"
      aria-label={alt}
      className="pointer-events-none size-full object-cover"
    />
  );
}
