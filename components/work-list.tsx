import {WorkDevice} from "@/components/work-media";
import {WorkTransition} from "@/components/work-transition";
import type {WorkGroup} from "@/content/work";
import {WorkCompany} from "@/components/work-company";
import {WorkLink} from "@/components/work-link";

export function WorkList({groups}: {groups: WorkGroup[]}) {
  return (
    <div className="site-column px-4 pt-2">
      <div className="relative flex flex-col gap-20 px-px py-4 [--company-width:9rem] sm:[--company-width:10rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-x border-ink/5 [mask-image:linear-gradient(transparent,black_2rem,black_calc(100%-2rem),transparent)]"
        >
          <div className="ml-[var(--company-width)] h-full w-px bg-ink/5" />
        </div>
        {groups.map(({company, logo, dates, projects}, index) => (
          <section
            key={company}
            aria-label={company}
            className="grid grid-cols-[var(--company-width)_minmax(0,1fr)] items-start"
          >
            <header className="pl-2 sm:pl-4">
              <WorkCompany company={company} logo={logo} dates={dates} />
            </header>
            <div className="flex min-w-0 flex-col items-center gap-10 px-3 sm:px-6">
              {projects.map((item, projectIndex) => (
                <WorkLink key={item.id} href={`/work/${item.title.toLowerCase()}`}>
                  <WorkTransition part="device" name={item.id}>
                    <WorkDevice item={item} eager={index === 0 && projectIndex === 0} />
                  </WorkTransition>
                  <span className="sr-only">{item.title}</span>
                  <WorkTransition part="subtitle" name={item.id}>
                    <p className="work-subtitle mx-auto w-fit text-body-sm text-balance text-subdued">{item.description}</p>
                  </WorkTransition>
                </WorkLink>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
