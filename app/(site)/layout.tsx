"use client";

import {PageFade, SiteEnter} from "@/components/page-fade";
import {ProfileIntro} from "@/components/profile-intro";
import {SiteFooter} from "@/components/site-footer";
import {WritingFilterProvider} from "@/components/writing-filter";
import {useWorkModal} from "@/lib/use-media-query";
import {usePathname} from "next/navigation";

export default function SiteLayout({children, project}: LayoutProps<"/">) {
  const viewingProject = usePathname().startsWith("/work/");
  const modal = useWorkModal();
  if (viewingProject && !modal) return project;

  return (
    <WritingFilterProvider>
      <SiteEnter>
        <main className="flex flex-1 flex-col items-center gap-6 pb-48 pt-16 has-[[data-contact]]:pb-0 sm:pt-24 [overflow-anchor:none]">
          {/* Positioned above the page content so the category menu isn't
              trapped under it while ancestor fades create stacking
              contexts. */}
          <div className="relative z-40 w-full [overflow-anchor:none]" data-site-header>
            <ProfileIntro showTabs />
          </div>
          <PageFade>{children}</PageFade>
        </main>
        {!viewingProject && <SiteFooter />}
      </SiteEnter>
      {viewingProject && project}
    </WritingFilterProvider>
  );
}
