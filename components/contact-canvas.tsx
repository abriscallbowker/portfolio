"use client";

import {useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent} from "react";
import {CanvasTools, inkColors, type Tool} from "./canvas-tools";
import styles from "./contact-canvas.module.css";

type Stroke = {path: string; color: string};
type Point = {x: number; y: number};
type Gesture = {
  pointerId: number;
  tool: Tool;
  start: Point;
  last: Point;
  path: string;
  preview: Stroke[];
};

// Coordinates are relative to the horizontal centre, so the ink stays
// together when the window changes width.
const greeting: Stroke[] = [
  {
    color: inkColors.Blue,
    path: `
      M-78 94 C-73 80 -103 87 -109 100 C-115 114 -75 108 -80 123
      C-85 140 -122 143 -113 130 Q-110 126 -105 125
      M-54 115 C-56 104 -75 117 -73 129 C-71 138 -57 121 -53 111
      C-57 124 -60 140 -42 115
      M-42 111 C-49 140 -32 122 -25 107
      C-28 127 -40 168 -54 157 C-63 149 -32 135 -16 119
      M4 124 C11 102 27 65 17 72 C8 78 5 106 4 124
      C12 109 27 93 23 110 C20 125 25 126 36 109
      M39 101 C36 111 31 130 49 111 M43 88 l1 -2
      M73 93 l0.5 2 M69 112 l0.5 2
      M89 75 C109 86 103 113 82 127
    `,
  },
];

const storageKey = "contact-canvas:v1";
const maxStrokes = 1000;
const maxPathLength = 64_000;
const maxStoredLength = 1_000_000;

function readCanvas() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw || raw.length > maxStoredLength) return;
    const {strokes, tool, color} = JSON.parse(raw);
    if (tool !== "pen" && tool !== "rectangle" && tool !== "eraser") return;
    const palette = Object.values(inkColors);
    if (!palette.includes(color) || !Array.isArray(strokes)) return;
    if (strokes.length > maxStrokes || !strokes.every((s) =>
      typeof s?.path === "string" && s.path.length <= maxPathLength && palette.includes(s.color)
    )) return;

    // Restore the greeting's identity for Reset and the accessible label.
    const ink = strokes.map((s: Stroke) => s.path === greeting[0].path ? greeting[0] : s);
    return {
      strokes: ink.length === 1 && ink[0] === greeting[0] ? greeting : ink,
      tool,
      color,
    };
  } catch {
    // Storage may be blocked or contain invalid JSON.
  }
}

export function ContactCanvas() {
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(inkColors.Blue);
  const [history, setHistory] = useState([greeting]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Stroke[] | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const current = history[index];

  const saved = useMemo(() => JSON.stringify({strokes: current, tool, color}), [current, tool, color]);
  const tooLarge = saved.length > maxStoredLength;
  const [restored, setRestored] = useState(false);
  const initialSave = useRef(true);

  useLayoutEffect(() => {
    if (restored) return;
    const saved = readCanvas();
    if (saved) {
      setHistory([saved.strokes]);
      setTool(saved.tool);
      setColor(saved.color);
    }
    setRestored(true);
  }, [restored]);

  // Save completed edits only. Never overwrite a saved drawing during hydration.
  useEffect(() => {
    if (!restored || tooLarge) return;
    // Leave a rejected drawing untouched until the visitor edits the canvas.
    if (initialSave.current) {
      initialSave.current = false;
      return;
    }
    try {
      localStorage.setItem(storageKey, saved);
    } catch {
      // Keep drawing usable when storage is disabled or full.
    }
  }, [restored, saved, tooLarge]);

  function commit(next: Stroke[]) {
    if (next === current) return;
    setHistory([...history.slice(Math.max(0, index - 49), index + 1), next]);
    setIndex(Math.min(index + 1, 50));
  }

  const undo = index > 0 ? () => setIndex(index - 1) : undefined;
  const redo = index < history.length - 1 ? () => setIndex(index + 1) : undefined;

  function onKeyDown(event: KeyboardEvent) {
    if (gesture.current) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey) {
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo?.();
        else undo?.();
      }
      return;
    }
    if (event.altKey) return;
    if (key === "p" || key === "escape") setTool("pen");
    if (key === "r") setTool("rectangle");
    if (key === "e") setTool("eraser");
  }

  function point(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top};
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current || event.button !== 0) return;
    if (tool !== "eraser" && current.length >= maxStrokes) return;
    event.currentTarget.focus({preventScroll: true});
    event.currentTarget.setPointerCapture(event.pointerId);
    const start = point(event);
    gesture.current = {
      pointerId: event.pointerId, tool, start, last: start,
      path: `M${start.x} ${start.y}`, preview: current,
    };
    draw(event);
  }

  function draw(event: PointerEvent<SVGSVGElement>) {
    const active = gesture.current;
    if (!active || event.pointerId !== active.pointerId) return;
    if (active.tool === "eraser") {
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      const id = hit?.getAttribute("data-stroke");
      if (id == null || !event.currentTarget.contains(hit)) return;
      active.preview = active.preview.filter((_, i) => i !== Number(id));
    } else {
      const {start, last} = active;
      const {x, y} = point(event);
      let path;
      if (active.tool === "rectangle") {
        path = `M${start.x} ${start.y}H${x}V${y}H${start.x}Z`;
      } else {
        const curve = `${active.path}Q${last.x} ${last.y} ${(last.x + x) / 2} ${(last.y + y) / 2}`;
        path = `${curve}L${x} ${y}`;
        if (path.length > maxPathLength) return;
        active.path = curve;
        active.last = {x, y};
      }
      active.preview = [...current, {path, color}];
    }
    setDraft(active.preview);
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    const active = gesture.current;
    if (!active || event.pointerId !== active.pointerId) return;
    if (event.type === "pointerup") commit(active.preview);
    gesture.current = null;
    setDraft(null);
  }

  return (
    <section className={styles.canvas} aria-label="Drawing canvas" onKeyDown={onKeyDown}>
      <svg
        className={styles.surface}
        tabIndex={-1}
        aria-label={(draft ?? current).includes(greeting[0]) ? "Say hi :)" : "Drawing"}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        onPointerDown={start}
        onPointerMove={draw}
        onPointerUp={finish}
        onLostPointerCapture={finish}
        onPointerCancel={finish}
      >
        <g>
          {(draft ?? current).map(({path, color}, i) => (
            <g key={i}>
              <path d={path} stroke={color} />
              <path data-stroke={i} d={path} stroke="transparent" strokeWidth="16" />
            </g>
          ))}
        </g>
      </svg>
      {(tooLarge || current.length >= maxStrokes) && (
        <p role="status" className="pointer-events-none relative text-sm">
          {tooLarge ? "Drawing too large to save. Erase some strokes to save changes."
            : "Stroke limit reached. Erase some strokes to continue."}
        </p>
      )}
      <CanvasTools
        tool={tool}
        color={color}
        onTool={setTool}
        onColor={setColor}
        drawing={draft !== null}
        undo={undo}
        redo={redo}
        reset={current !== greeting ? () => commit(greeting) : undefined}
      />
    </section>
  );
}
