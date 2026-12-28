import type {Article} from "@/lib/writing";
import cover from "./cover.webp";
import userFlow from "./user-flow.webp";
import appStore from "./app-store.webp";
import question from "./question.webp";
import answer from "./answer.webp";
import success from "./success.webp";
import home from "./home.webp";

const article: Article = {
  slug: "jelly",
  title: "Building an AI tutor for 3,000 kids",
  category: "projects",
  publishedAt: "2025-01-22",
  coverImage: {src: cover, alt: "Jelly Tutor App Store listing"},
  body: [
    [
      "In 2024, alongside ",
      {text: "Thomas Lopez", href: "https://www.linkedin.com/in/thomaslopez15/"},
      ", I built Jelly Tutor.",
    ],
    "Designed for kids 6-11, it included fun, game-like lessons for topics in maths, english & trivia.",
    "Supercharged with AI (powered by GPT-4), it helped explain questions to kids when they were stuck or when they got an answer wrong. ",
    "There are three key challenges when designing an app for kids: ",
    {
      type: "list",
      ordered: true,
      items: [
        "We obviously are not the target user, nor are they easy to interview",
        "iOS & Android enforce strict guidelines on apps for kids (e.g. onboarding)",
        "The app's user (child) is separate from the paying customer (parent)",
      ],
    },
    [
      "We tackled these challenges with lots of parent-led user interviews, comprehensive product analytics, and relentless '",
      {text: "dogfooding", href: "https://en.wikipedia.org/wiki/Eating_your_own_dog_food"},
      "' of our app.",
    ],
    {
      type: "image",
      src: userFlow,
      alt: "Screenshot of a user journey flow in Figma",
      caption: "I designed the UI and user journeys in Figma",
    },
    {
      type: "image",
      src: appStore,
      alt: "Screenshot of the Jelly App Store listing",
      caption: "Jelly Tutor hit top 5 in the UK App Store kids category charts. ",
    },
    "Over 3,000 kids completed 100,000+ lessons on Jelly. ",
    "Ultimately, we decided it was better to offer Jelly completely free, to maximise value to everyone, rather than pursue the app as a business venture. This led us to stop focusing on the Jelly app in early 2025. ",
    "Since then, Jelly has been given new ownership and control. ",
    "Working on Jelly offered unique design challenges and, importantly, let us tap into our childlike creativity again.",
    {
      type: "image",
      src: question,
      alt: "Screenshot of a maths question on the Jelly Tutor app",
      caption: "The key design challenge was making 10 questions feel like a game",
    },
    {
      type: "image",
      src: answer,
      alt: "Render of the Maths question being answered on Jelly Tutor iOS app",
      caption: "Instant feedback, progressive difficulty, and spaced repetition were key concepts",
    },
    {
      type: "image",
      src: success,
      alt: "Render of the success page of the Jelly Tutor iOS app",
      caption: "We implemented variable rewards as a key retention mechanic",
    },
    {
      type: "image",
      src: home,
      alt: "Render of the home page of the Jelly Tutor app",
      caption: "Visual simplicity was key to allow kids to navigate without assistance",
    },
  ],
};

export default article;
