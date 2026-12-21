import {AboutBio} from "@/components/about-bio";
import {HomeFooter} from "@/components/site-footer";

export default function AboutPage() {
  return (
    <>
      <div className="site-column flex w-full flex-col gap-10">
        <AboutBio />
      </div>
      <HomeFooter />
    </>
  );
}
