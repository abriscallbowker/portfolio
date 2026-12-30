"use client";

import {MediaGhost} from "@/components/media-ghost";
import {WritingVideo} from "@/components/writing-video";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {useMediaQuery, usePrefersReducedMotion} from "@/lib/use-media-query";
import {
  PHONE_ASPECT,
  type GalleryMedia,
  type ScreenshotItem,
} from "@/lib/screenshot-media";
import {snappySpring} from "@/lib/motion";
import {animate, motion} from "motion/react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from "react";
import {MONITOR_ASPECT, WorkMonitor} from "./work-monitor";
import WorkShowcase from "./work-showcase";
import {WorkLogo} from "./work-logo";
import type {DeviceRenderer} from "./chatplc/renderer";

const MD_QUERY = "(min-width: 810px)";
const DRAG_CLICK_THRESHOLD = 8;
const WHEEL_IDLE_MS = 100;
const LAPTOP_ASPECT = 16 / 10;
const SLOT_ANGLE = (18 * Math.PI) / 180;
const MAX_ANGLE = (60 * Math.PI) / 180;
const PERSPECTIVE = 1000;
// Scroll positions and the track's end padding can round independently.
const SNAP_TOLERANCE = 1.5;
const CHATPLC_SCALE = 0.9;
const PHONE_SLOT_SCALE = 0.85;
const PHONE_SCALE = 0.64;
const MIN_SLOT_WIDTH = 132;
const TRACK_PADDING = 56;
const CAPTION_HEIGHT = 56;
const captionEntrance = {...snappySpring, delay: 0.15};
const MIN_CARD_HEIGHT = 140;
const MOBILE_DEVICE_INSET = 64;
const DESKTOP_CLEARANCE = 160;

function outsideTrack(position: number, end: number) {
  // The browser reports fractional offsets but integer scroll dimensions.
  return position < -SNAP_TOLERANCE || position > end + SNAP_TOLERANCE;
}

type LayoutOpts = {
  md: boolean;
  maxHeight: number;
  containerWidth: number;
  startInset: number;
};

type CardSize = {
  width: number;
  height: number;
};

function idealHeight(md: boolean) {
  return md ? 440 : 240;
}

function cardGap(md: boolean) {
  return md ? 56 : 16;
}

function deviceAspect(item: ScreenshotItem) {
  if (item.type === "monitor") return MONITOR_ASPECT;
  const dimensions = item.image;
  if (dimensions?.width && dimensions.height > 0) {
    return dimensions.width / dimensions.height;
  }
  return item.type === "laptop" ? LAPTOP_ASPECT : PHONE_ASPECT;
}

// The carousel caps card height, so phone screenshots are much narrower
// than desktop screenshots even on a wide screen.
function imageSizes(item: ScreenshotItem) {
  const aspect = deviceAspect(item);
  const wide = Math.ceil(idealHeight(true) * aspect);
  const compact = Math.ceil(idealHeight(false) * aspect);
  const mobile = item.type !== "mobile"
    ? `min(calc(100vw - ${MOBILE_DEVICE_INSET}px), ${compact}px)`
    : `${compact}px`;
  return `${MD_QUERY} ${wide}px, ${mobile}`;
}

function itemSize(item: ScreenshotItem, opts: LayoutOpts): CardSize {
  const aspect = deviceAspect(item);
  const heightCap = Math.min(
    idealHeight(opts.md),
    Math.max(MIN_CARD_HEIGHT, opts.maxHeight),
  );

  const widthCap = !opts.md && item.type !== "mobile" && opts.containerWidth > MOBILE_DEVICE_INSET
    ? opts.containerWidth - MOBILE_DEVICE_INSET
    : Infinity;
  const scale = item.type === "mobile" ? PHONE_SLOT_SCALE
    : item.hardware === "chatplc" ? CHATPLC_SCALE : 1;
  const height = Math.min(heightCap, widthCap / aspect) * scale;
  // Keep enough space to select neighbouring phones without resizing them.
  if (item.type === "mobile") {
    return {width: Math.max(MIN_SLOT_WIDTH, height * aspect), height: height * PHONE_SCALE};
  }
  return {width: height * aspect, height};
}

function layoutCards(items: ScreenshotItem[], gap: number, opts: LayoutOpts) {
  let cursor = opts.startInset - opts.containerWidth / 2;
  return items.map((item, index) => {
    const size = itemSize(item, opts);
    // The first snap aligns the image with the tabs. Later snaps centre it.
    const centre = cursor + size.width / 2;
    const offset = index === 0 ? 0 : centre;
    cursor += size.width + gap;
    // The native snap slot is wider than the visible device on phones.
    const faceWidth = size.height * deviceAspect(item);
    const chatplc = item.hardware === "chatplc";
    const thickness = item.type === "mobile" ? 0.14 : chatplc ? 0.03 : item.type === "monitor" ? 0.019 : 0;
    return {...size, centre, offset, faceWidth, chatplc, thickness: thickness * faceWidth};
  });
}

function closestCard(cards: {offset: number}[], position: number) {
  return cards.reduce((best, card, index) =>
    Math.abs(card.offset - position) < Math.abs(cards[best].offset - position) ? index : best,
  0);
}

type CarouselCard = ReturnType<typeof layoutCards>[number];

