"use client";

import {WorkTransition} from "@/components/work-transition";
import Image from "next/image";
import {useCallback, useState} from "react";

export function WorkCompany({company, logo, dates, titleAs: Title = "h2"}: {
  company: string;
  logo: string;
  dates: string;
  titleAs?: "h1" | "h2" | "p";
}) {
  const [fullyVisible, setFullyVisible] = useState(false);
  const observeHeader = useCallback((header: HTMLDivElement | null) => {
    if (!header) return;
    const observer = new IntersectionObserver((entries) => {
      setFullyVisible(entries[entries.length - 1].intersectionRatio === 1);
    }, {threshold: 1});
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Keep the name stable as the list scrolls. Only toggle shared movement.
  const isList = Title === "h2";
  return (
    <WorkTransition part="company" name={company} share={!isList || fullyVisible}>
      <div ref={isList ? observeHeader : undefined} className="flex w-fit flex-col items-start gap-3">
        {/* Safari can capture a blank icon on remount even when the image is cached. */}
        <Image
          src={logo}
          alt=""
          width={40}
          height={40}
          loading="eager"
          decoding="sync"
          className={`size-10 rounded-lg object-cover ${logo === "/icons/prax.webp" ? "bg-inset p-1.5" : ""}`}
        />
        <div className="flex flex-col items-start gap-1">
          <Title className="text-body-md whitespace-nowrap font-medium text-ink">{company}</Title>
          <p className="text-body-sm text-subdued">{dates}</p>
        </div>
      </div>
    </WorkTransition>
  );
}
