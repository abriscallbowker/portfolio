import {WorkDevice} from "@/components/work-media";
import {WorkTransition} from "@/components/work-transition";
import type {WorkGroup} from "@/content/work";
import {WorkCompanyIcon} from "@/components/work-company-icon";
import Link from "next/link";

export function WorkList({groups}: {groups: WorkGroup[]}) {
  return (
    <div className="site-column px-4 pt-2">
      <div className="relative flex flex-col gap-20 px-px py-4 [--company-width:9rem] sm:[--company-width:10rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-x border-ink/5 [mask-image:linear-gradient(transparent,black_4rem,black_calc(100%-4rem),transparent)]"
        >
          <div className="ml-[var(--company-width)] h-full w-px bg-ink/5" />
        </div>
        {groups.map(({company, logo, dates, projects}, index) => (
          <section
            key={company}
            aria-label={company}
            className="grid grid-cols-[var(--company-width)_minmax(0,1fr)] items-start"
          >
            <header className="flex flex-col items-start gap-3 pl-2 sm:pl-4">
              <WorkCompanyIcon company={company} logo={logo} />
              <div className="flex flex-col items-start gap-1">
                <WorkTransition part="company" name={company}>
                  <h2 className="text-body-md whitespace-nowrap font-medium text-ink">{company}</h2>
                </WorkTransition>
                <WorkTransition part="date" name={company}>
                  <p className="text-body-sm text-subdued">{dates}</p>
                </WorkTransition>
              </div>
            </header>
            <div className="flex min-w-0 flex-col items-center gap-10 px-3 sm:px-6">
              {projects.map((item, projectIndex) => (
                <Link
                  key={item.id}
                  href={`/work/${item.title.toLowerCase()}`}
                  className="flex w-full max-w-[330px] flex-col gap-5 rounded-lg text-center focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <WorkTransition part="device" name={item.id}>
                    <WorkDevice item={item} eager={index === 0 && projectIndex === 0} />
                  </WorkTransition>
                  <span className="sr-only">{item.title}</span>
                  <WorkTransition part="heading" name={item.id}>
                    <p className="work-subtitle text-body-sm text-balance text-subdued">{item.description}</p>
                  </WorkTransition>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
