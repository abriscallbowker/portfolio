import {WritingList} from "@/components/writing-list";
import {posts} from "@/content/writing";
import {site} from "@/lib/site";
import type {Metadata} from "next";

export const metadata: Metadata = {
  title: "Writing",
  description: site.description,
};

export default function WritingPage() {
  return (
    <div className="site-column w-full -mb-48 pb-10">
      <WritingList posts={posts} filterable />
    </div>
  );
}
