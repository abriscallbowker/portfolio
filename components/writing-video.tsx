"use client";

import {useEffect, useRef, useState} from "react";
import {MediaGhost} from "@/components/media-ghost";

type VideoProps = {
  src: string;
  width: number;
  height: number;
  alt?: string;
  loop?: boolean;
};

export function WritingVideo({src, width, height, alt, loop = true}: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.muted = true;
    let inView = false;
    let autoplayBlocked = false;
    let frameId: number | undefined;
    const hasFrameCallback = typeof el.requestVideoFrameCallback === "function";
    const markReady = () => setReady(true);
    const onLoadedData = () => {
      if ((!hasFrameCallback || autoplayBlocked) && el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        markReady();
      }
    };
    const play = () => {
      if (!inView || autoplayBlocked) return;
      void el.play().catch((error) => {
        if (!inView || error.name === "AbortError") return;
        // Low-power mode can block playback. Load a still frame once visible.
        autoplayBlocked = true;
        el.preload = "auto";
        onLoadedData();
      });
    };

    if (hasFrameCallback) frameId = el.requestVideoFrameCallback(markReady);
    onLoadedData();
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) {
        if (el.ended) return;
        if (el.loop) el.currentTime = 0;
        play();
      } else {
        el.pause();
      }
    });
    observer.observe(el);
    el.addEventListener("loadeddata", onLoadedData);
    return () => {
      inView = false;
      observer.disconnect();
      el.pause();
      if (frameId !== undefined) el.cancelVideoFrameCallback(frameId);
      el.removeEventListener("loadeddata", onLoadedData);
    };
  }, [src]);

  return (
    <MediaGhost ready={ready}>
      <video
        ref={ref}
        src={src}
        width={width}
        height={height}
        muted
        loop={loop}
        onEnded={() => setEnded(true)}
        onPlay={() => setEnded(false)}
        playsInline
        controls={false}
        preload="none"
        style={{aspectRatio: `${width} / ${height}`}}
        aria-hidden={alt ? undefined : true}
        aria-label={alt || undefined}
        className="pointer-events-none block h-auto w-full"
      />
      {ended && (
        <button
          type="button"
          aria-label="Replay video"
          onClick={() => void ref.current?.play().catch(() => setEnded(true))}
          className="absolute right-3 bottom-3 grid size-9 cursor-pointer place-items-center rounded-full bg-black/65 text-white shadow-sm hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4v6h6M3.5 10a9 9 0 1 1 .5 7" />
          </svg>
        </button>
      )}
    </MediaGhost>
  );
}
