import type {ScreenshotItem} from "@/lib/screenshot-media";
import prism from "./prism.webp";
import chatplcLight from "./chatplc.webp";
import chatplcDark from "./chatplc-dark.webp";
import archive from "./archive.webp";
import caura from "./caura.png";
import jpmorgan from "./jpmorgan.webp";

import type {Article} from "@/lib/writing";
import archiveArticle from "@/content/writing/archive";
import cauraArticle from "@/content/writing/caura";
import maps from "@/content/writing/caura/maps.webp";
import insurance from "@/content/writing/caura/insurance.webp";
import carplay from "@/content/writing/caura/carplay.webp";

function gallery(article: Article) {
  return article.body.filter(
    (block): block is ScreenshotItem["gallery"][number] =>
      typeof block === "object" && "type" in block &&
      (block.type === "image" || block.type === "video"),
  );
}

// Keep the other images in article order, then close with the integrations.
const cauraIntegrations = [maps, insurance, carplay];
function integrationOrder({src}: ScreenshotItem["gallery"][number]) {
  return cauraIntegrations.findIndex((image) => image === src);
}

export const work: ScreenshotItem[] = [
  {
    id: "fa75a6ee-e63f-4928-a09e-f1f85606075c",
    title: "Prism",
    closingLogo: "Prism",
    type: "monitor",
    date: {year: 2026, end: "Present"},
    description: "The agentic platform for physical industries.",
    gallery: [
      {
        type: "video",
        src: "/videos/prism/smart-summary.b175ae1ec978.mp4",
        caption: "Home Tab (Smart Summary & Agent Chat)",
        width: 2998,
        height: 1660,
        alt: "Prism’s Smart Summary proposes a rebar mix and offers to create a heat report.",
      },
      {
        type: "video",
        src: "/videos/prism/agent-output.31f768aac3f9.mp4",
        caption: "Omnipresent Agent",
        width: 2998,
        height: 1660,
        alt: "Prism generates a heat report in chat and saves it to the library.",
      },
      {
        type: "video",
        src: "/videos/prism/team-chat.5ff9324bd1e3.mp4",
        caption: "Team Collaboration",
        width: 2998,
        height: 1660,
        alt: "A team member asks Prism to investigate energy use in the melt shop chat.",
      },
      {
        type: "video",
        src: "/videos/prism/library.27de2c0bede5.mp4",
        caption: "Organised Library",
        width: 2998,
        height: 1660,
        alt: "Browsing the Prism library and opening the sharing options for a production report.",
      },
      {
        type: "video",
        src: "/videos/prism/workflow.c5ffdb6a5433.mp4",
        caption: "Custom Workflows",
        width: 2998,
        height: 1660,
        alt: "Reviewing scheduled and event-triggered workflows in Prism.",
      },
      {
        type: "video",
        src: "/videos/prism/search.c0370ca7e5f1.mp4",
        caption: "Unified Search",
        width: 3002,
        height: 1660,
        alt: "Searching in Prism.",
      },
      {
        type: "video",
        src: "/videos/prism/settings.e8c4cd58f60d.mp4",
        caption: "Custom Data Settings",
        width: 2998,
        height: 1660,
        alt: "Exploring data feeds and managing agent memories in Prism settings.",
      },
    ],
    image: prism,
    alt: "Prism’s Smart Summary showing a proposed rebar mix and a prompt to create a heat report.",
  },
  {
    id: "4ceb7f6c-4417-439c-85fa-1d9071ba8da6",
    title: "ChatPLC",
    closingLogo: "ChatPLC",
    type: "monitor",
    hardware: "chatplc",
    date: {year: 2026},
    description: "Local AI for debugging industrial equipment.",
    gallery: [
      {
        type: "image",
        src: chatplcLight,
        alt: "ChatPLC’s new chat screen in light mode.",
      },
      {
        type: "video",
        src: "/videos/chatplc/setup.3e4ef4ed87e9.mp4",
        width: 2000,
        height: 1108,
        alt: "ChatPLC connects to a ControlLogix PLC and displays live values for six cooling system tags.",
      },
      {
        type: "video",
        src: "/videos/chatplc/debug.a22011f70f51.mp4",
        width: 2000,
        height: 1108,
        alt: "ChatPLC traces the ladder logic and explains why cooling failed after the standby pump started.",
      },
    ],
    image: chatplcDark,
    alt: "ChatPLC’s new chat screen in dark mode with the local AI device in front of the monitor.",
  },
  {
    id: "10eb9fcc-5a1d-41ab-9288-6d856a0263f5",
    title: "Archive",
    type: "mobile",
    date: {year: 2025},
    description: "A private archive for friends & family.",
    gallery: gallery(archiveArticle),
    image: archive,
    alt: "Screenshot of the Archive home screen.",
  },
  {
    id: "c880418a-f70a-4eec-97d7-7a7a13585007",
    title: "Caura",
    type: "mobile",
    date: {year: 2021, end: 2024},
    description: "Helping drivers manage their vehicles.",
    gallery: gallery(cauraArticle).sort((a, b) => integrationOrder(a) - integrationOrder(b)),
    image: caura,
    alt: "Screenshot of the Caura home screen",
  },
  {
    id: "27b46277-6348-4f7c-aa55-93c92fe7a230",
    title: "JPMorgan",
    type: "monitor",
    wideBezel: true,
    date: {year: 2019},
    description: "Automated reconciliation workflow for FX trades.",
    footnote: "Visual reference, not accurate proprietary workflow",
    gallery: [],
    image: jpmorgan,
    alt: "Alteryx workflow matching FX trades to confirmations and routing discrepancies for review.",
  },
];
