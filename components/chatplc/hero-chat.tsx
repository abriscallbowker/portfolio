"use client";

import { LuArrowUp as ArrowUp, LuChevronRight as ChevronRight } from "react-icons/lu";
import { animate } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/use-media-query";
import rung from "./rung-42.svg";
import styles from "./workspace.module.css";

const traceComment = [
  <code key="ready">CoolingReady</code>, "was", <strong key="state">false</strong>, "because",
  <code key="duty">DutyRunning</code>, "and", <code key="flow">FlowProved</code>, "were", "both", "false.",
];

const diagnosis = [
  ..."The duty pump overheated. The standby pump ran without flow confirmation.".split(" "),
  <strong key="heading" className="mt-2 block">Root cause:</strong>,
  <code key="temperature">MotorTemp</code>, "was", <strong key="trip">102.5°C.</strong>,
  ..."The duty pump exceeded its trip point by 7.5°C.".split(" "),
  <br key="break" />,
  <code key="flow">PrimaryFlow</code>, "was", <strong key="reading">12.4 L/min,</strong>,
  ..."below the required 20 L/min.".split(" "),
];

function Diagnosis({ playback }: { playback: "static" | "streaming" }) {
  const [visibleWords, setVisibleWords] = useState(1);

  useEffect(() => {
    if (playback === "static" || visibleWords >= diagnosis.length) return;
    const timer = window.setTimeout(() => {
      setVisibleWords(visibleWords + 1);
    }, 34);
    return () => window.clearTimeout(timer);
  }, [playback, visibleWords]);

  return (
    <p className="mt-2 w-fit max-w-[90%] sm:max-w-[80%] rounded-[18px] bg-zinc-900/[0.06] px-3.5 py-2">
      {diagnosis.slice(0, playback === "static" ? diagnosis.length : visibleWords).map((word, index) => (
        <span key={index} className={styles.word}>{word}{" "}</span>
      ))}
    </p>
  );
}

export default function HeroChat() {
  const transcript = useRef<HTMLDivElement>(null);
  const canAnimate = !usePrefersReducedMotion();
  const [animationPhase, setAnimationPhase] = useState<"sending" | "tracing" | "answered">("sending");
  const phase = canAnimate ? animationPhase : "answered";

  useEffect(() => {
    if (phase === "answered") return;
    const timer = window.setTimeout(() => {
      setAnimationPhase(phase === "tracing" ? "answered" : "tracing");
    }, phase === "sending" ? 1100 : 3500);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const panel = transcript.current;
    if (!panel) return;
    if (phase === "tracing" && panel.scrollHeight > panel.clientHeight) {
      const scroll = animate(panel.scrollTop, panel.scrollHeight - panel.clientHeight, {
        duration: 0.18,
        ease: "easeOut",
        onUpdate: (position) => { panel.scrollTop = position; },
      });
      return () => scroll.stop();
    }
    panel.scrollTop = 0;
    if (phase !== "answered") return;
    const observer = new ResizeObserver(() => {
      panel.scrollTop = panel.scrollHeight;
    });
    if (panel.lastElementChild) observer.observe(panel.lastElementChild);
    return () => observer.disconnect();
  }, [phase]);

  return (
    <div className="flex min-w-0 flex-1 flex-col px-[10%] sm:px-[14%]">
      <div
        ref={transcript}
        className="min-h-0 flex-1 overflow-hidden pb-4 pt-12 [overflow-anchor:none]"
      >
        <p className={`${canAnimate ? styles.question : ""} ml-auto w-fit max-w-[90%] rounded-[18px] bg-[#e8f3ff] px-3.5 py-2 text-[#173051] sm:max-w-[80%]`}>
          Why was cooling unavailable after the standby pump was requested?
        </p>
        {phase !== "sending" && (
          <p className={`${styles.source} mt-2 flex items-center gap-1 py-1 text-xs text-zinc-900/70`}>
            <span className={phase === "tracing" ? styles.thinking : undefined}>
              {phase === "tracing" ? "Thinking" : "Logic"}: 1 source
            </span>
            <ChevronRight
              aria-hidden="true"
              className={`size-3.5 motion-safe:transition-transform ${phase === "tracing" ? "rotate-90" : ""}`}
            />
          </p>
        )}
        {phase === "tracing" && (
          <div className={`${styles.trace} grid min-w-0 max-w-[80%] grid-cols-1 gap-2 pb-2 text-xs sm:max-w-[70%]`}>
            <div>
              <h3 className="mb-1 font-bold">Trace 1: <code>CoolingReady</code></h3>
              <p>The duty pump stopped and flow was unconfirmed.</p>
            </div>
            <figure className={`${styles.diagram} min-w-0 rounded-lg border border-zinc-900/10 p-2.5`}>
              <figcaption className="mb-1.5 text-[11px] text-zinc-900/70">
                Cooling / PumpChangeover, rung 42
                <span className="block">Snapshot from 2 mins ago</span>
              </figcaption>
              <div className={styles.loading}>
                <Image
                  src={rung}
                  alt="Ladder diagram for CoolingReady, rung 42"
                  width={722}
                  height={244}
                  className="h-auto w-full"
                  unoptimized
                />
                <p className="mt-2 [overflow-wrap:anywhere]">
                  {traceComment.map((word, index) => (
                    <span
                      key={index}
                      className={styles.word}
                      style={{ animationDelay: `calc(var(--diagram-end) + ${(index + 1) * 30}ms)` }}
                    >
                      {word}{" "}
                    </span>
                  ))}
                </p>
              </div>
            </figure>
          </div>
        )}
        {phase === "answered" && <Diagnosis playback={canAnimate ? "streaming" : "static"} />}
      </div>
      <div className="mx-auto w-[84%] pb-3 pt-2">
        <div aria-hidden="true" className="flex items-center justify-between rounded-full border border-zinc-900/10 bg-white p-1.5 pl-3.5 text-xs text-zinc-500 shadow-sm">
          <span className="truncate">Message ChatPLC…</span>
          <ArrowUp className="size-7 shrink-0 rounded-full bg-zinc-900/15 p-1.5 text-white" />
        </div>
      </div>
    </div>
  );
}
