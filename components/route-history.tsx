"use client";

import {useReducedMotion} from "motion/react";
import {usePathname} from "next/navigation";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const RouteHistoryContext = createContext<string | null>(null);

function firstSegment(pathname: string) {
  return pathname.split("/")[1] ?? "";
}

function isArticlePath(pathname: string) {
  const segment = firstSegment(pathname);
  return Boolean(segment) && pathname !== `/${segment}` && pathname !== `/${segment}/`;
}

function ScrollToTop() {
  const pathname = usePathname();
  const previousPathname = usePreviousPathname();
  const reduceMotion = useReducedMotion();
  const isFirstNavigation = useRef(true);

  useLayoutEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    const isWritingDetail =
      firstSegment(pathname) === "writing" && isArticlePath(pathname);

    const returningFromWriting =
      previousPathname?.startsWith("/writing/") &&
      (pathname === "/writing" || pathname === "/");

    if (pathname === "/work" || isWritingDetail || returningFromWriting) {
      isFirstNavigation.current = false;
      const resetScroll = () => {
        const top =
          window.scrollY ||
          document.documentElement.scrollTop ||
          document.body.scrollTop;
        // Calling scrollTo(0) while already at the top makes iOS Safari
        // expand the URL bar and shift the visual viewport.
        if (top <= 0) return;
        window.scrollTo({top: 0, left: 0, behavior: "instant"});
      };
      resetScroll();
      // Reassert after the router applies its own navigation scroll handling.
      const frame = requestAnimationFrame(resetScroll);
      return () => cancelAnimationFrame(frame);
    }

    if (isFirstNavigation.current) {
      isFirstNavigation.current = false;
      return;
    }

    const top =
      window.scrollY ||
      document.documentElement.scrollTop ||
      document.body.scrollTop;
    if (top <= 0) return;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [pathname, previousPathname, reduceMotion]);

  return null;
}

export function RouteHistoryProvider({children}: {children: ReactNode}) {
  const pathname = usePathname();
  const [route, setRoute] = useState<{current: string; previous: string | null}>({
    current: pathname,
    previous: null,
  });

  if (route.current !== pathname) {
    // Keep the original entry point when navigating between articles.
    const articleToArticle =
      isArticlePath(route.current) &&
      isArticlePath(pathname) &&
      firstSegment(route.current) === firstSegment(pathname);
    setRoute({
      current: pathname,
      previous: articleToArticle
        ? route.previous
        : route.current,
    });
  }

  return (
    <RouteHistoryContext.Provider value={route.previous}>
      <ScrollToTop />
      {children}
    </RouteHistoryContext.Provider>
  );
}

/**
 * Pathname of the route the visitor was on before entering the current
 * section, or null on a fresh page load. Consecutive routes sharing a
 * first path segment count as one section, so hopping between articles
 * doesn't shift it.
 */
export function usePreviousPathname() {
  return useContext(RouteHistoryContext);
}
