"use client";

import {AboutCanvas, type Placement} from "@/components/about-canvas";
import {DesignTimer, HomeLocation} from "@/components/site-footer";
import {WritingVideo} from "@/components/writing-video";
import {socials} from "@/lib/site";
import {ArrowUpRightIcon, ClockIcon, MapPinIcon} from "@heroicons/react/24/outline";
import Image from "next/image";
import styles from "./about-canvas.module.css";

// Each placement gives the centre (x%, y%) and rotation for wide and narrow boards.
const links: Partial<Record<(typeof socials)[number]["icon"], Placement>> = {
  x:        {wide: [45, 21, 5], narrow: [26, 33, -5]},
  linkedin: {wide: [77, 40, -4], narrow: [31, 51, 3]},
  github:   {wide: [21, 73, -5], narrow: [29, 68, -4]},
  email:    {wide: [50, 78, -4], narrow: [33, 89, 4]},
};

function Snapshot({name, alt}: {name: string; alt: string}) {
  return (
    <div className={styles.photo}>
      <Image
        src={`/about/${name}.webp`}
        alt={alt}
        fill
        loading="eager"
        sizes="min(77vw, 45vh)"
        draggable={false}
        className="rounded-[5px] object-cover"
      />
    </div>
  );
}

function CanvasLink({item}: {item: (typeof socials)[number]}) {
  return (
    <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white py-2 pr-3 pl-2.5 text-[14px] leading-5 whitespace-nowrap shadow-[0_2px_4px_#0000000a,0_1px_1px_#00000008] max-sm:text-[13px] max-[370px]:gap-1 max-[370px]:px-2 max-[370px]:text-xs">
      <Image
        src={`/icons/${item.icon}.svg`}
        alt=""
        width={20}
        height={20}
        draggable={false}
        className="size-5"
      />
      {item.handle}
      <a
        href={item.href}
        aria-label={`${item.title}: ${item.handle}`}
        {...(item.href.startsWith("http") ? {target: "_blank", rel: "noreferrer"} : {})}
        draggable={false}
        className="-my-1 -mr-2 -ml-1 grid size-7 place-items-center rounded-lg text-subdued hover:bg-inset hover:text-ink"
      >
        <ArrowUpRightIcon className="size-3.5" strokeWidth={1.8} />
      </a>
    </div>
  );
}

export function CanvasBio() {
  return (
    <AboutCanvas
      items={[
        {
          id: "prax", resizeRatio: 16 / 9, wide: [69, 16, 5], narrow: [24, 14, 5],
          content: (
            <div className={styles.video}>
              <WritingVideo src="/prax-loop.mp4" width={192} height={108} alt="Prax Industries showreel" />
            </div>
          ),
        },
        {
          id: "interests", wide: [80, 73, 7], narrow: [79, 69, 6],
          content: <p className={styles.note}>In my spare time, I enjoy running, making music, and cinema.</p>,
        },
        {
          id: "mountain", resizeRatio: 4 / 5, wide: [16, 28, -11], narrow: [66, 16, -9],
          content: <Snapshot name="mont-blanc" alt="Mont Blanc" />,
        },
        {
          id: "running", resizeRatio: 4 / 5, wide: [26, 36, 9], narrow: [81, 25, 10],
          content: <Snapshot name="manchester-half" alt="Manchester Half Marathon" />,
        },
        ...socials.flatMap((item) => {
          const placement = links[item.icon];
          return placement
            ? [{id: item.icon, interactive: true, ...placement, content: <CanvasLink item={item} />}]
            : [];
        }),
        {
          id: "location", interactive: true, wide: [13, 102, 1], narrow: [26, 104, -2],
          content: <HomeLocation icon={<MapPinIcon className="size-4" />} />,
        },
        {
          id: "timer", interactive: true, wide: [88, 102, -2], narrow: [77, 104, 2],
          content: <DesignTimer icon={<ClockIcon className="size-4" />} />,
        },
      ]}
    />
  );
}
