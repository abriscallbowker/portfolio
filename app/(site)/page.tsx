import {WorkList} from "@/components/work-list";
import {work} from "@/content/work";

export default function WorkPage() {
  return <WorkList groups={work} />;
}
