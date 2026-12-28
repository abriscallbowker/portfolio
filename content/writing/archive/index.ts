import type {Article} from "@/lib/writing";
import cover from "./cover.webp";
import feed from "./feed.webp";
import calendar from "./calendar.webp";
import addEntry from "./add-entry.webp";
import widget from "./widget.webp";
import account from "./account.webp";
import theme from "./theme.webp";

const article: Article = {
  slug: "archive",
  title: "Building a private Archive app",
  category: "projects",
  publishedAt: "2026-01-22",
  coverImage: {src: cover, alt: "Archive iOS widget"},
  body: [
    "An experiment in building an app for myself.",
    "Archive was created to capture notes and memories.",
    "Because it was a personal project, I could fully indulge in the craft, exploring a bespoke visual style, custom widgets, and unique interface components.",
    "It was also a valuable lesson in backend-frontend synergy. ",
    "Every API decision introduced trade-offs in the UI, and every interface decision influenced the API.",
    "Tools: Figma, Cursor, Replit, Xcode.",
    {
      type: "image",
      src: feed,
      alt: "Render of the Archive iOS app feed ",
      caption: "Exploring custom components, from tabs to cards",
    },
    {
      type: "image",
      src: calendar,
      alt: "Render of the calendar page on the Archive iOS app",
      caption: "I even built a custom calendar component view",
    },
    {
      type: "image",
      src: addEntry,
      alt: "Render of the 'Add New Entry' iOS widget for Archive",
      caption: "I implemented iOS Widgets to act as shortcuts",
    },
    {
      type: "image",
      src: widget,
      alt: "Render of the 'My Archive' iOS widget for Archive",
    },
    {
      type: "image",
      src: account,
      alt: "Render of the account tab from Archive iOS app",
      caption: "I even enjoying putting care and attention into utility pages",
    },
    {
      type: "image",
      src: theme,
      alt: "Render of the 'Pick your theme' on the Archive iOS app",
      caption: "Custom colour themes added a further layer of complexity",
    },
  ],
};

export default article;
