"use client";

import {ViewTransition, type ReactNode} from "react";

export function WorkTransition({part, name, share = true, children}: {
  part: "company" | "device" | "subtitle";
  name: string;
  share?: boolean;
  children: ReactNode;
}) {
  // Mobile WebKit can flash when it composites the moving snapshots.
  if (typeof CSS !== "undefined" && CSS.supports("-webkit-touch-callout", "none")) {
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
