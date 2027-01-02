"use client";

import {usePreviousPathname} from "@/components/route-history";
import {useWorkModal} from "@/lib/use-media-query";
import Link from "next/link";
import {useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode} from "react";

export function WorkLink({href, children}: {href: string; children: ReactNode}) {
  const modal = useWorkModal();
  const previous = usePreviousPathname();
  const link = useRef<HTMLAnchorElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (modal && previous === href && document.activeElement === document.body) {
      link.current?.focus({preventScroll: true});
    }
  }, [href, modal, previous]);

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
      ref={link}
      href={href}
      aria-haspopup={modal ? "dialog" : undefined}
      scroll={false}
      transitionTypes={modal ? undefined : ["open-work"]}
      onPointerDown={hideTooltip}
      onPointerMove={positionTooltip}
      onPointerLeave={hideTooltip}
      onPointerCancel={hideTooltip}
      onNavigate={() => {
        hideTooltip();
        // Stop ongoing scroll motion before the transition captures the list.
        window.scrollTo({top: window.scrollY, behavior: "instant"});
      }}
      className={`flex w-full max-w-[330px] flex-col gap-5 rounded-lg text-center ${
        modal
          ? "outline-none [-webkit-tap-highlight-color:transparent] focus-visible:[&_.work-subtitle]:underline"
          : "focus-visible:outline-2 focus-visible:outline-offset-4"
      }`}
    >
      {children}
      {!modal && (
        <span
          ref={tooltip}
          aria-hidden="true"
          className="work-tooltip pointer-events-none fixed top-0 left-0 z-50 rounded-full px-3 py-1.5 text-xs font-medium text-ink select-none"
        >
          View
        </span>
      )}
    </Link>
  );
}
