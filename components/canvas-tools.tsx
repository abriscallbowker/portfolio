import {
  ArrowPathIcon,
  ArrowUturnDownIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ArrowUturnUpIcon,
  PencilIcon,
  StopIcon,
} from "@heroicons/react/24/outline";
import {useLayoutEffect, useRef} from "react";
import {createPortal} from "react-dom";
import styles from "./about-canvas.module.css";

export const inkColors = {
  Blue: "#1677fa",
  Black: "#191919",
  Red: "#ec4646",
  Green: "#15966a",
  Violet: "#9351e9",
};

function SelectIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.1 3.9a1 1 0 0 1 1.5-1.1l14.8 9.4a1 1 0 0 1-.45 1.85l-6.3.53-3.61 5.87a1 1 0 0 1-1.8-.27Z" />
    </svg>
  );
}

function EraserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m8.5 20-5-5a2 2 0 0 1 0-2.8l9-9a2 2 0 0 1 2.8 0l5.4 5.4a2 2 0 0 1 0 2.8L12.1 20H8.5Zm-1.7-11 8.2 8.1M11 20h10" />
    </svg>
  );
}

const tools = [
  {id: "select", name: "Select", key: "V", Icon: SelectIcon},
  {id: "pen", name: "Pen", key: "P", Icon: PencilIcon},
  {id: "rectangle", name: "Rectangle", key: "R", Icon: StopIcon},
  {id: "eraser", name: "Eraser", key: "E", Icon: EraserIcon},
] as const;

export type Tool = (typeof tools)[number]["id"];

type LayerMenuProps = {
  menu: {x: number; y: number; trigger: HTMLElement};
  atBack: boolean;
  atFront: boolean;
  onSend: (to: "back" | "front") => void;
  onClose: () => void;
};

export function CanvasLayerMenu({menu, atBack, atFront, onSend, onClose}: LayerMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current!;
    const {offsetWidth, offsetHeight} = element;
    const left = menu.x + offsetWidth + 8 > window.innerWidth ? menu.x - offsetWidth : menu.x;
    const top = menu.y + offsetHeight + 8 > window.innerHeight ? menu.y - offsetHeight : menu.y;
    element.style.left = `${Math.max(8, left)}px`;
    element.style.top = `${Math.max(8, top)}px`;
    element.querySelector<HTMLButtonElement>("button:enabled")?.focus({preventScroll: true});

    function dismissOutside(event: PointerEvent) {
      if (!element.contains(event.target as Node)) onClose();
    }
    document.addEventListener("pointerdown", dismissOutside, true);
    window.addEventListener("scroll", onClose);
    window.addEventListener("resize", onClose);
    window.addEventListener("blur", onClose);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside, true);
      window.removeEventListener("scroll", onClose);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("blur", onClose);
    };
  }, [menu, onClose]);

  function finish(to?: "back" | "front") {
    if (to) onSend(to);
    onClose();
    menu.trigger.focus({preventScroll: true});
  }

  // Keep the menu outside the canvas mask, transforms and draggable surface.
  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label="Layer order"
      className={`${styles.layerMenu} text-body-sm`}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape" || event.key === "Tab") {
          if (event.key === "Escape") event.preventDefault();
          finish();
        } else if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled");
          const first = event.key === "Home" || (event.key !== "End" && buttons[0] !== event.target);
          buttons[first ? 0 : buttons.length - 1]?.focus();
        }
      }}
    >
      <button type="button" role="menuitem" tabIndex={-1} disabled={atFront} onClick={() => finish("front")}>
        <ArrowUturnUpIcon /> Send to Front
      </button>
      <button type="button" role="menuitem" tabIndex={-1} disabled={atBack} onClick={() => finish("back")}>
        <ArrowUturnDownIcon /> Send to Back
      </button>
    </div>,
    document.body,
  );
}

type Props = {
  tool: Tool;
  color: string;
  onColor: (color: string) => void;
  onTool: (tool: Tool) => void;
  undo?: () => void;
  redo?: () => void;
  reset?: () => void;
};

export function CanvasTools({tool, color, onColor, onTool, undo, redo, reset}: Props) {
  return (
    <div className={styles.tools} role="group" aria-label="Canvas tools">
      {(tool === "pen" || tool === "rectangle") && (
        <div className={styles.colors} role="group" aria-label="Ink color">
          {Object.entries(inkColors).map(([name, value]) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={value === color}
              style={{color: value}}
              onClick={() => onColor(value)}
            />
          ))}
        </div>
      )}
      {tools.map(({id, name, key, Icon}) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          title={`${name} (${key})`}
          aria-pressed={tool === id}
          onClick={() => onTool(id)}
        >
          <Icon />
        </button>
      ))}
      <span className={styles.divider} />
      <button type="button" title="Undo" aria-label="Undo" disabled={!undo} onClick={undo}>
        <ArrowUturnLeftIcon />
      </button>
      <button type="button" title="Redo" aria-label="Redo" disabled={!redo} onClick={redo}>
        <ArrowUturnRightIcon />
      </button>
      <button type="button" title="Reset canvas" aria-label="Reset canvas" disabled={!reset} onClick={reset}>
        <ArrowPathIcon />
      </button>
    </div>
  );
}
