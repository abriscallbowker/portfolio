import type {Article} from "@/lib/writing";
import cover from "./cover.webp";
import vehicle from "./vehicle.webp";
import maps from "./maps.webp";
import motHistory from "./mot-history.webp";
import insurance from "./insurance.webp";
import parking from "./parking.webp";
import web from "./web.webp";
import carplay from "./carplay.webp";

const article: Article = {
  slug: "caura",
  title: "Product Design at Caura",
  category: "work",
  publishedAt: "2024-06-16",
  coverImage: {src: cover, alt: "Mockup of paying with Caura inside Google Maps iOS app"},
  body: [
    [
      "I worked at ",
      {text: "Caura", href: "https://www.caura.com"},
      " '21-'24 as a Product Designer.",
    ],
    "Caura started as a B2C mobile app to help drivers manage all aspects of owning a vehicle (i.e., paying tax, insurance, booking maintenance and repairs, avoiding congestion charges, etc.)",
    "Key features I helped design end-to-end: ",
    {
      type: "list",
      ordered: false,
      items: [
        "Allowing you to book a slot at any garage in the UK",
        "The fastest insurance quote flow in the UK",
        "Pre-book a parking space at any UK airport",
        "Paying for any Clean Air Zone in the UK",
        "Paying for all major road tolls across the UK",
      ],
    },
    "Our work involved partnering with many large companies, from legacy incumbents to big tech.\n\nEach deal required on-premise meetings, whiteboard sessions, and a deep understanding of the partner's current workflows and pain points.\n\nI worked alongside the CEO & CTO to design these products 0 → 1.",
    {
      type: "image",
      src: vehicle,
      alt: "Render of the vehicle screen in the Caura iOS app",
      caption: "Caura's home screen, with customisable indicators and quick actions",
    },
    {
      type: "image",
      src: maps,
      alt: "Render of the Caura payment integration inside the Google Maps iOS app",
      caption: "We designed many integrations, such as within Google Maps",
    },
    {
      type: "image",
      src: motHistory,
      alt: "Render of the MOT History page in the Caura iOS app",
      caption: "Progressive disclosure was key when designing any info-heavy screen",
    },
    {
      type: "image",
      src: insurance,
      alt: "Render of the Car Insurance page in Revolut in branding, on iOS",
      caption: "We designed white-labelled versions of all features (Revolut was a concept partner)",
    },
    {
      type: "image",
      src: parking,
      alt: "Render of the Airport Parking page in Caura iOS",
      caption: "The goal was always visual simplicity when redesigning any screen",
    },
    {
      type: "image",
      src: web,
      alt: "Screenshot of the Caura insurance webapp",
      caption: "All features needed to be tailored for iOS, Android, and Web",
    },
    {
      type: "image",
      src: carplay,
      alt: "Render of Caura integration in Apple CarPlay",
      caption: "We also designed native CarPlay features, such as zone notifications",
    },
  ],
};

export default article;
