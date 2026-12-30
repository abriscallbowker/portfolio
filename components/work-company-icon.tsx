import {WorkTransition} from "@/components/work-transition";
import Image from "next/image";

export function WorkCompanyIcon({company, logo}: {company: string; logo: string}) {
  return (
    <WorkTransition part="icon" name={company}>
      <Image
        src={logo}
        alt=""
        width={40}
        height={40}
        className={`size-10 rounded-lg object-cover ${logo === "/icons/prax.webp" ? "bg-inset p-1.5" : ""}`}
      />
    </WorkTransition>
  );
}
