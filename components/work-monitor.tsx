import type {ReactNode} from "react";
import styles from "./work-monitor.module.css";

export const MONITOR_ASPECT = 1100 / 800;

export function WorkMonitor({children, hardware, wideBezel}: {
  children: ReactNode;
  hardware?: "chatplc";
  wideBezel?: boolean;
}) {
  const classic = hardware === "chatplc";
  return (
    <div className={`${styles.monitor} ${classic ? styles.classic : ""}`}>
      <div className={styles.stand} aria-hidden="true">
        <div className={styles.base}>
          <div className={styles.face} />
          <div className={styles.surface} />
        </div>
        <div className={styles.post} />
      </div>
      <div className={styles.screen}>
        <div className={styles.bezel} data-wide={wideBezel || undefined}>{children}</div>
      </div>
      {classic && <div className={styles.hardware} aria-hidden="true" data-hardware="" />}
    </div>
  );
}
