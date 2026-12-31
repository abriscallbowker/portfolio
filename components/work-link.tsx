"use client";

import Link from "next/link";
import type {ReactNode} from "react";

export function WorkLink({href, children}: {href: string; children: ReactNode}) {
  return (
    <Link
      href={href}
      scroll={false}
      transitionTypes={["open-work"]}
      onNavigate={() => {
        // Stop ongoing scroll motion before the transition captures the list.
        window.scrollTo({top: window.scrollY, behavior: "instant"});
      }}
      className="flex w-full max-w-[330px] flex-col gap-5 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {children}
    </Link>
  );
}
