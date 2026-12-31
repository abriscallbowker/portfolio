import {ViewTransition, type ReactNode} from "react";

export function WorkTransition({part, name, children}: {
  part: "icon" | "company" | "date" | "device" | "heading";
  name: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition
      name={`work-${part}-${name.replaceAll(" ", "-")}`}
      default="none"
      share={{default: "none", "open-work": "work-move"}}
    >
      {children}
    </ViewTransition>
  );
}
