"use client";

import Link from "next/link";
import {useEffect, useRef, type PointerEvent, type ReactNode} from "react";

export function WorkLink({href, children}: {href: string; children: ReactNode}) {
  const tooltip = useRef<HTMLSpanElement>(null);

  function positionTooltip({pointerType, buttons, clientX, clientY}: PointerEvent) {
    const label = tooltip.current;
    if (!label || pointerType !== "mouse" || buttons !== 0) return;

    const gap = 14;
    const x = clientX + gap + label.offsetWidth > window.innerWidth
      ? clientX - gap - label.offsetWidth
      : clientX + gap;
    const y = clientY + gap + label.offsetHeight > window.innerHeight
      ? clientY - gap - label.offsetHeight
      : clientY + gap;
    label.style.translate = `${x}px ${y}px`;
    label.toggleAttribute("data-open", true);
  }

  function hideTooltip() {
    tooltip.current?.removeAttribute("data-open");
  }

  useEffect(() => {
    window.addEventListener("scroll", hideTooltip, true);
    return () => window.removeEventListener("scroll", hideTooltip, true);
  }, []);

  return (
    <Link
      href={href}
      scroll={false}
      transitionTypes={["open-work"]}
      onPointerDown={hideTooltip}
      onPointerMove={positionTooltip}
      onPointerLeave={hideTooltip}
      onPointerCancel={hideTooltip}
      onNavigate={() => {
        hideTooltip();
        // Stop ongoing scroll motion before the transition captures the list.
        window.scrollTo({top: window.scrollY, behavior: "instant"});
      }}
      className="flex w-full max-w-[330px] flex-col gap-5 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {children}
      <span
        ref={tooltip}
        aria-hidden="true"
        className="work-tooltip pointer-events-none fixed top-0 left-0 z-50 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-background shadow-sm select-none"
      >
        View
      </span>
    </Link>
  );
}
