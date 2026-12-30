import {
  AdjustmentsHorizontalIcon,
  ChatBubbleOvalLeftIcon,
  ChevronLeftIcon,
  CircleStackIcon,
  ClockIcon,
  PauseIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import type { ReactNode } from "react";

import styles from "./prism-pages.module.css";

const steps = [
  { label: "Trigger", title: "Every day at 06:30", icon: ClockIcon },
  {
    label: "Data source",
    title: "Read the deployed heat schedule",
    icon: CircleStackIcon,
  },
  {
    label: "Action",
    title: "Summarise grades, scrap mix and basket loading order",
    icon: AdjustmentsHorizontalIcon,
  },
  {
    label: "Output",
    title: "Post the summary in Prism chat",
    icon: ChatBubbleOvalLeftIcon,
  },
];

export default function PrismWorkflow({ children }: { children: ReactNode }) {
  return (
    <div className={styles.workflow}>
      <div className={styles.page}>
        <div className={styles.back}>
          <ChevronLeftIcon width={14} />
          Workflows
        </div>
        <div className={styles.header}>
          <div>Send the daily charge plan</div>
          <div className={styles.actions}>
            <span>
              <PauseIcon />
              Pause Workflow
            </span>
            <span>
              <PencilSquareIcon />
              Edit Workflow
            </span>
          </div>
        </div>
        <ol className={styles.diagram}>
          {steps.map(({ label, title, icon: Icon }) => (
            <li key={label}>
              <span>
                <Icon width={17} />
              </span>
              <div>
                <small>{label}</small>
                <strong>{title}</strong>
              </div>
              {label === "Output" && (
                <div className={styles.latest}>View latest</div>
              )}
            </li>
          ))}
        </ol>
      </div>
      {children}
    </div>
  );
}
