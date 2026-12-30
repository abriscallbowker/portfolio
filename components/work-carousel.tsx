"use client";

import {WritingVideo} from "@/components/writing-video";
import {XMarkIcon} from "@heroicons/react/24/outline";
import {snappySpring} from "@/lib/motion";
import {useMediaQuery, usePrefersReducedMotion} from "@/lib/use-media-query";
import {
  PHONE_ASPECT,
  type ScreenshotItem,
} from "@/lib/screenshot-media";
import {AnimatePresence, motion} from "motion/react";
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
import type {DeviceRenderer} from "./chatplc/renderer";

const MD_QUERY = "(min-width: 810px)";
const DRAG_CLICK_THRESHOLD = 8;
const WHEEL_IDLE_MS = 100;
const LAPTOP_ASPECT = 16 / 10;
const CHATPLC_SCALE = 0.9;
const TRACK_PADDING = 56;
const MIN_CARD_HEIGHT = 140;
const MOBILE_DEVICE_INSET = 64;
const CAPTION_RESERVE = 128;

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
  return md ? 56 : 16;
}

function bottomClearance(md: boolean) {
  return md ? 88 : 24;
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
  const scale = item.hardware === "chatplc" ? CHATPLC_SCALE : 1;
  const height = Math.min(heightCap, widthCap / aspect) * scale;
  return {width: height * aspect, height};
}

function layoutCards(items: ScreenshotItem[], gap: number, opts: LayoutOpts) {
  let cursor = 0;
  return items.map((item) => {
    const size = itemSize(item, opts);
    const center = cursor + size.width / 2;
    cursor += size.width + gap;
    return {...size, center};
  });
}

function closestCard(cards: {center: number}[], position: number) {
  return cards.reduce((best, card, index) =>
    Math.abs(card.center - position) < Math.abs(cards[best].center - position) ? index : best,
  0);
}

