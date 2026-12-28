"use client";

import {AppearFade, AppearPop} from "@/components/appear";
import {Greeting} from "@/components/greeting";
import {useGreetingReveal} from "@/components/greeting-reveal";
import {PageTabs, tabs, useTabDirection} from "@/components/page-tabs";
import {CategoryFilter} from "@/components/writing-filter";
import {hoverSpring, tabSlide} from "@/lib/motion";
import {site} from "@/lib/site";
import {usePrefersReducedMotion} from "@/lib/use-media-query";
import {AnimatePresence, motion} from "motion/react";
import Image from "next/image";
import {usePathname} from "next/navigation";
import {useState} from "react";

// In-flow height so the writing list eases down to reveal the filter.
// Same tabSlide timing as PageFade keeps the two motions in step.
const filterSlideVariants = {
  enter: (direction: number) => ({
    height: 0,
    opacity: 0,
    x: 32 * direction,
    overflow: "hidden",
  }),
  center: {height: "auto", opacity: 1, x: 0, overflow: "visible"},
  exit: (direction: number) => ({
    height: 0,
    opacity: 0,
    x: -32 * direction,
    overflow: "hidden",
  }),
};

export function ProfileIntro({showTabs = false}: {showTabs?: boolean}) {
  const {played, ready} = useGreetingReveal();
  const [skipIntro] = useState(played);
  const reduceMotion = usePrefersReducedMotion();
  const instant = skipIntro || reduceMotion;
  const pathname = usePathname();
  const isWriting = pathname === "/writing";

  const tabIndex = tabs.findIndex((tab) => tab.href === pathname);
  const direction = useTabDirection(tabIndex);

  return (
    <section className="mx-auto flex w-full max-w-[640px] flex-col gap-6 px-4">
      <div className="flex flex-col gap-4">
        <AppearPop className="inline-flex size-14 origin-center" instant={instant}>
          <motion.div
            className="size-14 origin-center"
            whileHover={{scale: 1.02}}
            transition={hoverSpring}
          >
            <Image
              src={site.profileImage}
              alt={site.fullName}
              width={56}
              height={56}
              className="size-14 rounded-full object-cover"
              preload
            />
          </motion.div>
        </AppearPop>
        <Greeting />
      </div>
      {showTabs ? (
        <AppearFade delay={0} visible={ready} instant={skipIntro}>
          <div className="flex flex-col">
            <PageTabs />
            <AnimatePresence initial={false} custom={direction}>
              {isWriting ? (
                <motion.div
                  key="category-filter"
                  custom={direction}
                  variants={filterSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={
                    reduceMotion
                      ? {duration: 0}
                      : isWriting
                        ? tabSlide
                        : // Drop the filter out of flow as soon as we leave
                          // Writing. Animating height closed here shoves the
                          // incoming gallery (and, via Safari scroll
                          // anchoring, the tabs) down for one settle.
                          {...tabSlide, height: {duration: 0}}
                  }
                  className="relative z-30"
                >
                  <div className="pt-4">
                    <CategoryFilter />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </AppearFade>
      ) : null}
    </section>
  );
}
