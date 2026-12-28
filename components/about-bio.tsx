"use client";

import { SocialLinks } from "@/components/social-links";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

export function AboutBio() {
  const preview = useRef<HTMLVideoElement>(null);

  return (
    <div className="flex flex-col gap-8 text-body-md text-ink">
      <div className="flex flex-col gap-5 px-4">
        <p className="flex flex-wrap items-center">
          Designer at
          <Link
            href="/writing/joining-prax"
            scroll={false}
            prefetch={false}
            onPointerEnter={() => {
              const video = preview.current;
              if (video?.offsetWidth) void video.play().catch(() => {});
            }}
            onPointerLeave={() => preview.current?.pause()}
            className="group relative ml-[8px] inline-flex items-center gap-1.5"
          >
            <span className="inline-flex items-center gap-1.5 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60">
              <Image
                src="/icons/prax.webp"
                alt=""
                width={18}
                height={18}
                className="size-[18px] shrink-0 rounded-[4px] object-cover"
              />
              Prax Industries.
            </span>
            <video
              ref={preview}
              preload="none"
              muted
              loop
              playsInline
              aria-hidden="true"
              width={64}
              height={36}
              className="pointer-events-none absolute top-1/2 left-full ml-2 hidden w-16 -translate-y-1/2 origin-left scale-75 rounded-md opacity-0 transition-[scale,opacity] duration-100 ease-out group-hover:duration-[400ms,100ms] group-hover:ease-[cubic-bezier(0.34,1.8,0.64,1),ease-out] group-hover:scale-100 group-hover:opacity-100 group-active:scale-90 group-active:duration-75 group-active:ease-out motion-reduce:transition-none md:pointer-fine:block"
            >
              <source
                src="/prax-loop.mp4"
                type="video/mp4"
                media="(min-width: 810px) and (hover: hover) and (pointer: fine)"
              />
            </video>
          </Link>
        </p>
        <p>Building the agentic platform for the real world.</p>
        <p>Previously worked at Caura and JPMorgan.</p>
        <p>In my spare time, I enjoy running, making music, and cinema.</p>
      </div>
      <SocialLinks />
    </div>
  );
}
