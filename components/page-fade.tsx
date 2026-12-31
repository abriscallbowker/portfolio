"use client";

import {AppearFade} from "@/components/appear";
import {useGreetingReveal} from "@/components/greeting-reveal";
import {tabs, useTabDirection} from "@/components/page-tabs";
import {usePreviousPathname} from "@/components/route-history";
import {appearFade, tabSlide} from "@/lib/motion";
import {LayoutRouterContext} from "next/dist/shared/lib/app-router-context.shared-runtime";
import {AnimatePresence, motion} from "motion/react";
import {useSelectedLayoutSegment} from "next/navigation";
import {useContext, useState, type ReactNode} from "react";

const tabSlideVariants = {
  enter: (direction: number) => ({opacity: 0, x: 32 * direction}),
  center: {opacity: 1, x: 0},
  // Clear outgoing text quickly before the next tab enters.
  exit: (direction: number) => ({
    opacity: 0,
    x: -32 * direction,
    pointerEvents: "none" as const,
    transition: {duration: 0.12, ease: "easeOut"} as const,
  }),
};

// Keep the gallery stationary while fading between tabs.
const workSlideVariants = {
  enter: {opacity: 0, x: 0},
  center: {opacity: 1, x: 0},
  exit: {
    opacity: 0,
    pointerEvents: "none" as const,
    transition: {duration: 0.1, ease: "easeOut"} as const,
  },
};

function tabIndex(segment: string | null) {
  return tabs.findIndex((tab) => tab.href === `/${segment ?? ""}`);
}

function FrozenRouter({children}: {children: ReactNode}) {
  const context = useContext(LayoutRouterContext);
  const [frozen] = useState(context);

  if (!frozen) return children;

  return (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  );
}

export function SiteEnter({children}: {children: ReactNode}) {
  const {played} = useGreetingReveal();
  const previous = usePreviousPathname();
  // On return from a project only the Work list fades in.
  const [fadeIn] = useState(played && !previous?.startsWith("/work/"));

  return (
    <div className="flex min-h-full flex-col has-[[data-contact]]:min-h-dvh">
      <AppearFade
        delay={0}
        instant={!fadeIn}
        className="flex min-h-full flex-1 flex-col"
      >
        {children}
      </AppearFade>
    </div>
  );
}

export function PageFade({children}: {children: ReactNode}) {
  const {played, ready} = useGreetingReveal();
  const previous = usePreviousPathname();
  const segment = useSelectedLayoutSegment();
  const returningToWork = segment === null && previous?.startsWith("/work/");
  const [skipIntro] = useState(played && !returningToWork);
  const direction = useTabDirection(tabIndex(segment));

  return (
    <motion.div
      className="w-full has-[[data-contact]]:flex has-[[data-contact]]:flex-1 has-[[data-contact]]:flex-col"
      initial={skipIntro ? false : {opacity: 0}}
      animate={{opacity: ready ? 1 : 0}}
      transition={returningToWork ? {...appearFade, duration: 1.7} : appearFade}
      style={{pointerEvents: ready ? undefined : "none"}}
    >
      <div className="relative grid w-full flex-1 grid-cols-1 grid-rows-1 overflow-x-clip [overflow-anchor:none]">
        {/* Finish the exit before mounting the latest requested tab, including
            when navigation changes again during an exit. */}
        <AnimatePresence custom={direction} mode="wait" initial={false}>
          <motion.div
            key={segment ?? "work"}
            className="relative col-start-1 row-start-1 w-full has-[[data-contact]]:flex has-[[data-contact]]:flex-col"
            custom={direction}
            variants={segment === null ? workSlideVariants : tabSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={tabSlide}
          >
            <FrozenRouter>{children}</FrozenRouter>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
