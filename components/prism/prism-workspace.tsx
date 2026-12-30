"use client";

import {
  ArrowPathRoundedSquareIcon,
  ArrowUpIcon,
  ChatBubbleOvalLeftIcon,
  CheckIcon,
  Cog6ToothIcon,
  DocumentChartBarIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  Squares2X2Icon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import {
  ChatBubbleOvalLeftIcon as ActiveAgent,
  UsersIcon as ActiveTeam,
  Cog6ToothIcon as ActiveSettings,
  ArrowPathRoundedSquareIcon as ActiveWorkflow,
} from "@heroicons/react/24/solid";
import { LuCommand as Command } from "react-icons/lu";
import { useEffect, useId, useRef, useState } from "react";

import PrismDataFeeds from "./prism-data-feeds";
import type { PrismScreen } from "../work-showcase";
import PrismLogo from "./prism-logo";
import PrismTeam from "./prism-team";
import PrismWorkflow from "./prism-workflow";
import styles from "./prism-workspace.module.css";

const summary =
  "While you were away, I checked the latest scrap imagery and yard inventory and created heat #3152669 for Rebar (13–19 mm) Low Q. The proposed mix uses 3 baskets at $337.13/t.";

const descriptions = {
  agent:
    "Prism’s Smart Summary showing a proposed steel heat and a suggested heat report",
  team: "Prism explains an overnight flow drop to the Caster 2 team",
  workflow: "Daily charge plan workflow from scheduled trigger to Prism chat",
  feeds: "Data Feeds settings showing connected enterprise systems and PLCs",
};

function SelectedWorkflowsIcon() {
  const centreMaskId = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <mask id={centreMaskId}>
          <rect x="6.5" y="6.5" width="11" height="11" rx="2.25" fill="white" />
          <path
            d="m4.5 12 3 3m9-6 3 3"
            fill="none"
            stroke="black"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </mask>
      </defs>
      <ActiveWorkflow style={{ width: "100%", height: "100%" }} />
      <rect
        width="24"
        height="24"
        fill="currentColor"
        mask={`url(#${centreMaskId})`}
      />
    </svg>
  );
}

function Composer({ screen }: { screen: Exclude<PrismScreen, "feeds"> }) {
  return (
    <div className={styles.composer}>
      {screen === "agent" && (
        <div className={styles.options}>
          <p>
            Should I create the latest heat report for you to review before
            sharing it with the team?
          </p>
          <div>
            No
            <span />
          </div>
          <div>
            Yes
            <span>
              <CheckIcon width={12} />
            </span>
          </div>
        </div>
      )}
      <div className={styles.input}>
        <PlusIcon width={16} />
        {screen === "team" ? "Message team or tag @prism" : "Ask Prism..."}
        <span>
          <ArrowUpIcon width={16} />
        </span>
      </div>
    </div>
  );
}

export default function PrismWorkspace({ screen }: { screen: PrismScreen }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = frame.current;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      const { height } = entry.contentRect;
      if (height) viewport.style.setProperty("--frame-height", String(height));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="h-full" role="img" aria-label={descriptions[screen]}>
      <div
        ref={frame}
        className={styles.frame}
        data-screen={screen}
        inert
      >
        <div className={styles.desktop}>
          <div className={styles.sidebar}>
            <span className={styles.search}>
              <MagnifyingGlassIcon />
            </span>
            <span className={screen === "agent" ? styles.selected : undefined}>
              {screen === "agent" ? (
                <ActiveAgent />
              ) : (
                <ChatBubbleOvalLeftIcon />
              )}
            </span>
            <span
              className={screen === "team" ? styles.selected : styles.unread}
            >
              {screen === "team" ? <ActiveTeam /> : <UsersIcon />}
            </span>
            <span className={styles.unread}>
              <DocumentChartBarIcon />
            </span>
            <span
              className={
                screen === "workflow" ? styles.selected : styles.unread
              }
            >
              {screen === "workflow" ? (
                <SelectedWorkflowsIcon />
              ) : (
                <ArrowPathRoundedSquareIcon />
              )}
            </span>
            <span>
              <Squares2X2Icon />
            </span>
            <span
              className={
                screen === "feeds"
                  ? `${styles.settings} ${styles.selected}`
                  : styles.settings
              }
            >
              {screen === "feeds" ? <ActiveSettings /> : <Cog6ToothIcon />}
            </span>
          </div>
          {screen === "agent" && <AgentHome />}
          {screen === "team" && (
            <PrismTeam>
              <Composer screen={screen} />
            </PrismTeam>
          )}
          {screen === "workflow" && (
            <PrismWorkflow>
              <Composer screen={screen} />
            </PrismWorkflow>
          )}
          {screen === "feeds" && <PrismDataFeeds />}
        </div>
      </div>
    </div>
  );
}

function AgentHome() {
  const home = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  });
  useEffect(() => {
    const viewport = home.current;
    const bubble = message.current;
    if (
      !viewport ||
      !bubble ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const words = Array.from(bubble.querySelectorAll("span"));
      const first = words[0];
      const last = words[words.length - 1];
      const sizes = words.map((word) => ({
        width:
          word.offsetTop > first.offsetTop || word === last
            ? "100%"
            : `${word.offsetLeft + word.offsetWidth - first.offsetLeft + 24}px`,
        height: `${bubble.offsetHeight - (last.offsetTop - word.offsetTop)}px`,
      }));
      bubble.animate([{ width: 0, height: 0 }, ...sizes], {
        delay: 820,
        duration: words.length * 45,
        fill: "backwards",
      });
      words.forEach((word, index) => {
        word.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 820 + 45 * index,
          duration: 80,
          fill: "backwards",
        });
      });
      viewport.dataset.visible = "";
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={home} className={styles.home}>
      <div className={styles.tabs}>
        <span>
          Smart Summary{" "}
          <kbd>
            <Command size={11} />J
          </kbd>
        </span>
        <span>
          Full Chat{" "}
          <kbd>
            <Command size={11} />I
          </kbd>
        </span>
      </div>
      <div className={styles.intro}>
        <PrismLogo />
        <div className={styles.greeting}>{greeting}, Alex</div>
        <div className={styles.updates}>
          <div ref={message} className={styles.bubble}>
            <div>
              {summary
                .split(/(\s+)/)
                .map((word, index) =>
                  index % 2 ? word : <span key={index}>{word}</span>,
                )}
            </div>
          </div>
        </div>
      </div>
      <Composer screen="agent" />
    </div>
  );
}
