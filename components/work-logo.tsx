"use client";

import {usePrefersReducedMotion} from "@/lib/use-media-query";
import type {ScreenshotItem} from "@/lib/screenshot-media";
import {AnimatePresence, motion} from "motion/react";
import localFont from "next/font/local";
import Image from "next/image";
import {useEffect, useRef, useState, type RefObject} from "react";
import wordmark from "./chatplc/wordmark.webp";

const praxSans = localFont({src: "./prax-sans.ttf", weight: "400", preload: false});

export function WorkLogo({brand, scrollRef}: {
  brand: NonNullable<ScreenshotItem["closingLogo"]>;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const instant = usePrefersReducedMotion();
  const prism = brand === "Prism";

  useEffect(() => {
    const root = scrollRef.current;
    const target = panel.current;
    if (!root || !target || instant) return;

    // Wait for the centered mark to clear the edge, then reset only once it leaves.
    const observer = new IntersectionObserver((entries) => {
      for (const {intersectionRatio} of entries) {
        if (intersectionRatio >= 0.65) setVisible(true);
        else if (intersectionRatio < 0.35) setVisible(false);
      }
    }, {root, threshold: [0.35, 0.65]});
    observer.observe(target);
    return () => observer.disconnect();
  }, [scrollRef, instant]);

  return (
    <div
      ref={panel}
      role="img"
      aria-label={brand}
      className="grid aspect-[17/10] place-items-center rounded-[20px] bg-inset [container-type:inline-size] md:rounded-[18px]"
    >
      {/* Give the logos their own entrance animations inside the page transition. */}
      <AnimatePresence>
        {prism ? (
          (visible || instant) && <PrismLogo instant={instant} />
        ) : (
          <ChatPLCLogo visible={visible} instant={instant} />
        )}
      </AnimatePresence>
    </div>
  );
}

function ChatPLCLogo({visible, instant}: {visible: boolean; instant: boolean}) {
  const [ready, setReady] = useState(false);
  const play = visible && ready && !instant;
  const show = play || instant;
  const sweepDuration = 0.28;
  const slideAt = sweepDuration + 0.16;
  return (
    <motion.div
      className="flex items-center gap-[2cqw]"
      initial={false}
      animate={{x: show ? "0cqw" : "15cqw"}}
      transition={play ? {delay: slideAt, duration: 0.32, ease: [0.76, 0, 0.24, 1]} : {duration: 0}}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" className="size-[10cqw] fill-black">
        <rect x="34" y="32" width="9" height="37" />
        <rect x="57" y="32" width="9" height="37" />
        <motion.path
          d="M3.86364 47H34V54H0Z M66 47H100L95.3636 54H66Z"
          initial={false}
          animate={{clipPath: show ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)"}}
          transition={{duration: play ? sweepDuration : 0, ease: "linear"}}
        />
      </svg>
      <motion.div
        initial={false}
        animate={{opacity: show ? 1 : 0}}
        transition={play ? {delay: slideAt - 0.04, duration: 0.18, ease: "easeOut"} : {duration: 0}}
      >
        <Image
          src={wordmark}
          alt=""
          unoptimized
          loading="eager"
          onLoad={() => setReady(true)}
          className="w-[28cqw] brightness-0"
        />
      </motion.div>
    </motion.div>
  );
}

// The /prism intro finishes here, before the marketing page moves the logo into its navbar.
const letters = Array.from("Prism");
const fillTransition = {
  delay: 0.32 + (letters.length - 1) * 0.08 + 0.24 + 0.06,
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1],
} as const;

const faces = [
  {
    path: "M160.5 12L309 98.4231L160.5 184.846L12 98.4231L160.5 12Z",
    fill: "#ffffff",
  },
  {
    path: "M160.5 184.846L12 98.4229V246.577L160.5 333V184.846Z",
    fill: "#ffffff",
  },
  {
    path: "M160.5 184.846L309 98.4229V246.577L160.5 333V184.846Z",
    fill: "#2C2C2C",
  },
];

function PrismLogo({instant}: {instant: boolean}) {
  return (
    <div className={`${praxSans.className} flex items-center text-[7cqw] leading-none text-black`}>
      <svg viewBox="0 0 200 200" className="mr-[0.25em] size-[1em]">
        <motion.rect
          width="200" height="200" rx="54" fill="black"
          style={{transformOrigin: "center"}}
          initial={instant ? false : {scale: 0}}
          animate={{scale: 1}}
          transition={fillTransition}
        />
        <g transform="translate(35.6 30.8) scale(0.4)" stroke="black" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round">
          {faces.map(({path, fill}, index) => (
            <motion.path
              key={path}
              d={path}
              fill={fill}
              initial={instant ? false : {pathLength: 0, fillOpacity: 0}}
              animate={{pathLength: 1, fillOpacity: 1}}
              transition={{
                pathLength: {delay: index * 0.07, duration: 0.36, ease: "easeInOut"},
                fillOpacity: fillTransition,
              }}
            />
          ))}
        </g>
      </svg>
      <span>
        {letters.map((letter, index) => (
          <motion.span
            key={letter}
            className="inline-block"
            initial={instant ? false : {opacity: 0, y: "0.2em"}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.32 + index * 0.08, duration: 0.24, ease: "easeOut"}}
          >
            {letter}
          </motion.span>
        ))}
      </span>
    </div>
  );
}
