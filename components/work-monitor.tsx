import type {ReactNode} from "react";
import styles from "./work-monitor.module.css";

export const MONITOR_ASPECT = 1100 / 800;

export function WorkMonitor({children}: {children: ReactNode}) {
  return (
    <div className={styles.monitor}>
      <div className={styles.bezel}>{children}</div>
    </div>
  );
}
