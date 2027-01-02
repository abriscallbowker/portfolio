"use client";

import {NavControl} from "@/components/nav-control";
import {usePreviousPathname} from "@/components/route-history";
import {useWorkModal} from "@/lib/use-media-query";
import {useRouter} from "next/navigation";
import {useLayoutEffect, useRef, type ReactNode} from "react";
import styles from "./work-detail.module.css";

type WorkDetailProps = {title: string; children: ReactNode};

export function WorkDetail({title, company, children}: WorkDetailProps & {company: ReactNode}) {
  const modal = useWorkModal();
  const article = (
    <article className="site-column flex w-full flex-col gap-8 px-4">
      {!modal && company}
      {children}
    </article>
  );
  if (modal) return <WorkDialog title={title}>{article}</WorkDialog>;

  return (
    <div className="flex min-h-full flex-col">
      <NavControl href="/" label="Back to work" icon="home" position="left" />
      <main className="work-detail flex flex-1 flex-col items-center pt-24 pb-16">
        {article}
      </main>
    </div>
  );
}

function WorkDialog({title, children}: WorkDetailProps) {
  const router = useRouter();
  const previous = usePreviousPathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const startY = useRef(0);
  const dragged = useRef(false);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);

  function dismiss() {
    const panel = dialog.current!;
    if (panel.dataset.closing) return;
    panel.dataset.closing = "true";
    const finish = () => {
      if (!panel.open) return;
      if (previous === "/") router.back();
      else router.replace("/", {scroll: false});
    };
    const exit = panel.getAnimations().find((animation) =>
      animation instanceof CSSTransition && animation.transitionProperty === "transform"
    );
    if (exit) exit.finished.then(finish, finish);
    else finish();
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={styles.dialog}
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.ctrlKey || event.altKey) return;
        const key = event.key.toLowerCase();
        const commandB = event.metaKey && !event.shiftKey && key === "b" && navigator.platform.startsWith("Mac");
        if (commandB || (!event.metaKey && key === "h")) {
          event.preventDefault();
          dismiss();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss();
      }}
    >
      <button
        type="button"
        aria-label="Close project"
        className={styles.handle}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          startY.current = event.clientY;
          dragged.current = false;
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const distance = event.clientY - startY.current;
          // Ignore finger jitter on taps, and suppress the click after a drag.
          if (Math.abs(distance) > 6) dragged.current = true;
          if (!dragged.current) return;
          const panel = dialog.current!;
          panel.toggleAttribute("data-dragging", distance > 0);
          panel.style.setProperty("--offset", `${Math.max(0, distance)}px`);
        }}
        onPointerUp={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          if (event.clientY - startY.current >= event.currentTarget.offsetHeight) dismiss();
        }}
        onLostPointerCapture={() => {
          const panel = dialog.current!;
          delete panel.dataset.dragging;
          panel.style.removeProperty("--offset");
        }}
        onClick={(event) => {
          if (!dragged.current || event.detail === 0) dismiss();
        }}
      >
        <span />
      </button>
      <div className={styles.scroller} tabIndex={0} aria-label="Project details">
        {children}
      </div>
    </dialog>
  );
}
