"use client";

import {WritingVideo} from "@/components/writing-video";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {snappySpring} from "@/lib/motion";
import {useMediaQuery, usePrefersReducedMotion} from "@/lib/use-media-query";
import {
  PHONE_ASPECT,
  type ScreenshotItem,
} from "@/lib/screenshot-media";
import {
  animate,
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
} from "motion/react";
import Image from "next/image";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
const MD_QUERY = "(min-width: 810px)";
const DRAG_CLICK_THRESHOLD = 8;
const SNAP_IDLE_MS = 90;
// Flick momentum: releasing a drag above this speed (px/s) projects the
// track forward before snapping, so one swipe can travel several cards.
const FLICK_MIN_VELOCITY = 300;
// Seconds of release velocity carried into the projected landing point.
const MOMENTUM_PROJECTION = 0.4;
// Only velocity samples this recent count toward the release velocity, so
// a drag that pauses before lifting doesn't inherit stale flick speed.
const VELOCITY_WINDOW_MS = 100;
// Long momentum glides use a softer spring than short snaps so the
// deceleration reads as a scroll settling rather than an elastic yank.
const GLIDE_DISTANCE_THRESHOLD = 320;
const glideSpring = {
  type: "spring",
  stiffness: 130,
  damping: 26,
  mass: 1,
} as const;
const LAPTOP_ASPECT = 16 / 10;
const SLOT_ANGLE = (42 * Math.PI) / 180;
const MAX_THETA = (70 * Math.PI) / 180;
const DEPTH_PAD = 56;
const PHONE_DEPTH_LAYERS = 3;
const LAPTOP_DEPTH_LAYERS = 3;
const DEPTH_LAYER_GAP = 2;
const MIN_CARD_HEIGHT = 140;
const MOBILE_LAPTOP_INSET = 32;
const CAPTION_RESERVE = 128;
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatScreenshotDate(date: ScreenshotItem["date"]) {
  const month = date?.month;
  const year = date?.year;
  if (typeof month !== "number" || typeof year !== "number") return null;
  const label = MONTH_LABELS[month - 1];
  return label ? `${label} ${year}` : null;
}

type LayoutOpts = {
  md: boolean;
  maxHeight: number;
  containerWidth: number;
};

type CardSize = {
  width: number;
  height: number;
};

function idealHeight(md: boolean) {
  return md ? 440 : 240;
}

function cardGap(md: boolean) {
  return md ? 80 : 20;
}

function bottomClearance(md: boolean) {
  return md ? 88 : 24;
}

function mediaAspect(item: ScreenshotItem) {
  const dimensions = item.image;
  if (dimensions?.width && dimensions.height > 0) {
    return dimensions.width / dimensions.height;
  }
  return item.type === "laptop" ? LAPTOP_ASPECT : PHONE_ASPECT;
}

// The carousel caps card height, so phone screenshots are much narrower
// than laptop screenshots even on a wide screen.
function imageSizes(item: ScreenshotItem) {
  const aspect = mediaAspect(item);
  const wide = Math.ceil(idealHeight(true) * aspect);
  const compact = Math.ceil(idealHeight(false) * aspect);
  const mobile = item.type === "laptop"
    ? `min(calc(100vw - ${MOBILE_LAPTOP_INSET}px), ${compact}px)`
    : `${compact}px`;
  return `${MD_QUERY} ${wide}px, ${mobile}`;
}

function itemSize(item: ScreenshotItem, opts: LayoutOpts): CardSize {
  const aspect = mediaAspect(item);
  const heightCap = Math.min(
    idealHeight(opts.md),
    Math.max(MIN_CARD_HEIGHT, opts.maxHeight),
  );

  if (
    !opts.md &&
    item.type === "laptop" &&
    opts.containerWidth > MOBILE_LAPTOP_INSET
  ) {
    const maxWidth = opts.containerWidth - MOBILE_LAPTOP_INSET;
    let width = maxWidth;
    let height = aspect > 0 ? width / aspect : heightCap;
    if (height > heightCap) {
      height = heightCap;
      width = height * aspect;
    }
    return { width, height };
  }

  return { width: heightCap * aspect, height: heightCap };
}

function projectCard(width: number, dx: number, rotRadius: number, flatten: boolean) {
  const theta = Math.max(-MAX_THETA, Math.min(MAX_THETA, dx / rotRadius));
  const rotateY = flatten ? 0 : theta * (180 / Math.PI);
  // Distance travelled past the rotation cap. Beyond the cap the ring
  // compensation freezes (cards keep moving at track speed instead of
  // clumping) while scale and depth keep easing down toward the edge.
  const capDist = MAX_THETA * rotRadius;
  const dist = Math.abs(dx);
  const overDist = Math.max(0, dist - capDist);
  const edgeShrink = 1 / (1 + overDist / 480);
  const scale = flatten
    ? 1
    : (0.45 + 0.55 * Math.cos(theta)) * edgeShrink;
  const translateZ = flatten
    ? 0
    : rotRadius * (Math.cos(theta) - 1) * 0.9 - overDist * 0.3;
  // Project both horizontal edges through the same perspective as CSS.
  // Packing these edges avoids wider devices leaving larger empty gaps.
  const projectEdge = (edge: number) => {
    const localX = edge * scale;
    const z = translateZ - localX * Math.sin(flatten ? 0 : theta);
    return (localX * Math.cos(flatten ? 0 : theta)) / (1 - z / 1000);
  };
  const left = projectEdge(-width / 2);
  const right = projectEdge(width / 2);
  return { dist, rotateY, scale, translateZ, left, right };
}

