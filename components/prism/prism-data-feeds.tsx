import {
  ChevronDownIcon,
  CircleStackIcon,
  CpuChipIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SwatchIcon,
  UserCircleIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { CubeIcon } from "@heroicons/react/24/solid";
import { FaSalesforce } from "react-icons/fa";
import { GrOracle } from "react-icons/gr";
import { SiPostgresql, SiSap } from "react-icons/si";

import styles from "./prism-pages.module.css";

function AgentRobotIcon() {
  const head =
    "M7.5 6h9A4.5 4.5 0 0 1 21 10.5v5a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 15.5v-5A4.5 4.5 0 0 1 7.5 6Z";
  const eyes =
    "M8 12a1 1 0 0 1 2 0v1.5a1 1 0 0 1-2 0ZM14 12a1 1 0 0 1 2 0v1.5a1 1 0 0 1-2 0Z";
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path
        d="M12 3.5V6M1.5 12v2m21-2v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d={head} fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d={eyes} />
    </svg>
  );
}

const sections = [
  { label: "Account", icon: UserCircleIcon },
  { label: "Appearance", icon: SwatchIcon },
  { label: "Models", icon: CpuChipIcon },
  { label: "Agent Memories", icon: AgentRobotIcon },
  { label: "Workspace Data", icon: CircleStackIcon },
  { label: "Data Feeds", icon: CubeIcon },
  { label: "Members", icon: UsersIcon },
];
const connections = [
  {
    name: "PostgreSQL",
    source: "Database · Production records",
    logo: SiPostgresql,
    colour: "#336791",
  },
  {
    name: "SAP",
    source: "ERP · Materials and stock",
    logo: SiSap,
    colour: "#0070ad",
  },
  {
    name: "Oracle",
    source: "ERP · Purchasing",
    logo: GrOracle,
    colour: "#c74634",
  },
  {
    name: "Salesforce",
    source: "CRM · Customer orders",
    logo: FaSalesforce,
    colour: "#008fc9",
  },
];

const devices = [
  {
    name: "Caster spray cooling",
    model: "Rockwell ControlLogix 5580",
    location: "Caster 2",
  },
  {
    name: "Furnace power & tapping",
    model: "Siemens SIMATIC S7-1500",
    location: "Melt shop",
  },
  {
    name: "Scrap weighbridge",
    model: "Siemens SIMATIC S7-1200",
    location: "Scrap receiving",
  },
  {
    name: "Crane travel & hoist",
    model: "Rockwell CompactLogix 5380",
    location: "Rail unloading",
  },
  {
    name: "Charge bucket weighing",
    model: "Siemens SIMATIC S7-1200",
    location: "Charge bucket bay",
  },
  {
    name: "Alloy dosing",
    model: "Rockwell CompactLogix 5380",
    location: "Alloy store",
  },
  {
    name: "Electrode positioning",
    model: "Siemens SIMATIC S7-1500",
    location: "Melt shop",
  },
  {
    name: "Fume extraction",
    model: "Schneider Modicon M580",
    location: "Baghouse",
  },
  {
    name: "Ladle transfer",
    model: "Rockwell ControlLogix 5580",
    location: "Ladle bay",
  },
  {
    name: "Mould oscillation",
    model: "Siemens SIMATIC S7-1500",
    location: "Caster 1",
  },
  {
    name: "Strand withdrawal",
    model: "Rockwell ControlLogix 5580",
    location: "Caster 2",
  },
  {
    name: "Billet cut-to-length",
    model: "Siemens SIMATIC S7-1500",
    location: "Torch cutting bay",
  },
  {
    name: "Cooling bed transfer",
    model: "Rockwell CompactLogix 5380",
    location: "Billet cooling beds",
  },
  {
    name: "Cooling water circulation",
    model: "Schneider Modicon M580",
    location: "Pump house",
  },
  {
    name: "Scale pit filtration",
    model: "Siemens SIMATIC S7-1200",
    location: "Water treatment",
  },
  {
    name: "Bundle weighing",
    model: "Rockwell CompactLogix 5380",
    location: "Dispatch",
  },
];

export default function PrismDataFeeds() {
  return (
    <div className={styles.settings}>
      <div className={styles.navigation}>
        <strong>Settings</strong>
        {sections.map(({ label, icon: Icon }) => (
          <span
            key={label}
            className={label === "Data Feeds" ? styles.active : undefined}
          >
            <Icon />
            {label}
          </span>
        ))}
      </div>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>Data Feeds</div>
          <div className={styles.actions}>
            <span>
              <PlusIcon />
              Add Integration
            </span>
          </div>
        </div>
        <div className={styles.quality}>
          <strong>Event quality</strong>
          <small>Last 24 hours</small>
          <ChevronDownIcon width={14} />
        </div>
        <ul className={styles.connections}>
          {connections.map(({ name, source, logo: Logo, colour }) => (
            <li key={name}>
              <span className={styles.logo}>
                <Logo size={23} color={colour} />
              </span>
              <div>
                <strong>{name}</strong>
                <small>{source}</small>
              </div>
              <span className={styles.status}>Connected</span>
            </li>
          ))}
        </ul>
        <div className={styles.integrations}>
          <strong>Custom Integrations</strong>
          <span className={styles.search}>
            <MagnifyingGlassIcon width={16} />
          </span>
          <div className={styles.toggle}>
            <span>PLCs</span>
            <span>Cameras</span>
          </div>
        </div>
        <div className={styles.table}>
          <table>
            <thead>
              <tr>
                <th>Device</th>
                <th>Location</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {devices.map(({ name, model, location }) => (
                <tr key={name}>
                  <th>
                    {name}
                    <small>{model}</small>
                  </th>
                  <td>{location}</td>
                  <td>
                    <span className={styles.status}>Connected</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
