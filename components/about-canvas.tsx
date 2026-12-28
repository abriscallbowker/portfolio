"use client";

import {useCallback, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode} from "react";
import {CanvasLayerMenu, CanvasTools, inkColors, type Tool} from "./canvas-tools";
import styles from "./about-canvas.module.css";

type Layout = [x: number, y: number, angle: number];
export type Placement = {wide: Layout; narrow: Layout};
type Piece = {id: string; content: ReactNode; interactive?: boolean; resizeRatio?: number};
type Item = Placement & Piece;
type Point = {x: number; y: number};
type Position = Point & {width?: number};
type Drawing = {
  id: string;
  color: string;
  path: string;
  box: {left: number; top: number; right: number; bottom: number};
  width: number;
  height: number;
};
type Board = {
  positions: Record<string, Position>;
  drawings: Drawing[];
  layers: string[]; // Back to front, independent of selection and movement.
};
type Gesture = {
  pointerId: number;
  bounds: DOMRect;
  start: Point;
  preview: Board;
} & (
  | {tool: "select"; id: string; rect: DOMRect; resize?: Resize}
  | {tool: "pen" | "rectangle"; drawing: Drawing; last: Point}
  | {tool: "eraser"}
);

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const edges = ["n", "e", "s", "w", "ne", "se", "sw", "nw"] as const;
type Resize = ReturnType<typeof resizeGeometry>;

function resizeGeometry(item: HTMLElement, edge: string, ratio: number) {
  const style = getComputedStyle(item);
  const angle = (parseFloat(style.rotate) || 0) * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const x = edge.includes("e") ? 1 : edge.includes("w") ? -1 : 0;
  const y = (edge.includes("s") ? 1 : edge.includes("n") ? -1 : 0) / ratio;
  return {
    width: parseFloat(style.width),
    min: parseFloat(style.minWidth),
    max: parseFloat(style.maxWidth),
    // Motion of the grabbed point per pixel of width, in canvas coordinates.
    axis: {x: x * cos - y * sin, y: x * sin + y * cos},
    extent: {x: Math.abs(cos) + Math.abs(sin) / ratio, y: Math.abs(sin) + Math.abs(cos) / ratio},
  };
}

function move(board: Board, id: string, bounds: DOMRect, rect: DOMRect, dx: number, dy: number, resize?: Resize) {
  const centerX = rect.left - bounds.left + rect.width / 2;
  const centerY = rect.top - bounds.top + rect.height / 2;
  let {width, height} = rect;
  let pieceWidth = board.positions[id]?.width;
  if (resize) {
    const {axis, extent} = resize;
    const delta = (dx * axis.x + dy * axis.y) / (axis.x ** 2 + axis.y ** 2);
    pieceWidth = clamp(resize.width + delta, resize.min, resize.max);
    const change = pieceWidth - resize.width;
    // Shift the centre by half the growth to anchor the opposite edge or corner.
    dx = axis.x * change / 2;
    dy = axis.y * change / 2;
    width += extent.x * change;
    height += extent.y * change;
  }
  const position: Position = {
    x: clamp(centerX + dx, width / 2, bounds.width - width / 2) / bounds.width,
    y: clamp(centerY + dy, height / 2, bounds.height - height / 2) / bounds.height,
    width: pieceWidth,
  };
  return {...board, positions: {...board.positions, [id]: position}};
}

function erase(board: Board, id: string) {
  const drawings = board.drawings.filter((drawing) => drawing.id !== id);
  if (drawings.length === board.drawings.length) return board;
  const positions = {...board.positions};
  delete positions[id];
  return {drawings, positions, layers: board.layers.filter((layer) => layer !== id)};
}

function extendDrawing(gesture: Gesture & {tool: "pen" | "rectangle"}, point: Point) {
  const {drawing, start, last} = gesture;
  const {x, y} = point;
  const rectangle = gesture.tool === "rectangle";
  const box = rectangle
    ? {left: start.x, right: start.x, top: start.y, bottom: start.y}
    : drawing.box;
  // Join the midpoints with quadratics, keeping the sampled points as controls.
  const path = rectangle
    ? `M${start.x} ${start.y}H${x}V${y}H${start.x}Z`
    : `${drawing.path}Q${last.x} ${last.y} ${(last.x + x) / 2} ${(last.y + y) / 2}`;
  gesture.last = point;
  gesture.drawing = {
    ...drawing,
    path,
    box: {
      left: Math.min(box.left, x),
      right: Math.max(box.right, x),
      top: Math.min(box.top, y),
      bottom: Math.max(box.bottom, y),
    },
  };
  return rectangle ? gesture.drawing : {...gesture.drawing, path: `${path}L${x} ${y}`};
}

function drawingStyle({box, width, height}: Drawing) {
  return {
    "--left": `${(box.left + box.right) * 50 / width}cqw`,
    "--top": `${(box.top + box.bottom) * 50 / height}cqh`,
    width: `${(box.right - box.left + 2) * 100 / width}%`,
    height: `${(box.bottom - box.top + 2) * 100 / height}%`,
  };
}

