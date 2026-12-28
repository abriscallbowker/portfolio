import type {Article} from "@/lib/writing";
import cover from "./cover.webp";
import sketches from "./sketches.webp";
import logos from "./logos.webp";
import wireframe from "./wireframe.webp";

const article: Article = {
  slug: "pencil",
  title: "The best tool of AI is Apple Pencil",
  category: "work",
  publishedAt: "2026-08-13",
  coverImage: {src: cover, alt: "iPad Pro annotating iPhone screenshots on Freeform app"},
  body: [
    "As AI gets better at executing ideas, I am spending more time deliberating 'what?', 'how?', and 'why?' something should get built.",
    "I have found myself investing more time in the earlier stages of the design process. Carefully organising my thoughts before I pass on my ideas to Claude/GPT/{insert your favourite model here}. ",
    "The tool stack I have found useful for this is: ",
    "iPad Pro + Apple Pencil + Freeform. ",
    "I can quickly sketch out my ideas, jotting down key concepts or concerns. You can purposefully focus on the speed of iteration, rapidly striking out any old ideas.",
    {
      type: "image",
      src: sketches,
      alt: "iPad Pro with notes and drawings inside the Freeform app",
      caption: "Perfect for sketching ideas and user journeys",
    },
    "This process has brought back flow state to creating in the age of AI. ",
    "My high-level process: ",
    {
      type: "list",
      ordered: true,
      items: [
        "Start with a blank canvas, or import existing screenshots, etc. ",
        "Scribble down ideas, thoughts, and wireframes. ",
        "Export the canvas as a PDF back to my MacBook. ",
        "Attach the PDF to my coding harness, referencing the parts to execute. ",
      ],
    },
    {
      type: "image",
      src: logos,
      alt: "iPad Pro with logo sketches on the Freeform app",
      caption: "It's even great for exploring logo ideas",
    },
    {
      type: "image",
      src: wireframe,
      alt: "iPad Pro with sketch of an app interface on the Freeform app",
      caption: "It allows me to explore designs at very low fidelity",
    },
    {
      type: "image",
      src: cover,
      alt: "iPad Pro with annotations on image screenshots in the Freeform app",
      caption: "It's even great for annotating over existing UI",
    },
    [
      "Of course, there are canvas tools that have MCP integrations (even Freeform has an unofficial ",
      {text: "MCP integration", href: "https://www.pulsemcp.com/servers/chrisvw56-apple-freeform"},
      ") which can allow you to skip step 3 above. I find the trade-off in time versus reliability acceptable here. I can quickly AirDrop the PDF to my Mac, and I prefer this as a manually enforced quality assurance check as I glance over the PDF one more time before using it as a reference. ",
    ],
    "Before this workflow, I genuinely only saw my iPad as a better YouTube consumption device (and excellent travel accessory). But with this sketch-to-idea workflow, I am beginning to rely more on the tool as a crucial step in my design process. ",
    "As AI continues to get better at execution, being able to step back and apply human creativity to real user problems is becoming more valuable. This is just one small way I am trying to do just that. ",
  ],
};

export default article;
