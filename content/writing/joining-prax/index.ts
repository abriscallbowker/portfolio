import type {Article} from "@/lib/writing";
import cover from "./cover.jpg";
import team from "./team.webp";

const article: Article = {
  slug: "joining-prax",
  title: "Joining Prax Industries",
  category: "work",
  publishedAt: "2026-10-01",
  coverImage: {src: cover, alt: "Prax Industries icon"},
  body: [
    [
      "I joined ",
      {text: "Prax Industries", href: "https://prax.io"},
      " on 1st September 2026. ",
    ],
    "Prax is a lab for creating new technology for physical industries, and a deployment company for making it work in production.",
    "This includes software, AI agents, and hardware devices.  ",
    {
      type: "video",
      src: "/videos/joining-prax/showreel.15387344ad29.mp4",
      width: 1280,
      height: 720,
      alt: "Showreel of industrial plants and team members of Prax Industries",
    },
    {
      type: "image",
      src: team,
      alt: "A photo of some of the Prax Industries' London team",
      caption: "Demoing a new prototype to the team",
    },
    "Since joining some of the projects I've worked on include: ",
    {
      type: "list",
      ordered: false,
      items: [
        "Redesigning the website and overall brand identity",
        "Building a brand new agentic design system for the team",
        "Redesigning the app for Clark, the agent for plant operators",
        "Designing the interface for our first industrial AI wearable",
      ],
    },
    "And it has only been a month! ",
    "I’m excited to see how the role develops…",
  ],
};

export default article;
