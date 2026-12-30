import type {ScreenshotItem} from "@/lib/screenshot-media";
import prism from "./prism.webp";
import prismSummary from "./prism-summary.webp";
import prismChat from "./prism-chat.webp";
import prismTeam from "./prism-team.webp";
import prismLibrary from "./prism-library.webp";
import prismWorkflow from "./prism-workflow.webp";
import prismDataFeeds from "./prism-data-feeds.webp";
import chatplc from "./chatplc.webp";
import caura from "./caura.png";

import type {Article} from "@/lib/writing";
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
    type: "monitor",
    date: {year: 2026, end: "Present"},
    description: "The agentic platform for physical industries.",
    gallery: [
      {
        type: "image",
        src: prismSummary,
        alt: "Prism’s Smart Summary in dark mode with a proposed rebar mix and heat report.",
      },
      {
        type: "image",
        src: prismChat,
        alt: "A chat with Prism showing when the spray flow dropped below the alert threshold and recovered.",
      },
      {
        type: "image",
        src: prismTeam,
        alt: "The melt shop team discusses energy use and records a ladle delay in the shift log.",
      },
      {
        type: "image",
        src: prismLibrary,
        alt: "Prism’s library of reports, charts and photos with the production report sharing menu open.",
      },
      {
        type: "image",
        src: prismWorkflow,
        alt: "A workflow that reads the heat schedule every morning and posts the daily charge plan in Prism chat.",
      },
      {
        type: "video",
        src: "/videos/prism/search.c76d0a30dc31.mp4",
        width: 3002,
        height: 1660,
        alt: "Searching in Prism.",
      },
      {
        type: "image",
        src: prismDataFeeds,
        alt: "Data feed settings showing event quality and connections to databases, business systems and equipment.",
      },
    ],
    image: prism,
    alt: "Prism’s Smart Summary showing a proposed rebar mix and a prompt to create a heat report.",
  },
  {
    id: "4ceb7f6c-4417-439c-85fa-1d9071ba8da6",
    title: "ChatPLC",
    type: "monitor",
    hardware: "chatplc",
    date: {year: 2026},
    description: "Local AI for debugging industrial equipment.",
    gallery: [],
    image: chatplc,
    alt: "ChatPLC’s new chat screen with the local AI device in front of the monitor.",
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
];
