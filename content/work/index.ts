import type {ScreenshotItem} from "@/lib/screenshot-media";
import prism from "./prism.webp";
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
    gallery: [],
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
