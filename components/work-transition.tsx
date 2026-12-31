"use client";

import {ViewTransition, type ReactNode} from "react";

function revealTitleWhenClear({name}: {name: string}) {
  const title = document.querySelector(".work-project-title");
  if (!title) return;

  const bottom = title.getBoundingClientRect().bottom;
  const selector = `::view-transition-group(${name})`;
  let frame = requestAnimationFrame(() => {
    const fade = document.getAnimations().find(
      (animation) => animation instanceof CSSAnimation && animation.animationName === "work-title-in",
    );
    if (!fade?.effect) return;

    // The DOM subtitle is already at its destination. Track the moving snapshot.
    const effect = fade.effect;
    const delay = effect.getTiming().delay ?? 0;
    function checkPosition() {
      const elapsed = fade?.currentTime;
      if (typeof elapsed !== "number" || elapsed >= delay) return;
      const {transform} = getComputedStyle(document.documentElement, selector);
      if (!transform || transform === "none") return;
      if (new DOMMatrixReadOnly(transform).m42 >= bottom) {
        effect.updateTiming({delay: elapsed});
        return;
      }
      frame = requestAnimationFrame(checkPosition);
    }
    checkPosition();
  });

  return () => cancelAnimationFrame(frame);
}

export function WorkTransition({part, name, children}: {
  part: "icon" | "company" | "date" | "device" | "subtitle";
  name: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition
      name={`work-${part}-${name.replaceAll(" ", "-")}`}
      default="none"
      onShare={part === "subtitle" ? revealTitleWhenClear : undefined}
      share={{
        default: "none",
        "open-work": part === "subtitle" ? "work-subtitle-move" : "work-move",
      }}
    >
      {children}
    </ViewTransition>
  );
}
