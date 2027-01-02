"use client";

import {useWorkModal} from "@/lib/use-media-query";
import {ViewTransition, type ReactNode} from "react";

export function WorkTransition({part, name, share = true, children}: {
  part: "company" | "device" | "subtitle";
  name: string;
  share?: boolean;
  children: ReactNode;
}) {
  // The sheet and list coexist, so they can't share transition names.
  // Mobile WebKit can also flash when it composites moving snapshots.
  const modal = useWorkModal();
  if (modal || (typeof CSS !== "undefined" && CSS.supports("-webkit-touch-callout", "none"))) {
    return children;
  }

  return (
    <ViewTransition
      name={`work-${part}-${name.replaceAll(" ", "-")}`}
      default="none"
      share={share ? {
        default: "none",
        "open-work": part === "subtitle" ? "work-subtitle-move" : "work-move",
      } : "none"}
    >
      {children}
    </ViewTransition>
  );
}
