"use client";

import {tabs} from "@/components/page-tabs";
import {usePreviousPathname} from "@/components/route-history";
import {HomeIcon, TabBar} from "@/components/tab-bar";
import {useRouter} from "next/navigation";
import {useEffect, useState, useSyncExternalStore} from "react";
import {createPortal} from "react-dom";

const subscribeToClient = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

type NavControlProps = {
  href: string;
  label: string;
  icon: "info" | "close" | "home";
  position?: "right" | "left";
};

const shortcutForIcon = {
  info: "c",
  close: "Escape",
  home: "h",
} as const;

export function NavControl({
  href: defaultHref,
  label: defaultLabel,
  icon,
}: NavControlProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(subscribeToClient, clientSnapshot, serverSnapshot);
  const previousPathname = usePreviousPathname();
  const previousTab = icon === "home"
    ? tabs.find((tab) => tab.href === previousPathname)
    : undefined;
  const href = previousTab?.href ?? defaultHref;
  const label = previousTab?.label ?? defaultLabel;
  const shortcut = shortcutForIcon[icon];
  const showCommandB =
    mounted && icon === "home" && navigator.platform.startsWith("Mac") && navigator.maxTouchPoints < 2;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, {passive: true});
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey) return;
      const commandB =
        showCommandB && event.metaKey && !event.shiftKey && event.key.toLowerCase() === "b";
      if (event.metaKey && !commandB) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      const pressed =
        shortcut === "Escape" ? event.key === "Escape" : event.key.toLowerCase() === shortcut;
      const returnToPreviousPage =
        icon === "home" && event.key === "Escape" && previousPathname !== null;
      if (returnToPreviousPage) {
        event.preventDefault();
        router.push(previousPathname, {scroll: false});
        return;
      }
      if (!pressed && !commandB) return;

      event.preventDefault();
      router.push(href, {scroll: false});
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [href, icon, previousPathname, router, shortcut, showCommandB]);

  // Keep viewport positioning outside the article and its animation layers.
  // Only the inner link scales; the fixed shell keeps a stable compositor layer.
  if (!mounted) return null;

  return createPortal(
    <div className={scrolled ? "home-button-shell is-scrolled" : "home-button-shell"}>
      <TabBar
        href={href}
        aria-label={label}
        aria-keyshortcuts={showCommandB ? "Meta+B H" : shortcut}
        className="home-button"
      >
        {icon === "info" ? <InfoIcon /> : icon === "close" ? <CloseIcon /> : <HomeIcon />}
      </TabBar>
      {showCommandB && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-full mt-2 text-center font-sans text-sm font-medium leading-none opacity-20"
        >
          ⌘B
        </span>
      )}
    </div>,
    document.body,
  );
}

function InfoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 11.25V16.5M12 8.25V8.26"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