function Ink({drawing}: {drawing: Drawing}) {
  const {box, path, color} = drawing;
  return (
    <svg
      viewBox={`${box.left - 1} ${box.top - 1} ${box.right - box.left + 2} ${box.bottom - box.top + 2}`}
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full overflow-visible"
      aria-label="Drawing"
      role="img"
    >
      <path d={path} stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d={path} stroke="transparent" strokeWidth="16" vectorEffect="non-scaling-stroke" className={styles.hit} />
    </svg>
  );
}

function placementStyle({wide, narrow}: Placement) {
  return {
    "--x": wide[0], "--y": wide[1], "--angle": `${wide[2]}deg`,
    "--nx": narrow[0], "--ny": narrow[1], "--nangle": `${narrow[2]}deg`,
  };
}

export function AboutCanvas({items}: {items: Item[]}) {
  const surface = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const dragged = useRef(false);
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState(inkColors.Blue);
  const [selected, select] = useState<string | null>(items[0]?.id ?? null);
  const [menu, setMenu] = useState<(Point & {id: string; trigger: HTMLElement}) | null>(null);
  const [initial] = useState<Board>(() => ({
    positions: {}, drawings: [], layers: items.map((item) => item.id),
  }));
  const [history, setHistory] = useState<{past: Board[]; current: Board; future: Board[]}>({
    past: [], current: initial, future: [],
  });
  const [draft, setDraft] = useState<Board | null>(null);
  const {past, current, future} = history;
  const board = draft ?? current;
  const zIndex = useMemo(() => new Map(board.layers.map((id, index) => [id, index])), [board.layers]);

  function commit(next: Board) {
    if (next === current) return;
    setHistory({past: [...past.slice(-49), current], current: next, future: []});
  }

  function undo() {
    if (!past.length || gesture.current) return;
    select(null);
    setHistory({past: past.slice(0, -1), current: past[past.length - 1], future: [current, ...future]});
  }

  function redo() {
    if (!future.length || gesture.current) return;
    select(null);
    setHistory({past: [...past, current], current: future[0], future: future.slice(1)});
  }

  function chooseTool(next: Tool) {
    if (gesture.current) return;
    select(null);
    setTool(next);
  }

  function openLayerMenu(id: string, item: HTMLElement, point?: Point) {
    if (gesture.current) return;
    const rect = item.getBoundingClientRect();
    setTool("select");
    select(id);
    setMenu({
      id,
      trigger: item.querySelector<HTMLElement>("a, button") ?? item,
      x: point?.x ?? rect.left + rect.width / 2,
      y: point?.y ?? rect.top + rect.height / 2,
    });
  }

  const closeLayerMenu = useCallback(() => setMenu(null), []);

  function sendLayer(id: string, to: "back" | "front") {
    const others = current.layers.filter((layer) => layer !== id);
    commit({...current, layers: to === "back" ? [id, ...others] : [...others, id]});
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    dragged.current = false;
    const target = event.target as Element;
    const item = target.closest<HTMLElement>("[data-piece]");
    const id = item?.dataset.piece;
    const bounds = event.currentTarget.getBoundingClientRect();
    const start = {x: event.clientX - bounds.left, y: event.clientY - bounds.top};
    const base = {pointerId: event.pointerId, start, bounds, preview: current};
    select(tool === "select" && id ? id : null);

    if (tool === "select") {
      if (!item || !id) return;
      const edge = target.getAttribute("data-edge");
      const ratio = Number(item.dataset.resizeRatio);
      const resize = edge && ratio ? resizeGeometry(item, edge, ratio) : undefined;
      gesture.current = {...base, tool, id, rect: item.getBoundingClientRect(), resize};
      // Capturing on the link itself preserves native tap and modifier-click behaviour.
      const control = target.closest("a,button,[data-edge]") ?? item;
      control.setPointerCapture(event.pointerId);
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === "eraser") {
      gesture.current = {...base, tool, preview: id ? erase(current, id) : current};
    } else {
      const drawing: Drawing = {
        id: `ink-${event.timeStamp}`, color, width: bounds.width, height: bounds.height,
        path: `M${start.x} ${start.y}l0 0`,
        box: {left: start.x, top: start.y, right: start.x, bottom: start.y},
      };
      const preview = {
        ...current,
        drawings: [...current.drawings, drawing],
        layers: [...current.layers, drawing.id],
      };
      gesture.current = {...base, tool, drawing, last: start, preview};
    }
    setDraft(gesture.current.preview);
  }

  function updateGesture(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const {bounds, start} = active;
    const x = clamp(event.clientX - bounds.left, 0, bounds.width);
    const y = clamp(event.clientY - bounds.top, 0, bounds.height);
    if (active.tool === "select") {
      const dx = x - start.x;
      const dy = y - start.y;
      if (!dragged.current && Math.hypot(dx, dy) < 5) return;
      dragged.current = true;
      active.preview = move(current, active.id, bounds, active.rect, dx, dy, active.resize);
    } else if (active.tool === "eraser") {
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      const id = hit?.closest<HTMLElement>("[data-piece]")?.dataset.piece;
      if (id) active.preview = erase(active.preview, id);
    } else {
      const drawing = extendDrawing(active, {x, y});
      active.preview = {...active.preview, drawings: [...current.drawings, drawing]};
    }
    setDraft(active.preview);
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (event.type === "pointerup") {
      if (active.tool !== "eraser") updateGesture(event);
      commit(active.preview);
    }
    gesture.current = null;
    setDraft(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (gesture.current) return;
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === "z") {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (key === "escape" || key === "v") chooseTool("select");
    if (key === "p") chooseTool("pen");
    if (key === "r") chooseTool("rectangle");
    if (key === "e") chooseTool("eraser");
    if (!selected || !surface.current) return;
    if ((key === "delete" || key === "backspace") && selected.startsWith("ink-")) {
      event.preventDefault();
      surface.current.focus({preventScroll: true});
      commit(erase(current, selected));
      select(null);
      return;
    }
    const item = surface.current.querySelector<HTMLElement>('[data-selected="true"]');
    if (!item) return;
    const step = event.shiftKey ? 10 : 1;
    let dx = key === "arrowleft" ? -step : key === "arrowright" ? step : 0;
    let dy = key === "arrowup" ? -step : key === "arrowdown" ? step : 0;
    let resize: Resize | undefined;
    const ratio = Number(item.dataset.resizeRatio);
    if (ratio && ["+", "=", "-"].includes(key)) {
      resize = resizeGeometry(item, "e", ratio);
      const change = key === "-" ? -16 : 16;
      dx = change * resize.axis.x;
      dy = change * resize.axis.y;
    }
    if (!dx && !dy) return;
    event.preventDefault();
    commit(move(current, selected, surface.current.getBoundingClientRect(), item.getBoundingClientRect(), dx, dy, resize));
  }

  function piece({id, content, interactive, resizeRatio}: Piece, style: object) {
    const ink = id.startsWith("ink-");
    const position = board.positions[id];
    return (
      <div
        key={id}
        data-piece={id}
        data-resize-ratio={resizeRatio}
        data-selected={selected === id}
        className={ink ? styles.ink : styles.item}
        style={{
          ...style,
          ...(position?.width && {width: position.width}),
          zIndex: zIndex.get(id),
          ...(position && {"--left": `${position.x * 100}cqw`, "--top": `${position.y * 100}cqh`}),
        } as CSSProperties}
        tabIndex={interactive ? undefined : 0}
        onContextMenu={(event) => {
          event.preventDefault();
          openLayerMenu(id, event.currentTarget, {x: event.clientX, y: event.clientY});
        }}
        onKeyDown={(event) => {
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            openLayerMenu(id, event.currentTarget);
          }
        }}
        onFocus={(event) => {
          if (!gesture.current && event.target.matches(":focus-visible")) {
            setTool("select");
            select(id);
          }
        }}
      >
        {content}
        {selected === id && <span className={styles.selection} aria-hidden><i /><i /><i /><i /></span>}
        {resizeRatio && edges.map((edge) => (
          <span key={edge} className={styles.edge} data-edge={edge} style={{cursor: `${edge}-resize`}} aria-hidden>
            {selected === id && edge.length === 1 && <i />}
          </span>
        ))}
      </div>
    );
  }

  return (
    <section
      className={`about-canvas ${styles.canvas}`}
      aria-label="Interactive canvas"
      aria-describedby="canvas-help"
      onKeyDown={onKeyDown}
    >
      <p id="canvas-help" className="sr-only">
        Drag items or focus them and use the arrow keys to move.
        Right-click an item or press Shift+F10 to change its layer order.
        Follow links with the arrow beside each label. Resize photos and the video by dragging an edge or pressing + or −.
        Use the tools below to draw. Press Escape to return to selection.
      </p>
      <div
        className={styles.surface}
        ref={surface}
        tabIndex={-1}
        data-tool={tool}
        data-dragging={tool === "select" && !!draft}
        onPointerDown={startGesture}
        onPointerMove={updateGesture}
        onPointerUp={finishGesture}
        onPointerCancel={finishGesture}
        onLostPointerCapture={finishGesture}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (dragged.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {items.map((item) => piece(item, placementStyle(item)))}
        {board.drawings.map((drawing) => piece({id: drawing.id, content: <Ink drawing={drawing} />}, drawingStyle(drawing)))}
      </div>
      {menu && (
        <CanvasLayerMenu
          menu={menu}
          atBack={current.layers[0] === menu.id}
          atFront={current.layers.at(-1) === menu.id}
          onSend={(to) => sendLayer(menu.id, to)}
          onClose={closeLayerMenu}
        />
      )}
      <CanvasTools
        tool={tool}
        color={color}
        onColor={setColor}
        onTool={chooseTool}
        undo={past.length ? undo : undefined}
        redo={future.length ? redo : undefined}
        reset={current === initial ? undefined : () => {
          if (gesture.current) return;
          chooseTool("select");
          commit(initial);
        }}
      />
    </section>
  );
}
