"use client";

import {useContext, useState, type ReactNode} from "react";
import {LayoutRouterContext} from "next/dist/shared/lib/app-router-context.shared-runtime";

// Keep the outgoing segment mounted until Motion finishes its exit.
// This context is private to Next.js. Check rapid tab changes after upgrades.
export function FrozenRouter({children}: {children: ReactNode}) {
  const context = useContext(LayoutRouterContext);
  const [frozen] = useState(context);

  if (!frozen) return children;

  return (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  );
}
