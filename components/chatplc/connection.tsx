"use client";

import {useEffect, useRef, useState, type ComponentProps} from "react";
import {MediaGhost} from "@/components/media-ghost";
import {WritingVideo} from "@/components/writing-video";
import {usePrefersReducedMotion} from "@/lib/use-media-query";
import type {createConnectionRenderer} from "./connection-renderer";

type ConnectionRenderer = Awaited<ReturnType<typeof createConnectionRenderer>>;

export function ChatPLCConnection(props: ComponentProps<typeof WritingVideo>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || failed) return;
    let disposed = false;
    let renderer: ConnectionRenderer = null;
    let loading = false;
    let visible = false;
    let frame = 0;
    let start = 0;
    let lastPose = -1;

    const fail = () => {
      if (!disposed) setFailed(true);
    };

    const render = (now: number) => {
      if (!renderer || !visible || document.hidden) return;
      if (!start) start = now;
      // Hold on the front and connected views without redrawing static frames.
      const elapsed = ((now - start) / 1000) % 6;
      const pose = reduceMotion ? 4.5 : Math.min(4.5, Math.max(1.35, elapsed));
      if (pose !== lastPose) {
        renderer.draw(pose);
        if (lastPose === -1) setReady(true);
        lastPose = pose;
      }
      if (!reduceMotion) frame = requestAnimationFrame(render);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && renderer) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      renderer?.resize(canvas.clientWidth, canvas.clientHeight);
      lastPose = -1;
      refresh();
    };

    const load = async () => {
      loading = true;
      const {createConnectionRenderer} = await import("./connection-renderer");
      if (disposed) return;
      const result = await createConnectionRenderer(canvas);
      if (disposed) result?.dispose();
      else if (!result) fail();
      else {
        renderer = result;
        resize();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) start = 0;
      if (visible && !loading) void load().catch(fail);
      refresh();
    });
    observer.observe(canvas);
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    document.addEventListener("visibilitychange", refresh);
    canvas.addEventListener("webglcontextlost", fail);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      canvas.removeEventListener("webglcontextlost", fail);
      renderer?.dispose();
    };
  }, [failed, reduceMotion]);

  if (failed) return <WritingVideo {...props} />;

  return (
    <MediaGhost ready={ready}>
      <canvas
        key={reduceMotion ? "still" : "animated"}
        ref={canvasRef}
        role="img"
        aria-label={props.alt}
        className="block aspect-[17/10] w-full bg-[#e7e7e5]"
      />
    </MediaGhost>
  );
}
