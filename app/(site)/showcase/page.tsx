import {ShowcaseCarousel} from "@/components/showcase-carousel";
import {showcase} from "@/content/showcase";

export const metadata = {title: "Showcase"};

export default function ShowcasePage() {
  return (
    <div className="w-full">
      <ShowcaseCarousel items={showcase} />
    </div>
  );
}