// Remember the last desktop card height across remounts so Writing →
// Work doesn't paint one frame at idealHeight (440) then shrink.
let lastMdCardHeight: number | null = null;
// Same idea for wide devices on mobile, whose width (and therefore height)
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
  const [containerWidth, setContainerWidth] = useState(lastContainerWidth);
  const [zoomedItem, setZoomedItem] = useState<ScreenshotItem | null>(null);
  const renderer = useDeviceRenderer(items.some((item) => item.hardware === "chatplc"));
  const sectionRef = useRef<HTMLElement>(null);
  const pendingGallery = useRef<number | null>(null);
  const verticalRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{id: number; startX: number; startLeft: number} | null>(null);

  const maxCardHeight = useCarouselBudget(md, items.length > 0 && !zoomedItem, sectionRef);
  const gap = cardGap(md);
  const cards = useMemo(
    () => layoutCards(items, gap, {md, maxHeight: maxCardHeight, containerWidth}),
    [containerWidth, gap, items, maxCardHeight, md],
  );
  const active = items.find((item) => item.id === activeId) ?? items[0] ?? null;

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

  // The first card's centre sits halfway across the viewport at scrollLeft 0.
  const centerCard = useCallback((index: number, behavior: ScrollBehavior) => {
    if (!cards[index]) return;
    containerRef.current?.scrollTo({
      left: cards[index].center - cards[0].center,
      behavior,
    });
  }, [cards]);

  // Keep the selected project centred after resizing or closing its gallery.
  useLayoutEffect(() => {
    pendingGallery.current = null;
    const current = containerRef.current?.querySelector<HTMLButtonElement>("[aria-current=true]");
    const index = items.findIndex((item) => item.id === current?.dataset.id);
    if (index >= 0) centerCard(index, "instant");
  }, [centerCard, items, zoomedItem]);

  useLayoutEffect(() => {
    const host = sectionRef.current?.querySelector<HTMLElement>("[data-hardware]");
    if (host && !zoomedItem) renderer?.draw(host);
  }, [renderer, zoomedItem]);

  const closeZoom = useCallback(() => setZoomedItem(null), []);

  // Both axes have a native scroll range. Only mirror the active axis so
  // writing a scroll position never cancels the browser's elastic overscroll.
  useEffect(() => {
    const viewport = containerRef.current;
    const vertical = verticalRef.current;
    if (!desktop || zoomedItem || !viewport || !vertical || cards.length < 2) return;
    const horizontalEnd = viewport.scrollWidth - viewport.clientWidth;
    const verticalEnd = vertical.scrollHeight - vertical.clientHeight;
    let scrollingVertical = false;
    let timer: number | undefined;
    let restoreTimer: number | undefined;
    let start = 0;

    const restoreSnap = () => {
      window.clearTimeout(timer);
      window.clearTimeout(restoreTimer);
      timer = undefined;
      scrollingVertical = false;
      delete viewport.dataset.wheeling;
    };

    const settle = () => {
      if (viewport.scrollLeft <= 0 || viewport.scrollLeft >= horizontalEnd) {
        restoreSnap();
        return;
      }
      timer = undefined;
      scrollingVertical = false;
      const position = viewport.scrollLeft + cards[0].center;
      const distance = position - start;
      let target = closestCard(cards, position);
      // A single wheel notch can be shorter than half a monitor's width.
      if (Math.abs(cards[target].center - start) < 1 && Math.abs(distance) >= 40) {
        target += Math.sign(distance);
      }
      if (!cards[target] || Math.abs(cards[target].center - position) < 1) {
        restoreSnap();
        return;
      }
      centerCard(target, reduceMotion ? "instant" : "smooth");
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
    const syncVertical = () => {
      if (scrollingVertical) return;
      const left = viewport.scrollLeft;
      const top = left >= horizontalEnd ? verticalEnd : Math.max(0, left);
      if (vertical.scrollTop !== top) vertical.scrollTop = top;
    };

    const syncHorizontal = () => {
      if (!scrollingVertical) return;
      const top = vertical.scrollTop;
      const left = top >= verticalEnd ? horizontalEnd : Math.max(0, top);
      if (viewport.scrollLeft !== left) viewport.scrollLeft = left;
      scheduleSettle();
    };

    const onWheel = (event: WheelEvent) => {
      pendingGallery.current = null;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        restoreSnap();
        return;
      }

      // Claim the axis even when the gesture starts at a boundary. A late
      // horizontal scroll event mustn't reset the vertical spring.
      scrollingVertical = event.composedPath().includes(vertical);
      if (timer === undefined) {
        window.clearTimeout(restoreTimer);
        start = viewport.scrollLeft + cards[0].center;
      }

      const outward = event.deltaY < 0
        ? viewport.scrollLeft <= 0
        : viewport.scrollLeft >= horizontalEnd;
      if (!outward) viewport.dataset.wheeling = "";
      if (!scrollingVertical) {
        // Navigation controls sit above the scroll area and still need to
        // pass wheel input through to the carousel.
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
        viewport.scrollLeft += event.deltaY * unit;
      }
      scheduleSettle();
    };

    syncVertical();
    vertical.addEventListener("scroll", syncHorizontal);
    viewport.addEventListener("scroll", syncVertical);
    window.addEventListener("wheel", onWheel, {passive: true});
    viewport.addEventListener("pointerdown", restoreSnap);
    viewport.addEventListener("scrollend", onScrollEnd);
    return () => {
      vertical.removeEventListener("scroll", syncHorizontal);
      viewport.removeEventListener("scroll", syncVertical);
      window.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("pointerdown", restoreSnap);
      viewport.removeEventListener("scrollend", onScrollEnd);
      restoreSnap();
    };
  }, [cards, centerCard, desktop, reduceMotion, zoomedItem]);

  // Touch and horizontal trackpad gestures use native scrolling directly.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pendingGallery.current = null;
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

  const openProject = (index: number) => {
    const viewport = containerRef.current;
    if (!viewport) return;
    const offset = cards[index].center - cards[0].center;
    if (reduceMotion || Math.abs(viewport.scrollLeft - offset) < 1) {
      centerCard(index, "instant");
      setActiveId(items[index].id);
      setZoomedItem(items[index]);
      return;
    }
    pendingGallery.current = index;
    centerCard(index, "smooth");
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
          className="work-carousel w-full"
          style={{
            "--track-height": `${Math.max(...cards.map((card) => card.height)) + TRACK_PADDING}px`,
            "--track-travel": `${cards[cards.length - 1].center - cards[0].center}px`,
          } as CSSProperties}
        >
          <div ref={verticalRef} className="work-vertical" tabIndex={-1}>
            <div className="work-sticky">
              <div
                ref={containerRef}
                className="work-viewport relative mx-auto w-full cursor-grab select-none active:cursor-grabbing"
                onScroll={(event) => {
                  if (zoomedItem) return;
                  const position = event.currentTarget.scrollLeft + cards[0].center;
                  const item = items[closestCard(cards, position)];
                  if (item.id !== activeId) setActiveId(item.id);
                  // Open on arrival even in browsers without a scrollend event.
                  const index = pendingGallery.current;
                  if (index !== null && Math.abs(position - cards[index].center) < 1) {
                    pendingGallery.current = null;
                    setZoomedItem(items[index]);
                  }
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
                    paddingInlineStart: `calc(50% - ${cards[0].width / 2}px)`,
                    paddingInlineEnd: `calc(50% - ${cards[cards.length - 1].width / 2}px)`,
                  }}
                >
                  {items.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      data-id={item.id}
                      aria-current={activeId === item.id ? "true" : undefined}
                      aria-haspopup="dialog"
                      aria-label={item.title}
                      className="work-card-slot relative shrink-0 cursor-pointer snap-center bg-transparent p-0"
                      style={{height: cards[index].height, width: cards[index].width}}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(":focus-visible") && activeId !== item.id) {
                          centerCard(index, reduceMotion ? "instant" : "smooth");
                        }
                      }}
                      onKeyDown={(event) => {
                        pendingGallery.current = null;
                        const next = event.key === "ArrowRight" ? index + 1
                          : event.key === "ArrowLeft" ? index - 1
                          : event.key === "Home" ? 0
                          : event.key === "End" ? items.length - 1 : null;
                        if (next === null) return;
                        event.preventDefault();
                        const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
                        buttons?.[next]?.focus({preventScroll: true});
                      }}
                      onBlur={(event) => {
                        delete event.currentTarget.dataset.galleryReturn;
                      }}
                      onClick={() => openProject(index)}
                    >
                      <div className="work-card size-full">
                        <WorkDevice item={item} eager={index === 0} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
          renderer={renderer}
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
  renderer,
  item,
  onClose,
  reduceMotion,
  sectionRef,
}: {
  renderer: DeviceRenderer;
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
      className={`work-gallery fixed inset-0 m-auto max-h-none w-[calc(100%-1.5rem)] overflow-visible rounded-[28px] bg-transparent text-ink backdrop:bg-background/95 md:backdrop:bg-transparent md:backdrop:backdrop-blur-sm ${
        wideGallery ? "max-w-[min(1024px,100dvh)]" : "max-w-[688px]"
      } ${singleImage ? "" : "h-[90dvh]"}`}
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
        className={`relative overflow-x-hidden overflow-y-auto overscroll-x-none overscroll-y-contain rounded-[inherit] px-4 [scrollbar-width:none] md:px-6 ${
          singleImage ? "max-h-[90dvh] pt-16 pb-4" : "h-full pt-14 pb-4 md:pb-6"
        }`}
      >
        <div className="-mx-4 overflow-x-clip px-4 md:-mx-6 md:px-6">
          <div
            ref={heroRef}
            className="mx-auto max-w-full"
            style={{
              aspectRatio: deviceAspect(item),
              width: wideGallery ? "100%" : `${deviceAspect(item) * 54}dvh`,
            }}
          >
            <WorkDevice item={item} sizes={wideGallery ? gallerySizes : undefined} />
          </div>
        </div>
        <div ref={captionRef} className="my-6">
          <WorkCaption item={item} titleId="work-title" descriptionId="work-description" />
        </div>
        <div className="work-gallery-media flex flex-col gap-4 md:gap-6">
          {item.gallery.map((media) => {
            const content = media.type === "image" ? (
              <Image
                src={media.src}
                alt={media.alt ?? item.title}
                sizes={gallerySizes}
                className="block h-auto w-full"
              />
            ) : (
              <WritingVideo {...media} />
            );

            return (
              <div
                key={media.type === "image" ? media.src.src : media.src}
                className="overflow-hidden rounded-[20px] bg-foreground md:rounded-[18px]"
              >
                {item.type === "monitor" ? (
                  <div className="relative aspect-[17/10] bg-inset">
                    <div
                      className="absolute top-[7%] left-[6%] w-full"
                      style={{aspectRatio: MONITOR_ASPECT}}
                    >
                      <WorkMonitor>{content}</WorkMonitor>
                    </div>
                  </div>
                ) : content}
              </div>
            );
          })}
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
  const year = item.date.year;

  return (
    <div className="flex flex-col gap-2 text-center">
      <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
        <h2 id={titleId} className="text-body-md font-medium text-ink">
          {item.title}
        </h2>
        {year ? (
          <p className="text-body-md font-medium text-ink/30">
            {year}{item.date.end && `-${item.date.end}`}
          </p>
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
    return <WorkMonitor hardware={item.hardware}>{media}</WorkMonitor>;
  }

  return <div className="size-full drop-shadow-md">{media}</div>;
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
  // A rectangular placeholder shows through the transparent phone corners.
  const blur = item.type !== "mobile" && Boolean(image.blurDataURL) && !loadedImageSrcs.has(src);

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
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
