import {
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  PencilIcon,
  StopIcon,
} from "@heroicons/react/24/outline";
import styles from "./contact-canvas.module.css";

export const inkColors = {
  Blue: "#1677fa",
  Black: "#191919",
  Red: "#ec4646",
  Green: "#15966a",
  Violet: "#9351e9",
};

function EraserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m8.5 20-5-5a2 2 0 0 1 0-2.8l9-9a2 2 0 0 1 2.8 0l5.4 5.4a2 2 0 0 1 0 2.8L12.1 20H8.5Zm-1.7-11 8.2 8.1M11 20h10" />
    </svg>
  );
}

const tools = [
  {id: "pen", name: "Pen", key: "P", Icon: PencilIcon},
  {id: "rectangle", name: "Rectangle", key: "R", Icon: StopIcon},
  {id: "eraser", name: "Eraser", key: "E", Icon: EraserIcon},
] as const;

export type Tool = (typeof tools)[number]["id"];

type Props = {
  tool: Tool;
  color: string;
  onColor: (color: string) => void;
  onTool: (tool: Tool) => void;
  drawing: boolean;
  undo?: () => void;
  redo?: () => void;
  reset?: () => void;
};

export function CanvasTools({tool, color, onColor, onTool, drawing, undo, redo, reset}: Props) {
  const actions = [
    {name: "Undo", run: undo, Icon: ArrowUturnLeftIcon, angle: -35, end: 0},
    {name: "Redo", run: redo, Icon: ArrowUturnRightIcon, angle: 35, end: 0},
    {name: "Reset canvas", run: reset, Icon: ArrowPathIcon, angle: 180, end: 360},
  ];

  return (
    <div className={styles.tools} role="group" aria-label="Canvas tools" inert={drawing}>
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
      <span className={styles.divider} inert={!undo && !redo && !reset} />
      {actions.map(({name, run, Icon, angle, end}) => (
        <span key={name} className={styles.action} inert={!run}>
          <button
            type="button"
            title={name}
            aria-label={name}
            disabled={!run}
            onClick={(event) => {
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                event.currentTarget.querySelector("svg")?.animate(
                  [
                    {transform: "scale(1)"},
                    {transform: `scale(.75) rotate(${angle}deg)`, offset: 0.35},
                    {transform: `scale(1) rotate(${end}deg)`},
                  ],
                  {duration: 240, easing: "ease-out"},
                );
              }
              run?.();
            }}
          >
            <Icon />
          </button>
        </span>
      ))}
    </div>
  );
}
