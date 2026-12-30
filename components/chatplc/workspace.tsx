import { LuCheck as Check, LuPlus as Plus, LuUserRound as UserRound } from "react-icons/lu";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/use-media-query";
import icon from "./chatplc-icon.svg";
import rockwell from "./rockwell-icon.png";
import HeroChat from "./hero-chat";
import styles from "./workspace.module.css";

const tags = [
  ["DutyRunning", "BOOL", "False"],
  ["StandbyRunning", "BOOL", "True"],
  ["MotorTemp", "REAL", "102.5 °C"],
  ["PrimaryFlow", "REAL", "12.4 L/min"],
  ["FlowProved", "BOOL", "False"],
  ["CoolingReady", "BOOL", "False"],
];

function InstallationSetup() {
  const reducedMotion = usePrefersReducedMotion();
  const [tagCount, setTagCount] = useState(0);
  const connected = reducedMotion ? tags.length : tagCount;
  const allTagsConnected = connected === tags.length;

  useEffect(() => {
    if (allTagsConnected) return;
    const timer = window.setTimeout(() => setTagCount(connected + 1), 550);
    return () => window.clearTimeout(timer);
  }, [allTagsConnected, connected]);

  return (
    <div className="mx-auto w-[82%] max-w-[740px] pt-12">
      <h3 className="text-2xl font-semibold tracking-tight">Installation setup</h3>
      <p className="mt-1 text-sm text-zinc-500">
        <span className="font-medium text-zinc-900">PLC 1 of 12</span> on the network
      </p>
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-zinc-200 p-4">
        <Image
          src={rockwell}
          alt="Rockwell Automation"
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-lg bg-[#cd163f] p-2"
        />
        <div>
          <p className="font-medium">Cooling ControlLogix</p>
          <p className="text-xs text-zinc-500">192.168.1.10</p>
        </div>
        <span
          className={`ml-auto flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
            allTagsConnected ? "bg-emerald-50 pl-2.5 text-emerald-700" : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {allTagsConnected ? (
            <>
              <Check className={`${styles.check} size-3.5 text-emerald-600`} aria-hidden="true" />
              Connected
            </>
          ) : (
            <span>
              Connecting
              {[0, 0.14, 0.28].map((delay) => (
                <motion.span
                  key={delay}
                  initial={{ opacity: 0.2 }}
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ delay, duration: 0.75, ease: "easeInOut", repeat: Infinity }}
                >
                  .
                </motion.span>
              ))}
            </span>
          )}
        </span>
      </div>
      <div className="mt-7 flex justify-between font-medium">
        <span>{allTagsConnected ? "All tags connected" : "Connecting to tags…"}</span>
        <span className="text-zinc-500">{connected} / {tags.length}</span>
      </div>
      <div className="my-3 h-1 overflow-hidden rounded-full bg-zinc-100">
        <div className={`${styles.progress} h-full origin-left bg-zinc-900`} style={{ transform: `scaleX(${connected / tags.length})` }} />
      </div>
      <div className="mt-5 divide-y divide-zinc-100 rounded-xl border border-zinc-200">
        <div className="grid grid-cols-[2fr_1fr_1fr] bg-zinc-50 px-5 py-2 text-xs text-zinc-500">
          <span>Tag name</span><span>Type</span><span>Live value</span>
        </div>
        {tags.map(([name, type, reading], index) => (
          <div key={name} className="grid grid-cols-[2fr_1fr_1fr] items-center px-5 py-3">
            <span className="flex items-center gap-3 font-mono text-[13px]">
              {index < connected ? (
                <Check className={`${styles.check} size-4 text-emerald-600`} />
              ) : (
                <span className="size-4 rounded-full border border-zinc-200" />
              )}
              {name}
            </span>
            <span className="text-zinc-500">{type}</span>
            <span className="tabular-nums">
              {index < connected ? <span className={styles.reading}>{reading}</span> : "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChatPLCWorkspace({ screen }: { screen: "setup" | "chat" }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const desktop = frame.current;
    if (!desktop) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = Math.min(width / 660, height / 640);
      if (scale > 0) desktop.style.setProperty("--scale", String(scale));
    });
    observer.observe(desktop);
    return () => observer.disconnect();
  }, [screen]);

  return (
    <div
      ref={frame}
      inert
      data-screen={screen}
      className="pointer-events-none h-full select-none overflow-hidden rounded-[calc(12px*min(1,var(--scale,1)))] border border-[#c5c5c3] bg-white pb-[var(--mockup-bleed)] shadow-[0_4px_24px_rgb(0_0_0/8%)]"
    >
      <div className="flex h-[calc(100%/var(--scale,1))] w-[calc(100%/var(--scale,1))] origin-top-left scale-[var(--scale,1)] text-left text-sm leading-relaxed text-zinc-900 [&_code]:rounded [&_code]:bg-zinc-900/[0.08] [&_code]:px-1">
        <div aria-hidden="true" className="flex w-12 shrink-0 flex-col items-center gap-3.5 border-r border-zinc-900/10 bg-[#efeff0] py-5">
          <Image src={icon} alt="" className="size-5" loading="eager" />
          <div className="grid size-9 place-items-center rounded-lg bg-zinc-900 text-white">
            <Plus className="size-[18px]" />
          </div>
          <UserRound className="mt-auto size-7 rounded-full bg-zinc-900/10 p-1.5" />
        </div>
        {screen === "setup" ? <InstallationSetup /> : <HeroChat />}
      </div>
    </div>
  );
}
