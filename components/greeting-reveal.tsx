"use client";

import {isTabPath} from "@/components/page-tabs";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {usePathname} from "next/navigation";

type GreetingRevealContextValue = {
  played: boolean;
  ready: boolean;
  complete: () => void;
};

const GreetingRevealContext = createContext<GreetingRevealContextValue>({
  played: true,
  ready: true,
  complete: () => {},
});

export function GreetingRevealProvider({children}: {children: ReactNode}) {
  const pathname = usePathname();
  const wasOnSite = useRef(false);
  // Skip the greeting on return even if the visitor opened a project directly.
  const [played, setPlayed] = useState(() => pathname.startsWith("/work/"));
  const [ready, setReady] = useState(played);

  useEffect(() => {
    const onSite = isTabPath(pathname);
    if (wasOnSite.current && !onSite) {
      setPlayed(true);
      setReady(true);
    }
    wasOnSite.current = onSite;
  }, [pathname]);

  const complete = useCallback(() => {
    setPlayed(true);
    setReady(true);
  }, []);

  const value = useMemo(
    () => ({played, ready, complete}),
    [played, ready, complete],
  );

  return (
    <GreetingRevealContext.Provider value={value}>
      {children}
    </GreetingRevealContext.Provider>
  );
}

export function useGreetingReveal() {
  return useContext(GreetingRevealContext);
}
