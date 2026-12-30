"use client";

import { useEffect, useRef } from "react";

const hold = 1500;
const interval = hold + 350;
const cycle = 3 * interval;

function prismDots(sides: number) {
  const corners = Array.from({ length: sides }, (_, index) => {
    const angle = (index * 2 * Math.PI) / sides;
    return { x: Math.cos(angle) * 0.79, z: Math.sin(angle) * 0.79 };
  });
  const dots = [];
  for (let column = 0; column < 24; column++) {
    const edge = (column * sides) / 24;
    const start = Math.floor(edge);
    const from = corners[start];
    const to = corners[(start + 1) % sides];
    const x = from.x + (to.x - from.x) * (edge - start);
    const z = from.z + (to.z - from.z) * (edge - start);
    for (let row = 0; row <= 8; row++) {
      dots.push({ x, y: 0.56 * (row / 4 - 1), z });
    }
    for (let ring = 1; ring < 4; ring++) {
      const scale = ring / 4;
      if (Math.floor(column * scale) === Math.floor((column + 1) * scale))
        continue;
      dots.push(
        { x: x * scale, y: 0.56, z: z * scale },
        { x: x * scale, y: -0.56, z: z * scale },
      );
    }
  }
  dots.push({ x: 0, y: 0.56, z: 0 }, { x: 0, y: -0.56, z: 0 });
  return dots;
}

const shapes = [4, 6, 3].map(prismDots);

export default function PrismLogo() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mark = canvas.current;
    const context = mark?.getContext("2d");
    if (!mark || !context) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    let visible = false;

    const draw = (time: number) => {
      const elapsed = reducedMotion.matches ? 0 : time - start;
      const angle = (elapsed / cycle) * 2 * Math.PI;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const phase = (elapsed + hold / 2) % cycle;
      const index = Math.floor(phase / interval);
      const progress = Math.max(
        0,
        ((phase % interval) - hold) / (interval - hold),
      );
      const blend = progress ** 3 * (progress * (progress * 6 - 15) + 10);
      const next = shapes[(index + 1) % shapes.length];

      context.clearRect(0, 0, 80, 80);
      shapes[index].forEach((dot, position) => {
        const target = next[position];
        const horizontal = dot.x + (target.x - dot.x) * blend;
        const depth = dot.z + (target.z - dot.z) * blend;
        const x = horizontal * cosine + depth * sine;
        const z = depth * cosine - horizontal * sine;
        const y = dot.y;
        const distance = (12 - x - y - z) / Math.sqrt(3);
        const fade = Math.min(
          1,
          Math.max(0, ((distance - 0.1) / 19.9 - 0.32) / 0.06),
        );
        context.globalAlpha = 1 - fade * fade * (3 - 2 * fade) * 0.93;
        context.beginPath();
        context.arc(
          40 + (40 * (x - z)) / Math.sqrt(2),
          40 + (40 * (x + z - 2 * y)) / Math.sqrt(6),
          1.48,
          0,
          2 * Math.PI,
        );
        context.fill();
      });
      if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(mark);
    reducedMotion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvas} width={80} height={80} className="size-10" />;
}
