import type {Article} from "@/lib/writing";
import cover from "./cover.webp";

const article: Article = {
  slug: "cradle",
  title: "Building a Mac app that can be used by agents",
  category: "projects",
  publishedAt: "2026-08-28",
  coverImage: {src: cover, alt: "Screenshot of the Cradle macOS app"},
  body: [
    "When developing websites or web apps, I often need to convert or compress images or videos. I was frustrated with the bloat of current solutions.",
    "I decided to build Cradle: a local-only, super fast media conversion tool, built for macOS (& your agent).",
    {
      type: "video",
      src: "/videos/cradle/showcase.aa2209f4c25b.mp4",
      width: 1280,
      height: 834,
    },
    {
      type: "heading",
      id: "heading-0f365d03fdc4",
      level: 4,
      text: "The essence of utility",
    },
    [
      "First and foremost, Cradle’s core selling point is ",
      {text: "speed", em: true},
      ".",
    ],
    "Users want a reliable, high-performant tool that slots into their workflow; the less they have to think about using the tool, the better.",
    "This shaped many of the key aspects of the product:",
    "No auth, no popups, no paywalls. ",
    {
      type: "video",
      src: "/videos/cradle/mac.2269e99eb86a.mp4",
      width: 1080,
      height: 1080,
    },
    {
      type: "video",
      src: "/videos/cradle/conversion.2f0a7c65f025.mp4",
      width: 1662,
      height: 1080,
    },
    {
      type: "heading",
      id: "heading-3bf8639ad240",
      level: 4,
      text: "Agents as first-class citizens",
    },
    [
      "Cradle treats ",
      {text: "agents as first-class citizens", strong: true},
      "; as soon as a user installs the macOS app, their agent can immediately start using the built-in media conversion engine. ",
    ],
    "e.g. they can ask their agent:",
    {
      type: "quote",
      text: [
        {text: "“Use Cradle to convert all of my images to optimised WebP files”", em: true},
      ],
    },
    {
      type: "video",
      src: "/videos/cradle/agent.f07917468467.mp4",
      width: 1080,
      height: 1080,
    },
    {
      type: "heading",
      id: "heading-5de32aa45b73",
      level: 4,
      text: "Elevating with craft",
    },
    "Focusing on simplicity doesn’t equate to lack of care and effort. It means you can sweat the details even more. ",
    "With Cradle, this meant: ",
    {
      type: "list",
      ordered: false,
      items: [
        "Adding text morph animations to key transitions",
        "Adding keyboard shortcuts to trigger key actions",
        "Adding subtle backgrounds on the empty states",
      ],
    },
    [
      {text: "With Cradle, most of the product is invisible", strong: true, em: true},
      "; it’s decisions such as making the conversion engine compatible with agents, or the fact that converted images automatically open in Finder, etc., that make the product valuable as a power-user tool.",
    ],
    {
      type: "video",
      src: "/videos/cradle/switch-tabs.9c9f15b09327.mp4",
      width: 1440,
      height: 960,
    },
  ],
};

export default article;