// Keep the camera distance and horizon proportional as the gallery enlarges
// the front-facing monitor. Its stand and hardware sit off the screen plane.
function monitorProjection(card: CarouselCard, trackHeight: number) {
  const unit = 100 / card.faceWidth;
  const dy = (trackHeight - card.height) / 2 * unit;
  return `translateY(${-dy}cqw) perspective(${PERSPECTIVE * unit}cqw) translateY(${dy}cqw)`;
}

function projectCard(card: CarouselCard, dx: number, radius: number) {
  const angle = Math.abs(dx) <= SNAP_TOLERANCE ? 0 : Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, dx / radius));
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const scale = 0.45 + 0.55 * cosine;
  // Continue along the tangent once the screen reaches its viewing limit.
  const beyond = Math.max(0, Math.abs(dx) - radius * MAX_ANGLE);
  const depth = (radius * (cosine - 1) - beyond * Math.sin(MAX_ANGLE)) * 0.9;

  // Include the exposed side in the silhouette used to space the cards.
  const project = (x: number, z: number) => x * scale / (1 - (depth + z * scale) / PERSPECTIVE);
  const edge = (x: number) => project(x * cosine, -x * sine);
  const half = card.faceWidth / 2;
  const backShift = -card.thickness * Math.tan(angle);
  const left = edge(-half + Math.min(0, backShift));
  let right = edge(half + Math.max(0, backShift));
  if (card.chatplc) {
    // The case can extend past the monitor. Match its centre and half
    // extents in work-monitor.module.css, in fractions of monitor width.
    const x = 0.32 * cosine + 0.18 * sine;
    const z = 0.18 * cosine - 0.32 * sine;
    const halfCase = 0.07 * cosine + 0.12 * Math.abs(sine);
    right = Math.max(right, project((x + halfCase) * card.faceWidth, z * card.faceWidth));
  }
  return {left, right, angle, scale, depth, backShift};
}

function projectTrack(cards: CarouselCard[], position: number, radius: number, gap: number) {
  const scroll = Math.max(0, Math.min(position, cards[cards.length - 1].offset));
  const end = cards.findIndex((card) => card.offset >= scroll);
  const start = Math.max(0, end - 1);
  const span = cards[end].offset - cards[start].offset;
  const t = span > 0 ? (scroll - cards[start].offset) / span : 0;
  // Move the whole arc from the first card's centre to the viewport centre.
  const origin = cards[start].centre * (1 - t) + cards[end].centre * t;

  // Turning changes a card's visible width, which moves its neighbours.
  // Solve for the centres on the arc using only the cached layout.
  const centres = cards.map((card) => card.centre - origin);
  for (let pass = 0; pass < 8; pass++) {
    let cursor = 0;
    const packed = cards.map((card, i) => {
      const {left, right} = projectCard(card, centres[i], radius);
      const centre = cursor - left;
      cursor = centre + right + gap;
      return centre;
    });
    const anchor = packed[start] * (1 - t) + packed[end] * t;
    let change = 0;
    for (let i = 0; i < cards.length; i++) {
      const next = packed[i] - anchor;
      change = Math.max(change, Math.abs(next - centres[i]));
      centres[i] = next;
    }
    if (change < 0.1) break;
  }

  const trackHeight = Math.max(...cards.map((card) => card.height));
  return cards.map((card, i) => {
    const {angle, scale, depth, backShift} = projectCard(card, centres[i], radius);
    const x = centres[i] - (card.centre - origin);
    // Project all devices around the same horizon so their bases follow
    // one curve even when a phone sits next to a much taller monitor.
    const dy = (trackHeight - card.height) / 2;
    const transform = `translateY(${-dy}px) perspective(${PERSPECTIVE}px) translateZ(${depth}px) rotateY(${angle}rad) scale3d(${scale}, ${scale}, ${scale}) translateY(${dy}px)`;
    return {x, angle, transform, backShift};
  });
}

// Remember the last desktop card height across remounts so Writing →
// Work doesn't paint one frame at idealHeight (440) then shrink.
let lastMdCardHeight: number | null = null;
// Same idea for wide devices on mobile, whose width (and therefore height)
// depends on a measured container width that is 0 on the first paint.
let lastTrackSize = {containerWidth: 0, startInset: 16};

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
      const available = viewportBottom - top - DESKTOP_CLEARANCE - CAPTION_HEIGHT;
      const next = Math.max(
        MIN_CARD_HEIGHT,
        Math.min(idealHeight(md), available - TRACK_PADDING),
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

function useDeviceRenderer(enabled: boolean) {
  const [renderer, setRenderer] = useState<DeviceRenderer>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let instance: DeviceRenderer = null;
    import("./chatplc/renderer")
      .then(({createDeviceRenderer}) => cancelled ? null : createDeviceRenderer())
      .then((result) => {
        if (cancelled) result?.dispose();
        else {
          instance = result;
          setRenderer(result);
        }
      })
      .catch(() => {
        // Keep the front-view poster if WebGL cannot start.
      });
    return () => {
      cancelled = true;
      instance?.dispose();
    };
  }, [enabled]);
  return renderer;
}

