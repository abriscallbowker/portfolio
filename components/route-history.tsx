"use client";

import {useWorkModal} from "@/lib/use-media-query";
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

function RouteScroll() {
  const pathname = usePathname();
  const modal = useWorkModal();
  const workBehindSheet = modal && pathname.startsWith("/work/");
  const previousPathname = usePreviousPathname();
  const reduceMotion = useReducedMotion();
  const isFirstNavigation = useRef(true);
  const workScrollY = useRef(0);

  useLayoutEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    const workHome = pathname === "/";
    const workDetail = pathname.startsWith("/work/");
    const writingDetail = pathname.startsWith("/writing/") && isArticlePath(pathname);
    const returningFromWriting =
      previousPathname?.startsWith("/writing/") && pathname === "/writing";

    if (workHome || workDetail || writingDetail || returningFromWriting) {
      isFirstNavigation.current = false;
      const restoreWork = workHome && previousPathname?.startsWith("/work/");
      const target = restoreWork || workBehindSheet ? workScrollY.current : 0;
      // Settle the destination before the browser captures the shared elements.
      const positionPage = () => {
        if (window.scrollY !== target) {
          window.scrollTo({top: target, left: 0, behavior: "instant"});
        }
      };
      positionPage();
      // History navigation can apply its own scroll position after the commit.
      const frame = requestAnimationFrame(positionPage);

      // Record while the full list is mounted. A shorter project page can
      // clamp the scroll offset before a route change finishes.
      const rememberWork = () => {
        workScrollY.current = window.scrollY;
      };
      if (workHome) {
        rememberWork();
        window.addEventListener("scroll", rememberWork, {passive: true});
      }
      return () => {
        cancelAnimationFrame(frame);
        if (workHome) window.removeEventListener("scroll", rememberWork);
      };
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
  }, [pathname, previousPathname, reduceMotion, workBehindSheet]);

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
      <RouteScroll />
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
