import {WorkCarousel} from "@/components/work-carousel";
import {work} from "@/content/work";

export const metadata = {title: "Work"};

export default function WorkPage() {
  return (
    <div className="w-full">
      <WorkCarousel items={work} />
    </div>
  );
}
