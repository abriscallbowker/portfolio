"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import dynamic from "next/dynamic";
import localFont from "next/font/local";
import { useEffect, useId, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/use-media-query";
import type { ShowcaseBrand } from "@/lib/screenshot-media";
import { ChatPLCConnection } from "./chatplc/connection";
import styles from "./work-showcase.module.css";

const geist = localFont({ src: "../app/fonts/geist-variable.woff2", weight: "100 900", preload: false });
const PrismWorkspace = dynamic(() => import("./prism/prism-workspace"));
const ChatPLCWorkspace = dynamic(() => import("./chatplc/workspace"));

const prismTabs = [
  { label: "Powerful Agent", screen: "agent" },
  { label: "Team Collaboration", screen: "team" },
  { label: "Custom Workflows", screen: "workflow" },
  { label: "Deep Integrations", screen: "feeds" },
] as const;

export type PrismScreen = (typeof prismTabs)[number]["screen"];

const chatPLCTabs = [
  {
    label: "Connect the Device",
    screen: "device",
    description: "An Ethernet cable connects the ChatPLC device to the plant network.",
  },
  {
    label: "Integrate PLC Tags",
    screen: "setup",
    description: "ChatPLC connects to a ControlLogix PLC and displays live values for six cooling system tags.",
  },
  {
    label: "Debug in Seconds",
    screen: "chat",
    description: "ChatPLC traces the ladder logic and explains why cooling failed after the standby pump started.",
  },
] as const;

const tabPreviewWidth = 48;

function revealTab(button: HTMLButtonElement) {
  const row = button.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth) return;

  const padding = parseFloat(getComputedStyle(row).paddingInlineStart);
  const start = button.offsetLeft - padding;
  const end = button.offsetLeft + button.offsetWidth + padding;
  const previousTab = button.previousElementSibling;
  const nextTab = button.nextElementSibling;
  let left = Math.max(row.scrollLeft, end - row.clientWidth);
  if (
    previousTab instanceof HTMLButtonElement &&
    previousTab === row.firstElementChild &&
    row.scrollLeft >= button.offsetLeft
  ) {
    left = Math.max(end - row.clientWidth, button.offsetLeft - tabPreviewWidth);
  } else if (nextTab instanceof HTMLButtonElement && nextTab === row.lastElementChild) {
    left = nextTab.offsetLeft + Math.min(tabPreviewWidth, nextTab.offsetWidth) - row.clientWidth;
  }
  row.scrollTo({ left: Math.max(0, Math.min(start, left)) });
}

export default function WorkShowcase({ brand }: { brand: ShowcaseBrand }) {
  const tabs = brand === "Prism" ? prismTabs : chatPLCTabs;
  const reduceMotion = usePrefersReducedMotion();
  const id = useId();
  const [selected, setSelected] = useState(0);
  const tab = tabs[selected];
  const showcase = useRef<HTMLDivElement>(null);
  const inView = useInView(showcase, { amount: 0.25 });
  const [pageHidden, setPageHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const updateVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const selectedTab = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = selectedTab.current;
    if (!button?.parentElement) return;
    const observer = new ResizeObserver(() => revealTab(button));
    observer.observe(button.parentElement);
    observer.observe(button);
    return () => observer.disconnect();
  }, [selected]);

  return (
    <div
      ref={showcase}
      className={styles.showcase}
      data-paused={!inView || pageHidden}
    >
      <div
        role="tablist"
        aria-label={`Explore ${brand}`}
        className={styles.tabs}
        onKeyDown={(event) => {
          let next: number;
          switch (event.key) {
            case "ArrowLeft":
              next = (selected + tabs.length - 1) % tabs.length;
              break;
            case "ArrowRight":
              next = (selected + 1) % tabs.length;
              break;
            case "Home":
              next = 0;
              break;
            case "End":
              next = tabs.length - 1;
              break;
            default:
              return;
          }
          event.preventDefault();
          setSelected(next);
          event.currentTarget
            .querySelectorAll<HTMLButtonElement>('[role="tab"]')
            [next].focus({ preventScroll: true });
        }}
      >
        {tabs.map(({ label }, index) => (
          <button
            key={label}
            ref={selected === index ? selectedTab : undefined}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`${id}-panel`}
            tabIndex={selected === index ? 0 : -1}
            onClick={(event) => {
              if (selected === index) revealTab(event.currentTarget);
              setSelected(index);
            }}
          >
            {selected === index && !reduceMotion && (
              <span
                aria-hidden="true"
                className={styles.progress}
                style={tab.screen === "chat" ? { animationDuration: "8s" } : undefined}
                onAnimationEnd={() => setSelected((index + 1) % tabs.length)}
              />
            )}
            {brand === "ChatPLC" && <span className="opacity-40">{index + 1}. </span>}
            {label}
          </button>
        ))}
      </div>
      <div
        className={`${styles.panel} ${geist.className}`}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${selected}`}
        tabIndex={0}
      >
        {"description" in tab && <span className="sr-only">{tab.description}</span>}
        {brand === "ChatPLC" && (
          <ChatPLCConnection active={tab.screen === "device" && inView && !pageHidden} />
        )}
        <AnimatePresence initial={false} mode="wait">
          {tab.screen !== "device" && (
            <motion.div
              key={tab.screen}
              className={styles.viewport}
              data-brand={brand}
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(6px)" }}
              transition={{
                duration: reduceMotion ? 0 : 0.18,
                ease: "easeInOut",
              }}
            >
              {tab.screen === "setup" || tab.screen === "chat" ? (
                <ChatPLCWorkspace screen={tab.screen} />
              ) : (
                <PrismWorkspace screen={tab.screen} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
