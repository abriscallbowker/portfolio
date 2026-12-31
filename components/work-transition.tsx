"use client";

import {ViewTransition, type ReactNode} from "react";

export function WorkTransition({part, name, children}: {
  part: "icon" | "company" | "date" | "device" | "subtitle";
  name: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition
      name={`work-${part}-${name.replaceAll(" ", "-")}`}
      default="none"
      share={{
        default: "none",
        "open-work": part === "subtitle" ? "work-subtitle-move" : "work-move",
      }}
    >
      {children}
    </ViewTransition>
  );
}