export function WorkCarousel({
  items,
  initialActiveId,
}: {
  items: ScreenshotItem[];
  initialActiveId?: string;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const md = useMediaQuery(MD_QUERY);
  const desktop = useMediaQuery(`${MD_QUERY} and (any-pointer: fine)`);
  const requestedActiveId = items.some((item) => item.id === initialActiveId)
    ? initialActiveId
    : items[0]?.id;
  const [activeId, setActiveId] = useState(requestedActiveId ?? null);
  const [trackSize, setTrackSize] = useState(lastTrackSize);
  const [zoomedItem, setZoomedItem] = useState<ScreenshotItem | null>(null);
  const renderer = useDeviceRenderer(items.some((item) => item.hardware === "chatplc"));
  const sectionRef = useRef<HTMLElement>(null);
  const verticalRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{id: number; startX: number; startLeft: number} | null>(null);

  const maxCardHeight = useCarouselBudget(md, items.length > 0 && !zoomedItem, sectionRef);
  const gap = cardGap(md);
  const cards = useMemo(
    () => layoutCards(items, gap, {md, maxHeight: maxCardHeight, ...trackSize}),
    [trackSize, gap, items, maxCardHeight, md],
  );

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const tabs = document.querySelector("[data-carousel-anchor]");
    const update = () => {
      const containerWidth = el.clientWidth;
      const startInset = tabs ? tabs.getBoundingClientRect().left - el.getBoundingClientRect().left : 16;
      const next = {containerWidth, startInset};
      lastTrackSize = next;
      setTrackSize((prev) => prev.containerWidth === containerWidth && prev.startInset === startInset
        ? prev : next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (tabs) observer.observe(tabs);
    return () => observer.disconnect();
  }, []);

  const pendingScroll = useRef<number | null>(null);
  const cancelPendingScroll = useCallback(() => {
    if (pendingScroll.current !== null) cancelAnimationFrame(pendingScroll.current);
    pendingScroll.current = null;
  }, []);

  const scrollToCard = useCallback((index: number, behavior: ScrollBehavior) => {
    cancelPendingScroll();
    const viewport = containerRef.current;
    const vertical = verticalRef.current;
    if (!viewport || !cards[index]) return;

    // WebKit can apply a smooth scroll instantly during elastic overscroll.
    // Let whichever axis owns the bounce return to its edge first.
    const move = () => {
      if (behavior === "smooth" && (
        outsideTrack(viewport.scrollLeft, viewport.scrollWidth - viewport.clientWidth) ||
        (vertical && outsideTrack(vertical.scrollTop, vertical.scrollHeight - vertical.clientHeight))
      )) {
        pendingScroll.current = requestAnimationFrame(move);
        return;
      }
      pendingScroll.current = null;
      viewport.scrollTo({left: cards[index].offset, behavior});
    };
    move();
  }, [cards, cancelPendingScroll]);

  useLayoutEffect(() => cancelPendingScroll, [cancelPendingScroll, cards, zoomedItem, reduceMotion]);

  // Restore the selected snap point after resizing.
  useLayoutEffect(() => {
    const current = containerRef.current?.querySelector<HTMLButtonElement>("[aria-current=true]");
    const index = items.findIndex((item) => item.id === current?.dataset.id);
    if (index >= 0) scrollToCard(index, "instant");
  }, [scrollToCard, items]);

  useLayoutEffect(() => {
    const viewport = containerRef.current;
    if (!viewport) return;
    const hardware = viewport.querySelector<HTMLElement>("[data-hardware]");
    if (reduceMotion || cards.length < 2) {
      if (hardware && !zoomedItem) renderer?.draw(hardware);
      return;
    }

    const frames = viewport.querySelectorAll<HTMLElement>(".work-card-frame");
    const devices = viewport.querySelectorAll<HTMLElement>(".work-card > *");
    const stride = cards.reduce((sum, card) => sum + card.faceWidth + gap, 0) / cards.length;
    const radius = stride / SLOT_ANGLE;
    const update = () => {
      projectTrack(cards, viewport.scrollLeft, radius, gap).forEach(({x, angle, transform, backShift}, index) => {
        frames[index].style.transform = `translateX(${x}px)`;
        devices[index].style.setProperty("--projection", transform);
        devices[index].style.setProperty("--turn", `${angle}rad`);
        devices[index].style.setProperty("--back-shift", `${backShift}px`);
        if (cards[index].chatplc && hardware && !zoomedItem) renderer?.draw(hardware, angle);
      });
    };
    update();
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("scroll", update);
      frames.forEach((frame) => frame.style.removeProperty("transform"));
      devices.forEach((device) => {
        device.style.removeProperty("--projection");
        device.style.removeProperty("--turn");
        device.style.removeProperty("--back-shift");
      });
    };
  }, [cards, gap, reduceMotion, renderer, zoomedItem]);

  const closeZoom = useCallback(() => setZoomedItem(null), []);

  // Let the first axis scroll natively so a single swipe can travel into
  // elastic overscroll. Mirror only the in-range distance to the other axis.
  useEffect(() => {
    const viewport = containerRef.current;
    const vertical = verticalRef.current;
    if (!desktop || zoomedItem || !viewport || !vertical || cards.length < 2) return;
    const horizontalEnd = viewport.scrollWidth - viewport.clientWidth;
    const verticalEnd = vertical.scrollHeight - vertical.clientHeight;
    let wheelMode: "vertical" | "direct" | undefined;
    let lastHorizontal = -Infinity;
    let remainder = 0;
    let timer: number | undefined;
    let restoreTimer: number | undefined;
    let start = 0;

    const restoreSnap = () => {
      window.clearTimeout(timer);
      window.clearTimeout(restoreTimer);
      timer = undefined;
      restoreTimer = undefined;
      wheelMode = undefined;
      remainder = 0;
      delete viewport.dataset.wheeling;
    };

    const settle = () => {
      if (viewport.scrollLeft <= 0 || viewport.scrollLeft >= horizontalEnd) {
        restoreSnap();
        return;
      }
      timer = undefined;
      restoreTimer = undefined;
      wheelMode = undefined;
      remainder = 0;
      const position = viewport.scrollLeft;
      const distance = position - start;
      let target = closestCard(cards, position);
      // A single wheel notch can be shorter than half a monitor's width.
      if (Math.abs(cards[target].offset - start) < 1 && Math.abs(distance) >= 40) {
        target += Math.sign(distance);
      }
      if (!cards[target] || Math.abs(cards[target].offset - position) < 1) {
        restoreSnap();
        return;
      }
      scrollToCard(target, reduceMotion ? "instant" : "smooth");
      // Restoring mandatory snapping mid-scroll can jump back to the old card.
      // Also handle browsers without scrollend.
      restoreTimer = window.setTimeout(restoreSnap, 700);
    };

    const onScrollEnd = () => {
      if (timer === undefined) restoreSnap();
    };

    const scheduleSettle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, WHEEL_IDLE_MS);
    };

    // Mirror only the in-range travel. Safari also reports the elastic
    // distance in scrollTop/scrollLeft, which belongs to the gesture alone.
    const inRange = (position: number, end: number) => Math.min(end, Math.max(0, position));

    const onVerticalScroll = () => {
      if (wheelMode !== "vertical") return;
      const top = vertical.scrollTop;
      const left = top >= verticalEnd ? horizontalEnd : Math.max(0, top);
      if (inRange(viewport.scrollLeft, horizontalEnd) !== left) viewport.scrollLeft = left;
      scheduleSettle();
    };

    const onHorizontalScroll = () => {
      if (wheelMode === "vertical") return onVerticalScroll();
      const left = viewport.scrollLeft;
      const top = left >= horizontalEnd ? verticalEnd : Math.max(0, left);
      // A late snap event at the same edge must not reset a native bounce.
      if (inRange(vertical.scrollTop, verticalEnd) !== top) vertical.scrollTop = top;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!event.deltaX && !event.deltaY) return;
      const horizontal = Math.abs(event.deltaX) >= Math.abs(event.deltaY);
      const left = inRange(viewport.scrollLeft, horizontalEnd);

      const delta = horizontal ? event.deltaX : event.deltaY;
      const outward = delta < 0 ? left === 0 : left === horizontalEnd;
      if (pendingScroll.current !== null) {
        // Momentum from the original swipe can outlast the click.
        if (outward) return;
        cancelPendingScroll();
      }

      // A fresh horizontal swipe belongs to the native viewport. During a
      // vertical gesture or its snap, the browser may still target the outer
      // scroller, so take over both axes until the wheel goes idle.
      const path = event.composedPath();
      if (horizontal && !wheelMode && restoreTimer === undefined && path.includes(viewport)) {
        lastHorizontal = event.timeStamp;
        return;
      }

      if (!wheelMode) {
        window.clearTimeout(restoreTimer);
        restoreTimer = undefined;
        start = left;
        wheelMode = event.timeStamp - lastHorizontal < WHEEL_IDLE_MS ? "direct" : "vertical";
      }
      if (horizontal || !path.includes(vertical)) wheelMode = "direct";

      if (!outward) viewport.dataset.wheeling = "";
      scheduleSettle();
      if (wheelMode === "vertical") return;

      // Allow native bounce after an axis change. Keep direct mode for the
      // reversal in case the browser is still latched to the previous axis.
      if (outward && !horizontal && path.includes(vertical)) {
        onHorizontalScroll();
        return;
      }
      if (event.cancelable) event.preventDefault();
      if (outward) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      const next = inRange(left + delta * unit + remainder, horizontalEnd);
      viewport.scrollLeft = next;
      // Some browsers round scrollLeft to whole pixels on every write.
      remainder = next - viewport.scrollLeft;
    };

    onHorizontalScroll();
    vertical.addEventListener("scroll", onVerticalScroll);
    viewport.addEventListener("scroll", onHorizontalScroll);
    window.addEventListener("wheel", onWheel, {capture: true, passive: false});
    viewport.addEventListener("pointerdown", restoreSnap);
    viewport.addEventListener("scrollend", onScrollEnd);
    return () => {
      vertical.removeEventListener("scroll", onVerticalScroll);
      viewport.removeEventListener("scroll", onHorizontalScroll);
      window.removeEventListener("wheel", onWheel, true);
      viewport.removeEventListener("pointerdown", restoreSnap);
      viewport.removeEventListener("scrollend", onScrollEnd);
      restoreSnap();
    };
  }, [cards, scrollToCard, cancelPendingScroll, desktop, reduceMotion, zoomedItem]);

  // Touch and horizontal trackpad gestures use native scrolling directly.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    cancelPendingScroll();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startLeft: event.currentTarget.scrollLeft,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId || !(event.buttons & 1)) return;
    const viewport = event.currentTarget;
    const dx = event.clientX - drag.startX;
    if (!viewport.hasPointerCapture(drag.id)) {
      if (Math.abs(dx) < DRAG_CLICK_THRESHOLD) return;
      viewport.setPointerCapture(drag.id);
      viewport.dataset.dragging = "";
    }
    viewport.scrollLeft = drag.startLeft - dx;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    delete event.currentTarget.dataset.dragging;
  };

  if (items.length === 0) {
    return (
      <p className="site-column px-4 text-body-md text-subdued">
        No screenshots yet.
      </p>
    );
  }

  const trackHeight = Math.max(...cards.map((card) => card.height));
  const monitor = zoomedItem?.type === "monitor" ? cards[items.indexOf(zoomedItem)] : undefined;

  return (
    <>
      <section
        ref={sectionRef}
        className="flex w-full flex-col items-center"
        aria-label="Work"
      >
        <div
          className="work-carousel w-full"
          style={{
            "--track-height": `${trackHeight + TRACK_PADDING + CAPTION_HEIGHT}px`,
            "--track-travel": `${cards[cards.length - 1].offset}px`,
          } as CSSProperties}
        >
          <div ref={verticalRef} className="work-vertical" tabIndex={-1}>
            <div className="work-sticky">
              <div
                ref={containerRef}
                className="work-viewport relative mx-auto w-full cursor-grab select-none active:cursor-grabbing"
                onScroll={(event) => {
                  if (zoomedItem) return;
                  const position = event.currentTarget.scrollLeft;
                  const item = items[closestCard(cards, position)];
                  if (item.id !== activeId) setActiveId(item.id);
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
              >
                <div
                  className="flex w-max items-end"
                  style={{
                    gap,
                    paddingBlock: TRACK_PADDING / 2,
                    paddingInlineStart: trackSize.startInset,
                    paddingInlineEnd: `calc(50% - ${cards[cards.length - 1].width / 2}px)`,
                  }}
                >
                  {items.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      data-id={item.id}
                      data-gallery-source={zoomedItem === item ? "" : undefined}
                      aria-current={activeId === item.id ? "true" : undefined}
                      aria-haspopup={activeId === item.id ? "dialog" : undefined}
                      aria-label={item.title}
                      className="work-card-slot pointer-events-none relative shrink-0 cursor-pointer snap-center bg-transparent p-0 first:snap-start"
                      style={{
                        width: cards[index].width,
                        scrollMarginInlineStart: index === 0 ? trackSize.startInset : undefined,
                      }}
                      onFocus={(event) => {
                        // Dialog focus restoration can briefly revisit the previous card.
                        if (!zoomedItem && activeId !== item.id && event.currentTarget.matches(":focus-visible")) {
                          scrollToCard(index, reduceMotion ? "instant" : "smooth");
                        }
                      }}
                      onKeyDown={(event) => {
                        const next = event.key === "ArrowRight" ? index + 1
                          : event.key === "ArrowLeft" ? index - 1
                          : event.key === "Home" ? 0
                          : event.key === "End" ? items.length - 1 : null;
                        if (next === null) return;
                        event.preventDefault();
                        const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
                        buttons?.[next]?.focus({preventScroll: true});
                      }}
                      onClick={() => {
                        const position = containerRef.current?.scrollLeft ?? 0;
                        if (activeId !== item.id || Math.abs(position - cards[index].offset) > SNAP_TOLERANCE) {
                          scrollToCard(index, reduceMotion ? "instant" : "smooth");
                          return;
                        }
                        setZoomedItem(item);
                      }}
                    >
                      <div className="work-card-frame flex flex-col items-center">
                        <div
                          className="work-card *:pointer-events-auto"
                          style={{height: cards[index].height, aspectRatio: deviceAspect(item)}}
                        >
                          <WorkDevice item={item} eager={index === 0} />
                        </div>
                        <motion.div
                          initial={false}
                          animate={activeId === item.id ? {opacity: 1, y: 0} : {opacity: 0, y: 6}}
                          transition={reduceMotion ? {duration: 0} : activeId === item.id ? captionEntrance : snappySpring}
                          aria-hidden={activeId !== item.id}
                          className="flex w-max items-end aria-[hidden=false]:pointer-events-auto"
                          style={{height: CAPTION_HEIGHT}}
                        >
                          <WorkCaption item={item} />
                        </motion.div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {zoomedItem && (
        <WorkGallery
          renderer={renderer}
          projection={monitor && !reduceMotion && cards.length > 1 ? monitorProjection(monitor, trackHeight) : undefined}
          sectionRef={sectionRef}
          item={zoomedItem}
          onClose={closeZoom}
          reduceMotion={reduceMotion}
        />
      )}
    </>
  );
}

// Anchor captions to their first line and scale devices around their centre.
function galleryTransform(from: DOMRect, to: DOMRect, resize: boolean) {
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top - to.top + (resize ? (from.height - to.height) / 2 : 0);
  const scale = resize ? from.width / to.width : 1;
  return {x, y, transform: `translate(${x}px, ${y}px) scale(${scale})`};
}

function WorkGallery({
  renderer,
  projection,
  item,
  onClose,
  reduceMotion,
  sectionRef,
}: {
  renderer: DeviceRenderer;
  projection?: string;
  item: ScreenshotItem;
  onClose: () => void;
  reduceMotion: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const singleImage = item.gallery.length === 0;
  const wideGallery = singleImage || item.type === "monitor";
  const gallerySizes = wideGallery
    ? "min(100vw - 56px, 100dvh, 976px)"
    : "(max-width: 696px) calc(100vw - 56px), 640px";

  useLayoutEffect(() => {
    const host = heroRef.current?.querySelector<HTMLElement>("[data-hardware]");
    if (host) renderer?.draw(host);
  }, [renderer]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const scroller = scrollRef.current!;
    const card = sectionRef.current?.querySelector<HTMLButtonElement>("[data-gallery-source]");
    // Save the page position before pinning the body or moving focus.
    const {scrollX, scrollY} = window;
    const root = document.documentElement;
    root.style.setProperty("--work-scrollbar-width", `${window.innerWidth - root.clientWidth}px`);
    root.style.setProperty("--work-page-top", `${-scrollY}px`);
    root.dataset.workLocked = "";
    closeRef.current!.dataset.initialFocus = "";
    dialog.showModal();

    // Move the image and heading independently of the growing panel.
    const animations: Animation[] = [];
    if (!reduceMotion) {
      const duration = 460;
      const timing = {duration, easing: "cubic-bezier(.22, 1, .36, 1)"};
      // Let off-centre cards travel across the panel edges while keeping
      // the rest of the gallery below the fold clipped.
      const overflow = {overflow: "visible", clipPath: "inset(-100vh -100vw 0)"};
      animations.push(scroller.animate([overflow, overflow], timing));
      let revealAt = 0.55;
      const moveFromCard = (selector: string, target: HTMLElement, resize = false) => {
        const source = card?.querySelector<HTMLElement>(selector);
        if (!source || !target.offsetWidth) return 0;
        const {x, y, transform} = galleryTransform(
          source.getBoundingClientRect(), target.getBoundingClientRect(), resize,
        );
        if (resize) {
          // Offsets follow the same eased progress as the image. Wait until
          // its centre is within the middle third of the panel on both axes.
          const travel = Math.max(Math.abs(x) / dialog.clientWidth, Math.abs(y) / dialog.clientHeight);
          if (travel > 0) revealAt = Math.max(revealAt, 1 - 1 / (6 * travel));
        }
        animations.push(target.animate([{transform}, {transform: "none"}], timing));
        return y;
      };
      moveFromCard(".work-card", heroRef.current!, true);
      const headingY = moveFromCard("[data-work-caption]", captionRef.current!);
      const reveal = (element: HTMLElement, scale: number, offset = revealAt) => {
        animations.push(element.animate([
          {opacity: 0, transform: `scale(${scale})`, offset: 0},
          {opacity: 0, transform: `scale(${scale})`, offset},
          {opacity: 1, transform: "none"},
        ], timing));
      };
      reveal(panelRef.current!, 0.94);
      const detailsAt = revealAt + (1 - revealAt) * 0.45;
      reveal(closeRef.current!, 0.95, detailsAt);
      // Keep additional images below the moving heading on narrow screens.
      const mediaStart = {opacity: 0, transform: `translateY(${Math.max(0, headingY)}px)`};
      animations.push(mediaRef.current!.animate([
        mediaStart,
        {opacity: 0, offset: revealAt},
        {opacity: 1, transform: "none"},
      ], timing));
      const description = dialog.querySelector<HTMLElement>("#work-description");
      if (description) reveal(description, 1, detailsAt);
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      // Stop any remaining gallery momentum before returning focus.
      scroller.scrollTo({top: scroller.scrollTop, behavior: "instant"});
      delete dialog.dataset.closing;
      scroller.style.removeProperty("overflow");
      dialog.close();
      card?.focus({preventScroll: true});

      delete root.dataset.workLocked;
      root.style.removeProperty("--work-page-top");
      root.style.removeProperty("--work-scrollbar-width");
      if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
        window.scrollTo({left: scrollX, top: scrollY, behavior: "instant"});
      }
    };
  }, [reduceMotion, sectionRef]);

  async function requestClose() {
    const dialog = dialogRef.current!;
    if (dialog.hasAttribute("data-closing")) return;
    const scroller = scrollRef.current!;
    if (reduceMotion) return onClose();

    const card = sectionRef.current?.querySelector("[data-gallery-source]");
    const device = card?.querySelector(".work-card");
    const caption = card?.querySelector("[data-work-caption]");
    if (!device || !caption) return onClose();

    const start = scroller.scrollTop;
    const scrollMs = start === 0 ? 0 : Math.min(340, 140 + Math.abs(start) / 14);
    const subtitle = dialog.querySelector<HTMLElement>("#work-description");
    // Finish fading the details during the last 120ms of the scroll.
    const delay = Math.max(0, scrollMs - 120);
    const detailsFade = {delay, duration: 120, easing: "ease-out", fill: "forwards"} as const;
    const close = closeRef.current!;
    close.animate([{opacity: getComputedStyle(close).opacity}, {opacity: 0}], detailsFade);
    panelRef.current?.animate([{opacity: 0}], {
      delay: delay + (subtitle ? detailsFade.duration / 2 : 0),
      duration: 140,
      fill: "forwards",
    });
    const subtitleFade = subtitle?.animate([
      {opacity: getComputedStyle(subtitle).opacity}, {opacity: 0},
    ], detailsFade);

    if (scrollMs) {
      dialog.dataset.closing = "scroll";
      // Keep wheel and touch momentum from moving the hero during the return.
      scroller.style.overflow = "hidden";
      await animate(start, 0, {
        duration: scrollMs / 1000,
        ease: [0.4, 0, 0.2, 1],
        onUpdate: (top) => {
          if (dialog.dataset.closing === "scroll") scroller.scrollTop = top;
        },
      });
      if (dialog.dataset.closing !== "scroll") return;
    } else if (subtitleFade) {
      dialog.dataset.closing = "subtitle";
      await subtitleFade.finished;
      if (dialog.dataset.closing !== "subtitle") return;
    }

    const hero = heroRef.current!;
    const heading = captionRef.current!;
    // Capture the visible positions even if opening was interrupted.
    const heroStart = hero.getBoundingClientRect();
    const headingStart = heading.getBoundingClientRect();
    dialog.dataset.closing = "return";
    for (const element of [scroller, hero, heading]) {
      element.getAnimations().forEach((animation) => animation.cancel());
    }
    scroller.style.overflow = "visible";
    const timing = {duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "forwards"} as const;
    const returnToCard = (target: HTMLElement, start: DOMRect, source: Element, resize: boolean) => {
      const base = target.getBoundingClientRect();
      return target.animate([
        {transform: galleryTransform(start, base, resize).transform},
        {transform: galleryTransform(source.getBoundingClientRect(), base, resize).transform},
      ], timing);
    };
    if (item.type === "monitor") {
      // Finish at the card's actual layout size so the screen and bezel are
      // rasterized at the same resolution on both sides of the handoff.
      const bounds = (rect: DOMRect) => ({
        position: "fixed",
        left: `${rect.left}px`, top: `${rect.top}px`,
        width: `${rect.width}px`, height: `${rect.height}px`,
      });
      hero.firstElementChild!.animate([bounds(heroStart), bounds(device.getBoundingClientRect())], timing);
    } else {
      returnToCard(hero, heroStart, device, true);
    }
    returnToCard(heading, headingStart, caption, false).onfinish = onClose;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="work-title"
      aria-describedby={item.description ? "work-description" : undefined}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      className={`work-gallery fixed inset-0 m-auto max-h-none w-[calc(100%-1.5rem)] overflow-visible rounded-[28px] bg-transparent text-ink backdrop:bg-white 2xl:rounded-none ${
        wideGallery ? "max-w-[min(1024px,100dvh)]" : "max-w-[688px]"
      } ${singleImage ? "" : "h-[90dvh] 2xl:h-dvh"}`}
    >
      <div
        ref={panelRef}
        aria-hidden="true"
        className="absolute inset-0 rounded-[inherit] border border-border bg-background shadow-[0_6px_18px_rgb(0_0_0/0.12)] md:shadow-[0_24px_80px_rgb(0_0_0/0.14),0_4px_16px_rgb(0_0_0/0.05)] 2xl:border-0 2xl:shadow-none"
      />
      <button
        ref={closeRef}
        type="button"
        aria-label="Close gallery"
        onBlur={(event) => {
          delete event.currentTarget.dataset.initialFocus;
        }}
        className="absolute top-3 right-3 2xl:top-[calc(5dvh+0.75rem)] 2xl:-right-6 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-foreground text-ink shadow-sm ring-1 ring-border focus:outline-hidden focus-visible:not-data-initial-focus:ring-ink/25 hover:scale-105 active:scale-95 motion-safe:transition-[scale] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(.22,.8,.35,1)] motion-safe:active:duration-125"
        onClick={requestClose}
      >
        <XMarkIcon className="size-5" />
      </button>
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="Project gallery"
        className={`relative overflow-x-hidden overflow-y-auto overscroll-x-none overscroll-y-contain rounded-[inherit] px-4 [scrollbar-width:none] md:px-6 ${
          singleImage
            ? "max-h-[90dvh] pt-16 pb-4 md:@container md:flex md:flex-col 2xl:max-h-dvh 2xl:pt-[calc(5dvh+4rem)] 2xl:pb-[calc(5dvh+1rem)]"
            : "h-full pt-14 pb-4 md:pb-6 2xl:pt-[calc(5dvh+3.5rem)] 2xl:pb-[5dvh]"
        }`}
      >
        <div className={singleImage ? "md:contents" : "-mx-4 px-4 md:-mx-6 md:px-6"}>
          <div
            ref={heroRef}
            className="mx-auto min-h-0 max-w-full"
            style={{
              "--projection": projection,
              aspectRatio: deviceAspect(item),
              // Start at full width, then let the device shrink to fit above the caption.
              flexBasis: singleImage ? `calc(100cqw / ${deviceAspect(item)})` : undefined,
              width: wideGallery ? undefined : `${deviceAspect(item) * 54}dvh`,
            } as CSSProperties}
          >
            <WorkDevice item={item} sizes={wideGallery ? gallerySizes : undefined} eager />
          </div>
        </div>
        <div ref={captionRef} className={`mx-auto my-6 w-fit max-w-full ${singleImage ? "md:mb-0 md:shrink-0" : ""}`}>
          <WorkCaption item={item} modal />
        </div>
        <div ref={mediaRef} className="work-gallery-media flex flex-col gap-4 md:gap-6">
          {item.gallery.map((media, index) => media.type === "showcase" ? (
            <WorkShowcase key={media.brand} brand={media.brand} />
          ) : (
            <WorkGalleryItem
              key={media.type === "image" ? media.src.src : media.src}
              item={item}
              media={media}
              sizes={gallerySizes}
              first={index === 0}
            />
          ))}
          {item.closingLogo && <WorkLogo brand={item.closingLogo} scrollRef={scrollRef} />}
        </div>
      </div>
    </dialog>
  );
}

function WorkGalleryItem({
  item,
  media,
  sizes,
  first,
}: {
  item: ScreenshotItem;
  media: GalleryMedia;
  sizes: string;
  first: boolean;
}) {
  const [ready, setReady] = useState(false);
  const content = media.type === "image" ? (
    <Image
      src={media.src}
      alt={media.alt ?? item.title}
      sizes={sizes}
      loading={first ? "eager" : "lazy"}
      ref={(image) => {
        // A cached image can be complete before the load event fires.
        if (image?.complete && image.naturalWidth) setReady(true);
      }}
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
      className="block h-auto w-full"
    />
  ) : (
    <WritingVideo {...media} />
  );

  const frame = item.type === "monitor" ? (
    <div className="relative aspect-[17/10] bg-inset">
      <div className="absolute top-[7%] left-[6%] w-full" style={{aspectRatio: MONITOR_ASPECT}}>
        <WorkMonitor>{content}</WorkMonitor>
      </div>
    </div>
  ) : content;

  const container = (
    <div className="overflow-hidden rounded-[20px] bg-foreground md:rounded-[18px]">
      {media.type === "image" ? <MediaGhost ready={ready}>{frame}</MediaGhost> : frame}
    </div>
  );

  if (media.type !== "video" || !media.caption) return container;

  return (
    <figure>
      {container}
      <figcaption className="mt-2 text-center text-xs leading-4 text-balance text-subdued">
        {media.caption}
      </figcaption>
    </figure>
  );
}

function WorkCaption({item, modal = false}: {item: ScreenshotItem; modal?: boolean}) {
  const year = item.date.year;
  const Title = modal ? "h2" : "span";

  return (
    <div data-work-caption="" className="flex flex-col gap-2 text-center">
      <div className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1 md:gap-x-2">
        <Title id={modal ? "work-title" : undefined} className="text-body-md font-medium text-ink">
          {item.title}
        </Title>
        {year ? (
          <p className="text-body-md font-medium text-ink/30">
            {year}{item.date.end && `–${item.date.end}`}
          </p>
        ) : null}
      </div>
      {modal && item.description ? (
        <p id="work-description" className="text-body-sm text-subdued">
          {item.description}
          {item.footnote && (
            <small className="mt-2 block text-[10px] leading-4 text-balance opacity-75">{item.footnote}</small>
          )}
        </p>
      ) : null}
    </div>
  );
}

function WorkDevice({
  item,
  sizes = imageSizes(item),
  eager = false,
}: {
  item: ScreenshotItem;
  sizes?: string;
  eager?: boolean;
}) {
  const media = <WorkMedia item={item} sizes={sizes} eager={eager} />;

  if (item.type === "monitor") {
    return <WorkMonitor hardware={item.hardware} wideBezel={item.wideBezel}>{media}</WorkMonitor>;
  }

  return (
    <div className="work-media size-full drop-shadow-md" data-type={item.type}>
      {media}
    </div>
  );
}

// Images that have finished loading once this session; skipping the blur
// placeholder on remount avoids an LQIP flash every time the gallery tab
// is revisited.
const loadedImageSrcs = new Set<string>();

function WorkMedia({
  item,
  sizes,
  eager,
}: {
  item: ScreenshotItem;
  sizes: string;
  eager: boolean;
}) {
  const videoUrl = item.video ?? null;
  const image = item.image;
  const alt = item.alt || item.title;

  if (videoUrl) {
    return <CarouselVideo src={videoUrl} alt={alt} poster={image?.src} />;
  }

  if (!image) return null;

  const { src, width, height } = image;
  // Monitor covers are lossless WebPs. Reuse the decoded carousel
  // image at dialog size so the opening animation never waits for a new URL.
  const monitor = item.type === "monitor";
  // A rectangular placeholder shows through the transparent phone corners.
  const blur = item.type !== "mobile" && Boolean(image.blurDataURL) && !loadedImageSrcs.has(src);

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      style={monitor ? {"--screen-aspect": width / height} as CSSProperties : undefined}
      unoptimized={monitor}
      loading={monitor || eager ? "eager" : "lazy"}
      decoding="sync"
      placeholder={blur ? "blur" : "empty"}
      blurDataURL={blur ? image.blurDataURL : undefined}
      sizes={sizes}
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
