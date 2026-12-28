"use client";

import {useEffect, useRef, useState} from "react";
import {MediaGhost} from "@/components/media-ghost";

type VideoProps = {
  src: string;
  width: number;
  height: number;
  alt?: string;
};

export function WritingVideo({src, width, height, alt}: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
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
        el.currentTime = 0;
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
        loop
        playsInline
        controls={false}
        preload="none"
        style={{aspectRatio: `${width} / ${height}`}}
        aria-hidden={alt ? undefined : true}
        aria-label={alt || undefined}
        className="pointer-events-none block h-auto w-full"
      />
    </MediaGhost>
  );
}