function wrapX(value: number, setWidth: number) {
  if (setWidth <= 0) return 0;
  const wrapped = value % setWidth;
  return wrapped > 0 ? wrapped - setWidth : wrapped;
}

function layoutSet(items: ScreenshotItem[], gap: number, opts: LayoutOpts) {
  const sizes = items.map((item) => itemSize(item, opts));
  const widths = sizes.map((size) => size.width);
  const starts: number[] = [];
  let cursor = 0;
  for (const width of widths) {
    starts.push(cursor);
    cursor += width + gap;
  }
  return { widths, starts, setWidth: cursor, sizes };
}

// Remember the last desktop card height across remounts so Writing →
// Work doesn't paint one frame at idealHeight (440) then shrink.
let lastMdCardHeight: number | null = null;
// Same idea for mobile laptop cards, whose width (and therefore height)
// depends on a measured container width that is 0 on the first paint.
let lastContainerWidth = 0;

function useCarouselBudget(
  md: boolean,
  enabled: boolean,
  sectionRef: RefObject<HTMLElement | null>,
) {
  const [maxCardHeight, setMaxCardHeight] = useState(() =>
    md && lastMdCardHeight != null ? lastMdCardHeight : idealHeight(md),
  );

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!enabled || !section || !md) return;

    const update = () => {
      // Use document coordinates even before navigation resets the scroll.
      // Visual viewport offsets (scrolling / zoom / browser chrome) must not
      // affect the dimensions of the carousel's layout.
      const viewportBottom = document.documentElement.clientHeight;
      // Measure from the tabs, not the carousel section. The writing
      // filter sits between them and animates height on tab changes, so
      // using the section's current top would bake that leftover space
      // into the card size.
      const anchor = document.querySelector("[data-carousel-anchor]");
      const main = section.closest("main");
      const gap = main
        ? Number.parseFloat(
            getComputedStyle(main).rowGap || getComputedStyle(main).gap,
          ) || 0
        : 0;
      const top = anchor
        ? anchor.getBoundingClientRect().bottom + window.scrollY + gap
        : section.getBoundingClientRect().top + window.scrollY;
      const available =
        viewportBottom - top - CAPTION_RESERVE - bottomClearance(md);
      const next = Math.max(
        MIN_CARD_HEIGHT,
        Math.min(idealHeight(md), available - DEPTH_PAD),
      );
      lastMdCardHeight = next;
      setMaxCardHeight((prev) => (Math.abs(prev - next) < 0.5 ? prev : next));
    };

    update();
    const viewport = window.visualViewport;
    const header = document.querySelector("[data-site-header]");
    const observer = header ? new ResizeObserver(update) : null;
    if (header) observer?.observe(header);
    window.addEventListener("resize", update);
    viewport?.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      viewport?.removeEventListener("resize", update);
    };
  }, [enabled, md, sectionRef]);

  // Mobile is a scrolling layout: reserve a consistent media size instead
  // of squeezing cards into the space remaining below the profile header.
  // This also stays identical on remount with browser chrome expanded or hidden.
  return md ? maxCardHeight : idealHeight(false);
}

function wheelDelta(event: WheelEvent) {
  const line =
    event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
  return (event.deltaX + event.deltaY) * line;
}

const WorkTrack = memo(function WorkTrack({
  loopItems,
  layoutOpts,
  gap,
  reduceMotion,
  trackRef,
  cardRefs,
  onSelect,
}: {
  loopItems: Array<{ item: ScreenshotItem; copy: number }>;
  layoutOpts: LayoutOpts;
  gap: number;
  reduceMotion: boolean;
  trackRef: RefObject<HTMLDivElement | null>;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      ref={trackRef}
      className="flex items-center will-change-transform"
      style={{ gap: `${gap}px` }}
    >
      {loopItems.map(({ item, copy }, loopIndex) => {
        const size = itemSize(item, layoutOpts);

        return (
          <button
            key={`${item.id}-${copy}`}
            type="button"
            data-id={item.id}
            aria-haspopup="dialog"
            aria-label={item.title}
            className="work-card-slot relative shrink-0 cursor-pointer bg-transparent p-0"
            style={{ height: size.height, width: size.width }}
            onBlur={(event) => {
              delete event.currentTarget.dataset.galleryReturn;
            }}
            onClick={(event) => {
              if (event.detail !== 0) return;
              onSelect(item.id);
            }}
          >
            <div
              ref={(el) => {
                cardRefs.current[loopIndex] = el;
                cardRefs.current.length = loopItems.length;
              }}
              data-id={item.id}
              className="work-card size-full"
            >
              <WorkDevice item={item} reduceMotion={reduceMotion} />
            </div>
          </button>
        );
      })}
    </div>
  );
});

