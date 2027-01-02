"use client";

import {motion, useReducedMotion} from "motion/react";

const strokes = [
  {
    d: "M5 94 C26 92 76 9 85 12 C92 15 58 105 79 90",
    duration: 0.52, delay: 0,
  },
  {
    d: "M24 73 Q45 61 95 55",
    duration: 0.18, delay: 0.56,
  },
  {
    d: "M77 91 C102 76 142 9 125 17 C111 23 80 95 104 85 C121 78 141 55 129 56 C119 57 105 90 131 80 Q140 76 149 64 C155 55 156 78 165 77 Q171 77 184 65",
    duration: 0.67, delay: 0.79,
  },
  {
    d: "M170 51 Q155 61 139 84",
    duration: 0.12, delay: 1.49,
  },
  {
    d: "M225 18 Q205 55 195 85",
    duration: 0.2, delay: 1.7,
  },
  {
    d: "M190 39 C185 21 271 -8 252 20 C243 33 216 44 210 45 C249 32 277 49 226 72 C210 79 179 86 185 77 C194 65 243 70 272 56",
    duration: 0.65, delay: 1.94,
  },
  {
    d: "M299 16 Q280 51 267 83",
    duration: 0.2, delay: 2.68,
  },
  {
    d: "M263 37 C259 19 346 -7 326 21 C316 34 290 43 284 44 C325 31 351 49 299 71 C282 78 252 84 258 75 C268 63 319 69 350 53",
    duration: 0.65, delay: 2.92,
  },
  {
    d: "M341 72 l1 -2",
    duration: 0.06, delay: 3.66,
  },
];

export function WritingSignature() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.svg
      role="img"
      aria-label="Alex BB."
      viewBox="0 0 358 108"
      className="mx-auto mt-24 w-82 max-w-full text-ink opacity-25 sm:w-92"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="blank"
      whileInView="signed"
      viewport={{once: true, amount: 0.35}}
    >
      {/* A gap longer than the path keeps the next round dash cap off the far end. */}
      {strokes.map(({d, duration, delay}) => (
        <motion.path
          key={d}
          d={d}
          variants={{
            blank: {pathLength: 0, pathSpacing: 2, opacity: 0},
            signed: {pathLength: 1, pathSpacing: 2, opacity: 1},
          }}
          transition={reduceMotion ? {duration: 0} : {
            duration: duration / 2,
            delay: delay / 2,
            ease: "easeInOut",
            opacity: {duration: 0.015, delay: delay / 2},
          }}
        />
      ))}
    </motion.svg>
  );
}
