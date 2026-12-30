import {WorkDevice} from "@/components/work-media";
import type {WorkGroup} from "@/content/work";
import Image from "next/image";
import Link from "next/link";

export function WorkList({groups}: {groups: WorkGroup[]}) {
  return (
    <div className="site-column flex flex-col gap-12 px-4 pt-2">
      {groups.map(({company, logo, dates, projects}, index) => (
        <section
          key={company}
          aria-label={company}
          className="flex items-start gap-5 py-2 sm:gap-8"
        >
          <header className="flex w-32 shrink-0 flex-col items-start gap-3">
            <Image
              src={logo}
              alt=""
              width={40}
              height={40}
              className={`size-10 rounded-lg object-cover ${logo === "/icons/prax.webp" ? "bg-inset p-1.5" : ""}`}
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-body-md whitespace-nowrap font-medium text-ink">{company}</h2>
              <p className="text-body-sm text-subdued">{dates}</p>
            </div>
          </header>
          <div className="flex min-w-0 max-w-[330px] flex-1 flex-col gap-10">
            {projects.map((item, projectIndex) => (
              <Link
                key={item.id}
                href={`/work/${item.title.toLowerCase()}`}
                className="flex flex-col gap-5 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <WorkDevice item={item} eager={index === 0 && projectIndex === 0} />
                <span className="sr-only">{item.title}</span>
                <p className="text-body-sm text-balance text-subdued">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
