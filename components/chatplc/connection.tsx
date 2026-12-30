"use client";

import Image from "next/image";
import {useEffect, useRef, useState} from "react";
import {usePrefersReducedMotion} from "@/lib/use-media-query";
import type {createConnectionRenderer} from "./connection-renderer";
import thumbnail from "./device-thumbnail.webp";

type ConnectionRenderer = Awaited<ReturnType<typeof createConnectionRenderer>>;

export function ChatPLCConnection({active}: {active: boolean}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const [renderer, setRenderer] = useState<ConnectionRenderer>();
  const [ready, setReady] = useState(false);

  // Keep the WebGL scene between tab changes, but only draw the active tab.
  useEffect(() => {
    const canvas = canvasRef.current!;
    let disposed = false;
    let scene: ConnectionRenderer = null;

    const fail = () => {
      if (!disposed) setRenderer(null);
    };
    const load = async () => {
      const {createConnectionRenderer} = await import("./connection-renderer");
      if (disposed) return;
      scene = await createConnectionRenderer(canvas);
      if (disposed) scene?.dispose();
      else setRenderer(scene);
    };
    void load().catch(fail);
    canvas.addEventListener("webglcontextlost", fail);
    return () => {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", fail);
      scene?.dispose();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !renderer || !active) return;
    let frame = 0;
    const start = performance.now();
    let lastPose = -1;

    const render = (now: number) => {
      // Hold the opening view, then stop once the cable is plugged in.
      const elapsed = (now - start) / 1000;
      const pose = reduceMotion ? 4.5 : Math.min(4.5, Math.max(1.35, elapsed));
      if (pose !== lastPose) {
        renderer.draw(pose);
        if (lastPose === -1) setReady(true);
        lastPose = pose;
      }
      if (pose < 4.5) frame = requestAnimationFrame(render);
    };

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      renderer.resize(canvas.clientWidth, canvas.clientHeight);
      lastPose = -1;
      frame = requestAnimationFrame(render);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active, renderer, reduceMotion]);

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-200 ${active && (ready || renderer === null) ? "opacity-100" : "opacity-0"}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
      {renderer === null && (
        <Image src={thumbnail} alt="" fill sizes="(max-width: 1024px) 100vw, 976px" className="object-contain" />
      )}
    </div>
  );
}
