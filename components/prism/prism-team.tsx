import { ChevronDownIcon, PlusIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import type { ReactNode } from "react";

import dele from "./dele-avatar.webp";
import prismIcon from "./prism-icon.png";
import styles from "./prism-team.module.css";
import sam from "./sam-avatar.webp";

const avatars = {
  Prism: <Image src={prismIcon} alt="" width={20} height={20} />,
  "Alex Shaw": <span style={{ background: "#484848" }}>AS</span>,
  "Maya Chen": <span style={{ background: "#646464" }}>MC</span>,
  "Liam Evans": <span style={{ background: "#3c3c3c" }}>LE</span>,
  "Dele Adebayo": <Image src={dele} alt="" width={20} height={20} />,
  "Sam Patel": <Image src={sam} alt="" width={20} height={20} />,
};

const conversations = [
  { name: "Caster 2 team", members: ["Dele Adebayo", "Alex Shaw"], others: 2 },
  { name: "Melt shop", members: ["Sam Patel", "Liam Evans"], others: 2 },
  { name: "Quality team", members: ["Alex Shaw", "Maya Chen"], others: 0 },
  {
    name: "Shift handover",
    members: ["Dele Adebayo", "Liam Evans"],
    others: 3,
  },
  { name: "Dele Adebayo", members: ["Dele Adebayo"], others: 0 },
] as const;

const messages = [
  [
    "07:39",
    "Sam Patel",
    <>
      <span className={styles.mention}>@Prism</span> why did flow drop on loop B overnight?
    </>,
  ],
  [
    "07:40",
    "Prism",
    "A blocked nozzle cut flow to 81% of setpoint. Dele cleared it at 03:15 and flow returned to normal.",
  ],
  ["07:41", "Alex Shaw", "Thanks. I’ll check the nozzle again at 09:00."],
] as const;

export default function PrismTeam({ children }: { children: ReactNode }) {
  return (
    <div className={styles.team}>
      <div className={styles.roster}>
        <strong>Team</strong>
        <div className={styles.groups}>
          Groups &amp; DMs
          <PlusIcon width={16} />
        </div>
        {conversations.map(({ name, members, others }) => (
          <div className={styles.row} key={name}>
            <strong>{name}</strong>
            <div className={styles.avatars}>
              {members.map((member) => (
                <span key={member}>{avatars[member]}</span>
              ))}
              {others > 0 && <span>+{others}</span>}
            </div>
            {name === "Melt shop" && <span className={styles.unread} />}
          </div>
        ))}
      </div>
      <div className={styles.chat}>
        <div className={styles.title}>
          {conversations[0].name}
          <ChevronDownIcon width={12} />
        </div>
        <div className={styles.transcript}>
          {messages.map(([time, sender, message]) => (
            <div className={styles.bubble} key={time}>
              <div className={styles.sender}>
                {avatars[sender]}
                {sender}
              </div>
              {message}
              <time>{time}</time>
            </div>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