export function WorkCarousel({
  items,
  initialActiveId,
}: {
  items: ScreenshotItem[];
  initialActiveId?: string;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const md = useMediaQuery(MD_QUERY);
  const requestedActiveId = items.some((item) => item.id === initialActiveId)
    ? initialActiveId
    : items[0]?.id;
  const [activeId, setActiveId] = useState(requestedActiveId ?? null);
  const [containerWidth, setContainerWidth] = useState(lastContainerWidth);
  const [zoomedItem, setZoomedItem] = useState<ScreenshotItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIdRef = useRef(activeId);
  const reduceMotionRef = useRef(reduceMotion);
  const draggingRef = useRef(false);
  const snappingRef = useRef(false);
  const snapTimerRef = useRef<number | null>(null);
  const snapAnimationRef = useRef<ReturnType<typeof animate> | null>(null);
  const dragMovedRef = useRef(0);
  const pointerRef = useRef<{
    id: number;
    lastX: number;
    startX: number;
    startY: number;
    axis: "pending" | "x" | "ignored";
  } | null>(null);
  const velocitySamplesRef = useRef<Array<{ t: number; x: number }>>([]);
  const copiesRef = useRef(3);
  const itemsRef = useRef(items);
  const initializedRef = useRef(false);
  const zoomedRef = useRef(false);
  const layoutOptsRef = useRef<LayoutOpts>({
    md,
    maxHeight: idealHeight(md),
    containerWidth: 0,
  });

  const maxCardHeight = useCarouselBudget(md, items.length > 0 && !zoomedItem, sectionRef);
  const x = useMotionValue(0);
  const gap = cardGap(md);
  const layoutOpts = useMemo<LayoutOpts>(
    () => ({ md, maxHeight: maxCardHeight, containerWidth }),
    [containerWidth, maxCardHeight, md],
  );
  const layout = useMemo(
    () => layoutSet(items, gap, layoutOpts),
    [gap, items, layoutOpts],
  );
  // Keep the mask fixed while scrolling, even across loop boundaries.
  // On resize, project the opening neighbours again at their new sizes.
  useLayoutEffect(() => {
    const container = containerRef.current;
    const { widths, setWidth } = layout;
    if (!container || !md || !containerWidth || !widths.length) return;

    const index = Math.max(0, items.findIndex((item) => item.id === requestedActiveId));
    const radius = Math.max(220, setWidth / widths.length / SLOT_ANGLE);
    const inset = (side: -1 | 1) => {
      const width = widths[(index + side + widths.length) % widths.length];
      const dx = side * (widths[index] / 2 + gap + width / 2);
      const { left, right } = projectCard(width, dx, radius, reduceMotion);
      // The packed cards have a constant gap. Fade to zero halfway
      // through the gap beyond the first neighbour.
      const reach = widths[index] / 2 + gap + (right - left) + gap / 2;
      return Math.max(0, containerWidth / 2 - reach);
    };
    container.style.setProperty("--fade-left", `${inset(-1)}px`);
    container.style.setProperty("--fade-right", `${inset(1)}px`);
  }, [containerWidth, gap, items, layout, md, reduceMotion, requestedActiveId]);

  const trackHeight = layout.sizes.reduce(
    (max, size) => Math.max(max, size.height),
    MIN_CARD_HEIGHT,
  );
  const active =
    items.find((item) => item.id === activeId) ?? items[0] ?? null;

  const copies = useMemo(() => {
    if (items.length === 0 || containerWidth <= 0) return 3;
    if (layout.setWidth <= 0) return 3;
    return Math.max(3, Math.ceil(containerWidth / layout.setWidth) + 2);
  }, [containerWidth, items.length, layout.setWidth]);

  useLayoutEffect(() => {
    activeIdRef.current = activeId;
    itemsRef.current = items;
    reduceMotionRef.current = reduceMotion;
    copiesRef.current = copies;
    layoutOptsRef.current = layoutOpts;
    zoomedRef.current = zoomedItem !== null;
  }, [activeId, copies, items, layoutOpts, reduceMotion, zoomedItem]);

  const loopItems = useMemo(
    () =>
      Array.from({ length: copies }, (_, copy) =>
        items.map((item) => ({ item, copy })),
      ).flat(),
    [copies, items],
  );

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      lastContainerWidth = el.clientWidth;
      setContainerWidth(el.clientWidth);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    initializedRef.current = false;
  }, [items.length]);

  const applyTransforms = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const viewWidth = container.clientWidth;
    const viewCenter = viewWidth / 2;
    const opts = layoutOptsRef.current;
    const currentGap = cardGap(opts.md);
    const currentItems = itemsRef.current;
    const { setWidth, widths } = layoutSet(currentItems, currentGap, opts);
    const avgStride =
      currentItems.length > 0 ? setWidth / currentItems.length : opts.maxHeight;
    const rotRadius = Math.max(220, avgStride / SLOT_ANGLE);
    const flatten = reduceMotionRef.current;

    // Wrap and paint the track in this same function so the loop offset and
    // per-card 3D never land in different frames (a one-frame blank/jump).
    const origin = setWidth > 0 ? wrapX(x.get(), setWidth) : x.get();
    if (origin !== x.get()) x.set(origin);
    if (trackRef.current) {
      // 2D translate keeps the track from creating a shared 3D scene in
      // Safari (translate3d would make every card share one vanishing point).
      trackRef.current.style.transform = `translateX(${origin}px)`;
    }

    let cursor = origin;
    let closestId = currentItems[0]?.id ?? null;
    let closestParent: HTMLElement | null = null;
    let closestDist = Infinity;

    const projectedCards = cardRefs.current.flatMap((el, index) => {
      if (!el) return [];
      const parent = el.parentElement;
      // Use the same fractional widths as snapping. Rounding each slot with
      // offsetWidth accumulates drift across the repeated sets of cards.
      const width = widths[index % widths.length];
      const itemCenter = cursor + width / 2;
      const dx = itemCenter - viewCenter;
      const projection = projectCard(width, dx, rotRadius, flatten);
      cursor += width + currentGap;
      return [{ el, parent, itemCenter, ...projection, packedCenter: 0 }];
    });

    let previous: (typeof projectedCards)[number] | undefined;
    for (const card of projectedCards) {
      card.packedCenter = previous
        ? previous.packedCenter + previous.right + currentGap - card.left
        : 0;
      previous = card;
    }

    // Interpolate the anchor between the raw track centres. At a snap the
    // selected card stays centred; during a drag the anchor changes smoothly,
    // including when another loop copy enters the viewport.
    let anchorOffset = 0;
    if (projectedCards.length > 0) {
      const afterIndex = projectedCards.findIndex((card) => card.itemCenter >= viewCenter);
      const end = afterIndex < 0 ? projectedCards.length - 1 : afterIndex;
      const start = Math.max(0, end - 1);
      const after = projectedCards[end];
      const before = projectedCards[start];
      const span = after.itemCenter - before.itemCenter;
      const progress = span > 0 ? Math.max(0, Math.min(1, (viewCenter - before.itemCenter) / span)) : 0;
      anchorOffset = before.itemCenter - before.packedCenter
        + progress * ((after.itemCenter - after.packedCenter) - (before.itemCenter - before.packedCenter));
    }

    projectedCards.forEach(({ el, parent, itemCenter, dist, rotateY, scale, translateZ, left, right, packedCenter }) => {
      const visualCenter = packedCenter + anchorOffset;
      const translateX = visualCenter - itemCenter;
      const visualHalf = Math.max(Math.abs(left), Math.abs(right)) + DEPTH_PAD;
      const offscreen =
        visualCenter + visualHalf < 0 || visualCenter - visualHalf > viewWidth;
      const interactive = !offscreen;

      // perspective() is on this transform (not CSS on the <button>) so each
      // card has its own vanishing point. Safari flattens CSS perspective on
      // buttons, which made the right-hand outer cards collapse.
      el.style.transform = flatten
        ? "none"
        : `translateX(${translateX}px) perspective(1000px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      el.style.pointerEvents = interactive ? "auto" : "none";
      // Strictly distance-ordered stacking so outer cards always sit
      // behind inner ones.
      const stack = String(Math.max(0, Math.round(5000 - dist)));
      el.style.zIndex = stack;
      if (parent) {
        parent.style.removeProperty("visibility");
        parent.style.zIndex = stack;
        parent.style.pointerEvents = interactive ? "auto" : "none";
      }

      const id = el.dataset.id ?? null;
      if (id && dist < closestDist) {
        closestDist = dist;
        closestId = id;
        closestParent = parent;
      }

    });

    cardRefs.current.forEach((el) => {
      const parent = el?.parentElement;
      if (!parent) return;
      if (parent === closestParent) {
        parent.setAttribute("aria-current", "true");
        parent.dataset.current = "true";
      } else {
        parent.removeAttribute("aria-current");
        delete parent.dataset.current;
      }
    });

    if (closestId && closestId !== activeIdRef.current) {
      activeIdRef.current = closestId;
      setActiveId(closestId);
    }
  }, [x]);

  useLayoutEffect(() => {
    if (items.length === 0 || containerWidth <= 0) return;
    const { setWidth, widths, starts } = layout;
    if (setWidth <= 0 || widths.length === 0) return;

    if (!zoomedItem && (draggingRef.current || snappingRef.current)) return;

    // The gallery measures the original card for its entrance. Settle the
    // track underneath it before paint, using the same centre as a resize.
    // applyTransforms wraps the position to the correct loop copy.
    const id = zoomedItem?.id ?? (initializedRef.current ? activeIdRef.current : requestedActiveId);
    initializedRef.current = true;
    const index = Math.max(0, items.findIndex((item) => item.id === id));
    x.set(containerWidth / 2 - starts[index] - widths[index] / 2);
    applyTransforms();
  }, [
    applyTransforms,
    containerWidth,
    items,
    layout,
    requestedActiveId,
    x,
    zoomedItem,
  ]);

  useAnimationFrame(() => {
    if (zoomedRef.current || itemsRef.current.length === 0) return;
    applyTransforms();
  });

  const animateSnap = useCallback(
    (target: number, velocity = 0) => {
      const from = x.get();
      if (!Number.isFinite(target) || Math.abs(target - from) < 1) return;

      snapAnimationRef.current?.stop();
      snappingRef.current = true;
      const spring =
        Math.abs(target - from) > GLIDE_DISTANCE_THRESHOLD
          ? glideSpring
          : snappySpring;
      const animation = animate(from, target, {
        ...spring,
        velocity,
        onUpdate: (latest) => {
          x.set(latest);
          applyTransforms();
        },
      });
      snapAnimationRef.current = animation;
      void animation.then(() => {
        if (snapAnimationRef.current !== animation) return;
        // Deliberately no wrap or style writes here: this promise callback
        // is a microtask that lands after the frame loop has rendered, so a
        // wrapped x plus direct style writes would paint one frame with the
        // new card transforms but the old track transform (a visible flash
        // whenever the loop wraps on settle). applyTransforms wraps inside
        // the frame loop instead, keeping both in the same paint.
        snappingRef.current = false;
        snapAnimationRef.current = null;
      });
    },
    [applyTransforms, x],
  );

  const snapToClosest = useCallback(
    (velocity = 0) => {
      const container = containerRef.current;
      if (!container || itemsRef.current.length === 0) return;

      const viewCenter = container.clientWidth / 2;
      const opts = layoutOptsRef.current;
      const currentGap = cardGap(opts.md);
      // Project the release velocity forward so a flick lands several cards
      // away instead of snapping back to whatever is currently centered.
      // Carry is capped at one full loop of the set.
      const { setWidth, widths } = layoutSet(itemsRef.current, currentGap, opts);
      const rawCarry = velocity * MOMENTUM_PROJECTION;
      const carry =
        setWidth > 0
          ? Math.max(-setWidth, Math.min(setWidth, rawCarry))
          : rawCarry;
      const origin = x.get() + carry;
      let cursor = origin;
      let bestTarget = origin;
      let bestDist = Infinity;

      cardRefs.current.forEach((el, index) => {
        if (!el) return;
        const width = widths[index % widths.length];
        const dx = cursor + width / 2 - viewCenter;
        const dist = Math.abs(dx);
        if (dist < bestDist) {
          bestDist = dist;
          bestTarget = origin - dx;
        }
        cursor += width + currentGap;
      });

      animateSnap(bestTarget, velocity);
    },
    [animateSnap, x],
  );

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current !== null)
      window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      snapToClosest();
    }, SNAP_IDLE_MS);
  }, [snapToClosest]);

  const interruptSnap = useCallback(() => {
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    snapAnimationRef.current?.stop();
    snapAnimationRef.current = null;
    snappingRef.current = false;
  }, []);

  useEffect(() => {
    let galleryDelta = 0;
    let lastDecay = -Infinity;
    const onWheel = (event: WheelEvent) => {
      if (zoomedRef.current) {
        galleryDelta = event.deltaMode === 0 ? event.deltaY : 0;
        lastDecay = event.timeStamp;
        return;
      }
      // Only suppress fading vertical trackpad momentum from the gallery.
      // Repeated equal deltas mustn't keep extending the guard indefinitely.
      if (
        event.timeStamp - lastDecay < SNAP_IDLE_MS &&
        event.deltaMode === 0 &&
        Math.abs(event.deltaY) > Math.abs(event.deltaX) &&
        event.deltaY * galleryDelta > 0 &&
        Math.abs(event.deltaY) <= Math.abs(galleryDelta)
      ) {
        if (event.deltaY !== galleryDelta) lastDecay = event.timeStamp;
        galleryDelta = event.deltaY;
        event.preventDefault();
        return;
      }
      galleryDelta = 0;
      // Let mobile vertical wheel gestures scroll the page without
      // driving the carousel.
      if (
        !layoutOptsRef.current.md &&
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ) {
        return;
      }
      event.preventDefault();
      interruptSnap();
      const delta = layoutOptsRef.current.md
        ? wheelDelta(event)
        : event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1);
      x.set(x.get() - delta);
      applyTransforms();
      scheduleSnap();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (snapTimerRef.current !== null)
        window.clearTimeout(snapTimerRef.current);
      snapAnimationRef.current?.stop();
    };
  }, [applyTransforms, interruptSnap, scheduleSnap, x]);

  const snapTo = useCallback(
    (indexInSet: number) => {
      const container = containerRef.current;
      if (!container) return;
      const opts = layoutOptsRef.current;
      const { starts, widths, setWidth } = layoutSet(
        itemsRef.current,
        cardGap(opts.md),
        opts,
      );
      const current = x.get();
      const viewCenter = container.clientWidth / 2;
      let best = current;
      let bestDist = Infinity;

      for (let copy = 0; copy < copiesRef.current; copy += 1) {
        const itemCenter =
          copy * setWidth + starts[indexInSet] + widths[indexInSet] / 2;
        const target = viewCenter - itemCenter;
        const dist = Math.abs(target - current);
        if (dist < bestDist) {
          bestDist = dist;
          best = target;
        }
      }

      animateSnap(best);
    },
    [animateSnap, x],
  );

  const onSelect = useCallback(
    (id: string) => {
      if (id === activeIdRef.current) {
        const item =
          itemsRef.current.find((entry) => entry.id === id) ?? null;
        if (item?.image || item?.video) {
          // Keyboard activation can bypass pointerdown, and a wheel event
          // between pointerdown and pointerup can queue another snap.
          interruptSnap();
          setZoomedItem(item);
        }
        return;
      }

      const index = itemsRef.current.findIndex((item) => item.id === id);
      if (index >= 0) snapTo(index);
    },
    [interruptSnap, snapTo],
  );

  const closeZoom = useCallback(() => {
    setZoomedItem(null);
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (zoomedRef.current || !event.isPrimary || event.button !== 0) return;
    interruptSnap();
    draggingRef.current = false;
    dragMovedRef.current = 0;
    pointerRef.current = {
      id: event.pointerId,
      lastX: event.clientX,
      startX: event.clientX,
      startY: event.clientY,
      axis: layoutOptsRef.current.md ? "x" : "pending",
    };
    velocitySamplesRef.current = [
      { t: performance.now(), x: event.clientX },
    ];
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.axis === "ignored") return;

    const dx = event.clientX - pointer.lastX;
    pointer.lastX = event.clientX;

    if (pointer.axis === "pending") {
      const totalDx = event.clientX - pointer.startX;
      const totalDy = event.clientY - pointer.startY;
      if (Math.hypot(totalDx, totalDy) <= DRAG_CLICK_THRESHOLD) return;
      if (Math.abs(totalDy) >= Math.abs(totalDx)) {
        pointer.axis = "ignored";
        return;
      }
      pointer.axis = "x";
    }

    dragMovedRef.current += Math.abs(dx);
    const now = performance.now();
    const samples = velocitySamplesRef.current;
    samples.push({ t: now, x: event.clientX });
    while (samples.length > 1 && now - samples[0].t > VELOCITY_WINDOW_MS) {
      samples.shift();
    }
    if (!draggingRef.current && dragMovedRef.current > DRAG_CLICK_THRESHOLD) {
      draggingRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (draggingRef.current) {
      x.set(x.get() + dx);
      applyTransforms();
    }
  };

  const releaseVelocity = () => {
    const now = performance.now();
    const samples = velocitySamplesRef.current.filter(
      (sample) => now - sample.t <= VELOCITY_WINDOW_MS,
    );
    velocitySamplesRef.current = [];
    if (samples.length < 2) return 0;
    const first = samples[0];
    const last = samples[samples.length - 1];
    const dt = last.t - first.t;
    if (dt <= 0) return 0;
    return ((last.x - first.x) / dt) * 1000;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const ignored = pointer.axis === "ignored";
    const dragged = draggingRef.current;
    pointerRef.current = null;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (ignored) {
      velocitySamplesRef.current = [];
      return;
    }
    if (event.type === "pointercancel") {
      velocitySamplesRef.current = [];
      if (dragged) scheduleSnap();
      return;
    }
    if (dragged) {
      const velocity = releaseVelocity();
      if (Math.abs(velocity) >= FLICK_MIN_VELOCITY) {
        // Glide straight into the momentum snap; the idle timer is only for
        // wheel bursts and slow releases.
        snapToClosest(velocity);
      } else {
        scheduleSnap();
      }
      return;
    }

    const target = (event.target as HTMLElement | null)?.closest("[data-id]");
    const id = target?.getAttribute("data-id");
    if (id) onSelect(id);
  };

  if (items.length === 0) {
    return (
      <p className="site-column px-4 text-body-md text-subdued">
        No screenshots yet.
      </p>
    );
  }

  return (
    <>
      <section
        ref={sectionRef}
        className="flex w-full flex-col items-center"
        aria-label="Work"
        data-gallery-open={zoomedItem ? "" : undefined}
      >
      <div
        className="work-carousel relative mx-auto w-full cursor-grab select-none active:cursor-grabbing"
        style={{
          height: trackHeight + DEPTH_PAD,
          touchAction: md ? "none" : "pan-y",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          ref={containerRef}
          className="work-viewport relative flex h-full items-center overflow-x-clip"
        >
          <WorkTrack
            loopItems={loopItems}
            layoutOpts={layoutOpts}
            gap={gap}
            reduceMotion={reduceMotion}
            trackRef={trackRef}
            cardRefs={cardRefs}
            onSelect={onSelect}
          />
        </div>
      </div>

      <div className="site-column w-full px-4 pt-6" aria-live="polite">
        {/* Discard any outgoing caption when the gallery opens, and return
            to the selected caption without replaying its entrance. */}
        <AnimatePresence mode="wait" initial={false} key={zoomedItem ? "gallery" : "carousel"}>
          {active ? (
            <motion.div
              data-work-caption=""
              key={active.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={snappySpring}
            >
              <WorkCaption item={active} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      </section>
      {zoomedItem && (
        <WorkGallery
          sectionRef={sectionRef}
          item={zoomedItem}
          onClose={closeZoom}
          reduceMotion={reduceMotion}
        />
      )}
    </>
  );
}

function WorkGallery({
  item,
  onClose,
  reduceMotion,
  sectionRef,
}: {
  item: ScreenshotItem;
  onClose: () => void;
  reduceMotion: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const scroller = scrollRef.current!;
    const section = sectionRef.current;
    const cover = section?.querySelector<HTMLElement>("[aria-current=true] .work-card");
    const caption = section?.querySelector<HTMLElement>("[data-work-caption]");
    // Save the page position before pinning the body or moving focus.
    const {scrollX, scrollY} = window;
    const root = document.documentElement;
    root.style.setProperty("--work-scrollbar-width", `${window.innerWidth - root.clientWidth}px`);
    root.style.setProperty("--work-page-top", `${-scrollY}px`);
    root.dataset.workLocked = "";
    dialog.showModal();

    // Scale the panel separately so both elements can travel in viewport
    // coordinates, even when the carousel image is wider than the panel.
    const animations: Animation[] = [];
    if (!reduceMotion) {
      const timing = {duration: 460, easing: "cubic-bezier(.22, 1, .36, 1)"};
      const initialScale = 0.88;
      const panel = panelRef.current!.animate(
        [{transform: `scale(${initialScale})`, opacity: 0}, {transform: "scale(1)", opacity: 1}],
        timing,
      );
      animations.push(panel);
      // Shared easing makes this offset track panel growth, even on tall screens.
      const close = closeRef.current!;
      const inset = Math.min(close.offsetTop, dialog.clientWidth - close.offsetLeft - close.offsetWidth);
      const initialGap = Math.max(dialog.clientWidth, dialog.clientHeight) * (1 - initialScale) / 2;
      const revealAt = Math.max(0, 1 - inset / initialGap);
      animations.push(close.animate(
        [
          {transform: "scale(0)"},
          {transform: "scale(0)", offset: revealAt},
          {transform: "scale(1)"},
        ],
        timing,
      ));
      scroller.dataset.entering = "";
      panel.onfinish = () => {
        delete scroller.dataset.entering;
      };

      function moveFrom(source: HTMLElement | null | undefined, target: HTMLElement) {
        if (!source) return;
        const from = source.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        if (!to.width) return;
        const x = from.left + from.width / 2 - to.left - to.width / 2;
        const y = from.top + from.height / 2 - to.top - to.height / 2;
        const scale = target === heroRef.current ? from.width / to.width : 1;
        animations.push(target.animate(
          [{transform: `translate(${x}px, ${y}px) scale(${scale})`}, {transform: "none"}],
          timing,
        ));
      }
      moveFrom(cover, heroRef.current!);
      moveFrom(caption, captionRef.current!);
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      delete scroller.dataset.entering;
      // Stop any remaining gallery momentum before returning focus.
      scroller.scrollTo({top: scroller.scrollTop, behavior: "instant"});
      dialog.close();
      // Settling across the loop boundary can change which copy is centred.
      const card = section?.querySelector<HTMLButtonElement>("[aria-current=true]");
      if (card) {
        card.dataset.galleryReturn = "";
        card.focus({preventScroll: true});
      }

      delete root.dataset.workLocked;
      root.style.removeProperty("--work-page-top");
      root.style.removeProperty("--work-scrollbar-width");
      if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
        window.scrollTo({left: scrollX, top: scrollY, behavior: "instant"});
      }
    };
  }, [reduceMotion, sectionRef]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="work-title"
      aria-describedby={item.description ? "work-description" : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="work-gallery fixed inset-0 m-auto h-[90dvh] max-h-none w-[calc(100%-1.5rem)] max-w-[688px] overflow-visible rounded-[28px] bg-transparent text-ink backdrop:bg-background/95 md:backdrop:bg-transparent md:backdrop:backdrop-blur-sm"
    >
      <div
        ref={panelRef}
        aria-hidden="true"
        className="work-gallery-panel absolute inset-0 rounded-[inherit] border border-border bg-background shadow-[0_24px_80px_rgb(0_0_0/0.14),0_4px_16px_rgb(0_0_0/0.05)]"
      />
      <button
        ref={closeRef}
        type="button"
        aria-label="Close gallery"
        className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-foreground text-ink shadow-sm ring-1 ring-border hover:bg-inset focus:outline-hidden focus-visible:ring-ink/25"
        onClick={onClose}
      >
        <XMarkIcon className="size-5" />
      </button>
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="Project gallery"
        className="relative h-full overflow-y-auto overscroll-contain rounded-[inherit] px-4 pt-14 pb-4 [scrollbar-width:none] md:px-6 md:pb-6"
      >
        <div
          ref={heroRef}
          className="mx-auto max-w-full drop-shadow-md"
          style={{aspectRatio: mediaAspect(item), width: `${mediaAspect(item) * 54}dvh`}}
        >
          <WorkMedia item={item} />
        </div>
        <div ref={captionRef} className="my-6">
          <WorkCaption item={item} titleId="work-title" descriptionId="work-description" />
        </div>
        <div className="work-gallery-media flex flex-col gap-4 md:gap-6">
          {item.gallery.map((media) => (
            <div
              key={media.type === "image" ? media.src.src : media.src}
              className="overflow-hidden rounded-[20px] bg-foreground md:rounded-[18px]"
            >
              {media.type === "image" ? (
                <Image
                  src={media.src}
                  alt={media.alt ?? item.title}
                  sizes="(max-width: 696px) calc(100vw - 56px), 640px"
                  className="block h-auto w-full"
                />
              ) : (
                <WritingVideo {...media} />
              )}
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}

function WorkCaption({
  item,
  titleId,
  descriptionId,
}: {
  item: ScreenshotItem;
  titleId?: string;
  descriptionId?: string;
}) {
  const dateLabel = titleId ? item.date.year : formatScreenshotDate(item.date);

  return (
    <div className="flex flex-col gap-2 text-center">
      <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
        <h2 id={titleId} className="text-body-md font-medium text-ink">
          {item.title}
        </h2>
        {dateLabel ? (
          <p className="text-body-md font-medium text-ink/30">{dateLabel}</p>
        ) : null}
      </div>
      {item.description ? (
        <p id={descriptionId} className="text-body-sm text-subdued">
          {item.description}
        </p>
      ) : null}
    </div>
  );
}

// Depth layers reuse the exact resource the front face renders (the
// optimized next/image candidates, or the raw poster URL for videos) so
// they come straight from cache instead of triggering a second download.
function WorkDevice({
  item,
  reduceMotion,
}: {
  item: ScreenshotItem;
  reduceMotion: boolean;
}) {
  const depth = item.image;

  return (
    <>
      <div className="work-card-front">
        <WorkMedia item={item} />
      </div>
      {depth && !reduceMotion ? (
        <div className="work-card-depth" aria-hidden="true">
          {Array.from(
            {
              length:
                item.type === "laptop"
                  ? LAPTOP_DEPTH_LAYERS
                  : PHONE_DEPTH_LAYERS,
            },
            (_, index) => (
              <Image
                key={index}
                src={depth}
                unoptimized={Boolean(item.video)}
                sizes={imageSizes(item)}
                quality={80}
                alt=""
                loading="lazy"
                draggable={false}
                decoding="async"
                style={{
                  transform: `translateZ(${(-index - 1) * DEPTH_LAYER_GAP}px)`,
                }}
              />
            ),
          )}
        </div>
      ) : null}
    </>
  );
}

// Images that have finished loading once this session; skipping the blur
// placeholder on remount avoids an LQIP flash every time the gallery tab
// is revisited.
const loadedImageSrcs = new Set<string>();

function WorkMedia({ item }: { item: ScreenshotItem }) {
  const videoUrl = item.video ?? null;
  const image = item.image;
  const alt = item.alt || item.title;

  if (videoUrl) {
    return <CarouselVideo src={videoUrl} alt={alt} poster={image?.src} />;
  }

  if (!image) return null;

  const { src, width, height } = image;
  const blur = Boolean(image.blurDataURL) && !loadedImageSrcs.has(src);

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      decoding="sync"
      placeholder={blur ? "blur" : "empty"}
      blurDataURL={blur ? image.blurDataURL : undefined}
      sizes={imageSizes(item)}
      quality={80}
      onLoad={() => loadedImageSrcs.add(src)}
      className="pointer-events-none size-full object-cover"
    />
  );
}

function CarouselVideo({
  src,
  alt,
  poster,
}: {
  src: string;
  alt: string;
  poster?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.muted = true;
    const play = () => {
      void el.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) play();
        else el.pause();
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    el.addEventListener("canplay", play);
    return () => {
      observer.disconnect();
      el.removeEventListener("canplay", play);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      controlsList="nodownload nofullscreen noremoteplayback"
      disablePictureInPicture
      preload="metadata"
      aria-label={alt}
      className="pointer-events-none size-full object-cover"
    />
  );
}
