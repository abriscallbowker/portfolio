import type {GalleryMedia, ScreenshotItem} from "@/lib/screenshot-media";
import prism from "./prism.webp";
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
    (block): block is GalleryMedia =>
      typeof block === "object" && "type" in block &&
      (block.type === "image" || block.type === "video"),
  );
}

// Keep the other images in article order, then close with the integrations.
const cauraIntegrations = [maps, insurance, carplay];
function integrationOrder({src}: GalleryMedia) {
  return cauraIntegrations.findIndex((image) => image === src);
}

export type WorkGroup = {
  company: string;
  logo: string;
  dates: string;
  projects: ScreenshotItem[];
};

export const work: WorkGroup[] = [
  {
    company: "Prax Industries",
    logo: "/icons/prax.webp",
    dates: "2026–Present",
    projects: [
      {
        id: "fa75a6ee-e63f-4928-a09e-f1f85606075c",
        title: "Prism",
        closingLogo: "Prism",
        type: "monitor",
        date: {year: 2026, end: "Present"},
        description: "The agentic platform for physical industries.",
        gallery: [{type: "showcase", brand: "Prism"}],
        image: prism,
        alt: "Prism’s Smart Summary showing a proposed rebar mix and a prompt to create a heat report.",
      },
      {
        id: "4ceb7f6c-4417-439c-85fa-1d9071ba8da6",
        title: "ChatPLC",
        closingLogo: "ChatPLC",
        type: "monitor",
        hardware: "chatplc",
        date: {year: 2026, end: "Present"},
        description: "Local AI for debugging industrial equipment.",
        gallery: [{type: "showcase", brand: "ChatPLC"}],
        image: chatplcDark,
        alt: "ChatPLC’s new chat screen in dark mode with the local AI device in front of the monitor.",
      },
    ],
  },
  {
    company: "Visual Binary",
    logo: "/about/visual-binary.jpg",
    dates: "2024–2026",
    projects: [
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
    ],
  },
  {
    company: "Caura",
    logo: "/about/caura.jpg",
    dates: "2021–2024",
    projects: [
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
    ],
  },
  {
    company: "JPMorgan",
    logo: "/about/jpmorgan.jpg",
    dates: "2019",
    projects: [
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
    ],
  },
];
