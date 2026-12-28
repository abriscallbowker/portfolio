import type {ScreenshotItem} from "@/lib/screenshot-media";
import prax from "./prax.webp";
import cradle from "./cradle.webp";
import archive from "./archive.webp";
import jelly from "./jelly.webp";
import caura from "./caura.png";
import cauraMaps from "./caura-maps.webp";
import cauraRevolut from "./caura-revolut.webp";

export const showcase: ScreenshotItem[] = [
  {
    id: "ea78ffcc-4163-4faa-a038-de75a819d06d",
    title: "Design @ Prax Industries",
    type: "laptop",
    date: {year: 2026, month: 10},
    description: "A design system for humans & agents.",
    linkedSlug: "ds",
    linkedSlugText: "Read more",
    image: prax,
    alt: "Screenshot of the Overview tab of the Prax Design System webapp",
  },
  {
    id: "6b165428-d7fa-4c05-a50d-6c8ec715157f",
    title: "Cradle",
    type: "laptop",
    date: {year: 2026, month: 8},
    description: "Media optimisation, for Mac & agents.",
    linkedSlug: "cradle",
    linkedSlugText: "Read more",
    image: cradle,
    alt: "Screenshot of the Cradle macOS app",
  },
  {
    id: "10eb9fcc-5a1d-41ab-9288-6d856a0263f5",
    title: "Archive",
    type: "mobile",
    date: {year: 2026, month: 2},
    description: "A private archive for friends & family.",
    linkedSlug: "archive",
    linkedSlugText: "Read more",
    image: archive,
    alt: "Screenshot of the Archive home screen.",
  },
  {
    id: "7e6a75f2-58e8-4100-b89a-da6eb68a0669",
    title: "Jelly Tutor",
    type: "mobile",
    date: {year: 2024, month: 9},
    description: "AI-powered tutor app for kids. ",
    linkedSlug: "jelly",
    linkedSlugText: "Read more",
    image: jelly,
    alt: "Screenshot of a maths question on the Jelly Tutor iOS app",
  },
  {
    id: "c880418a-f70a-4eec-97d7-7a7a13585007",
    title: "Caura",
    type: "mobile",
    date: {year: 2023, month: 3},
    description: "Helping drivers manage their vehicles.",
    linkedSlug: "caura",
    linkedSlugText: "Read more",
    image: caura,
    alt: "Screenshot of the Caura home screen",
  },
  {
    id: "922e9ad8-33a4-4abf-a405-b860bc3a93fa",
    title: "Caura x Google Maps",
    type: "mobile",
    date: {year: 2023, month: 2},
    description: "Pay for charges directly in Google Maps.",
    linkedSlug: "caura",
    linkedSlugText: "Read more",
    image: cauraMaps,
    alt: "Screenshot of Caura integration in Google Maps",
  },
  {
    id: "80256ced-b2f7-4a78-9865-f67f46e5a771",
    title: "Caura x Revolut",
    type: "mobile",
    date: {year: 2022, month: 2},
    description: "Revolut car insurance concept.",
    linkedSlug: "caura",
    linkedSlugText: "Read more",
    image: cauraRevolut,
    alt: "Screenshot of Revolut car insurance concept, powered by Caura",
  },
];
