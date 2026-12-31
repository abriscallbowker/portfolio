import {WorkTransition} from "@/components/work-transition";
import Image from "next/image";

function WorkCompanyIcon({company, logo}: {company: string; logo: string}) {
  // Safari can capture a blank icon on remount even when the image is cached.
  return (
    <WorkTransition part="icon" name={company}>
      <Image
        src={logo}
        alt=""
        width={40}
        height={40}
        loading="eager"
        decoding="sync"
        className={`size-10 rounded-lg object-cover ${logo === "/icons/prax.webp" ? "bg-inset p-1.5" : ""}`}
      />
    </WorkTransition>
  );
}

export function WorkCompany({company, logo, dates, titleAs: Title = "h2"}: {
  company: string;
  logo: string;
  dates: string;
  titleAs?: "h1" | "h2" | "p";
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <WorkCompanyIcon company={company} logo={logo} />
      <div className="flex flex-col items-start gap-1">
        <WorkTransition part="company" name={company}>
          <Title className="text-body-md whitespace-nowrap font-medium text-ink">{company}</Title>
        </WorkTransition>
        <WorkTransition part="date" name={company}>
          <p className="text-body-sm text-subdued">{dates}</p>
        </WorkTransition>
      </div>
    </div>
  );
}
