import {useCallback, useSyncExternalStore} from "react";

// Match the server markup during hydration, then read the live preference
// before painting client-side layout changes.
export function useMediaQuery(query: string) {
  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export function useWorkModal() {
  return useMediaQuery("(width < 1200px)");
}
