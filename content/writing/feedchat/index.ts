import type {Article} from "@/lib/writing";
import cover from "./cover.webp";

const article: Article = {
  slug: "feedchat",
  title: "Building an open-source user feedback tool",
  category: "projects",
  publishedAt: "2026-07-27",
  coverImage: {src: cover, alt: "Payable dashboard with Feedchat widget open"},
  body: [
    "I have decided to open-source a user feedback widget I've been using on many projects lately. ",
    [
      "It's called 'feedchat', and you can install it with a single ",
      {text: "npm command", href: "https://www.npmjs.com/package/feedchat"},
      ".\n\nYou can also ask your AI agent to install it for you. ",
    ],
    {
      type: "quote",
      text: "Install feedchat with 'npm install feedchat'. Then set the widget up on my project.",
    },
    "100% free and open source. ",
    {
      type: "video",
      src: "/videos/feedchat/demo.2edd0a38519e.mp4",
      width: 1920,
      height: 1080,
      alt: "Demo of Feedchat widget on a dashboard",
    },
    "Feedchat allows you to collect context about your users' feedback, including snapshots of their current screen. \n\nI've found it super helpful, and it has encouraged lots of impromptu feedback.",
    "The technical bits: \n\nThe runtime bundle is 62.6 KB.  \n\nDisplay the widget on any page with:  \n\n<feedchat-widget />\n\nOn submit, the widget dispatches a feedchat:submit browser event.  \n\nListen for it and handle the payload however you like: API, analytics, webhook, etc.  \n\nNo backend is required.\n\nYou can even match your product by overriding CSS variables on the feedchat-widget element.",
    [
      "You can learn more on ",
      {text: "GitHub", href: "https://github.com/abriscallbowker/feedchat"},
      ".",
    ],
  ],
};

export default article;
