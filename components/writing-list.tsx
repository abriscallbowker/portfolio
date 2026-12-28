"use client";

import {useWritingFilter} from "@/components/writing-filter";
import {appearPop, hoverSpring, snappySpring} from "@/lib/motion";
import {formatListDate} from "@/lib/dates";
import type {WritingListItem} from "@/lib/writing";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import Link from "next/link";

const MotionLink = motion.create(Link);

const textVariants = {
  rest: {opacity: 1},
  hover: {opacity: 0.6},
};

const itemEnter = {scale: 0.5, opacity: 0};
const itemShown = {scale: 1, opacity: 1};

function WritingListItem({
  post,
}: {
  post: WritingListItem;
}) {
  return (
    <MotionLink
      href={`/writing/${post.slug}`}
      prefetch={false}
      scroll={false}
      className="flex items-center px-4 py-2"
      initial="rest"
      animate="rest"
      whileHover="hover"
      transition={hoverSpring}
    >
      <motion.div className="flex flex-col gap-2" variants={textVariants}>
        <span className="text-body-md font-medium text-ink">{post.title}</span>
        <span className="text-body-sm text-subdued">
          {formatListDate(post.publishedAt)}
        </span>
      </motion.div>
    </MotionLink>
  );
}

export function WritingList({
  posts,
  filterable = false,
}: {
  posts: WritingListItem[];
  filterable?: boolean;
}) {
  const {category} = useWritingFilter();
  const reduceMotion = useReducedMotion();
  const visible =
    filterable && category !== "all"
      ? posts.filter((post) => post.category === category)
      : posts;

  if (!filterable) {
    if (visible.length === 0) return null;

    return (
      <ul className="flex w-full flex-col gap-6">
        {visible.map((post) => (
          <li key={post.slug}>
            <WritingListItem post={post} />
          </li>
        ))}
      </ul>
    );
  }

  const instant = Boolean(reduceMotion);
  const itemTransition = instant
    ? {duration: 0}
    : {
        layout: snappySpring,
        scale: appearPop,
        opacity: appearPop,
      };

  return (
    <motion.ul
      className="relative flex w-full flex-col gap-6"
      layout
      transition={instant ? {duration: 0} : snappySpring}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {visible.length === 0 ? (
          <motion.li
            key="empty"
            layout
            initial={instant ? false : itemEnter}
            animate={itemShown}
            exit={itemEnter}
            transition={itemTransition}
            className="origin-center"
          >
            <p className="px-4 text-body-md text-subdued">
              Nothing in this category yet.
            </p>
          </motion.li>
        ) : (
          visible.map((post) => (
            <motion.li
              key={post.slug}
              layout
              initial={instant ? false : itemEnter}
              animate={itemShown}
              exit={itemEnter}
              transition={itemTransition}
              className="origin-center"
            >
              <WritingListItem post={post} />
            </motion.li>
          ))
        )}
      </AnimatePresence>
    </motion.ul>
  );
}
