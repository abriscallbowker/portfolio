import type {ReactNode} from "react";
import styles from "./work-monitor.module.css";

export const MONITOR_ASPECT = 1100 / 800;

export function WorkMonitor({children, hardware}: {children: ReactNode; hardware?: "chatplc"}) {
  const classic = hardware === "chatplc";
  return (
    <div className={`${styles.monitor} ${classic ? styles.classic : ""}`}>
      <div className={styles.stand} aria-hidden="true" />
      <div className={styles.bezel}>{children}</div>
      {classic && <div className={styles.hardware} aria-hidden="true" data-hardware="" />}
    </div>
  );
}
