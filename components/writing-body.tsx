import {BodyLink} from "@/components/body-link";
import {WritingImage} from "@/components/writing-image";
import {WritingVideo} from "@/components/writing-video";
import type {RichText, WritingBlock} from "@/lib/writing";
import {Fragment, type ReactNode} from "react";

function InlineText({value}: {value: RichText}) {
  const spans = typeof value === "string" ? [value] : value;
  return spans.map((span, index) => {
    const {text, em, strong, href} = typeof span === "string" ? {text: span} : span;
    let children: ReactNode = text.split("\n").map((line, i) => (
      <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>
    ));

    if (strong) children = <strong className="font-medium">{children}</strong>;
    if (em) children = <em>{children}</em>;
    if (href) {
      children = <BodyLink href={href} external={href.startsWith("http")}>{children}</BodyLink>;
    }
    return <Fragment key={index}>{children}</Fragment>;
  });
}

const headingClasses = {
  1: "mt-16 text-writing-h1",
  2: "mt-14 text-writing-h2",
  3: "mt-12 text-writing-h3",
  4: "mt-10 text-writing-h4",
  5: "mt-8 text-writing-h5",
  6: "mt-8 text-writing-h5",
};

function Block({block}: {block: WritingBlock}) {
  if (typeof block === "string" || Array.isArray(block)) {
    return <p className="text-body-md text-ink"><InlineText value={block} /></p>;
  }

  switch (block.type) {
    case "heading": {
      const Heading = `h${block.level}` as const;
      return (
        <Heading
          id={block.id}
          tabIndex={-1}
          className={`writing-anchor text-ink first:mt-0 ${headingClasses[block.level]}`}
        >
          <InlineText value={block.text} />
        </Heading>
      );
    }
    case "quote":
      return (
        <blockquote className="border-l-2 border-border pl-4 text-body-md text-subdued">
          <InlineText value={block.text} />
        </blockquote>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      const marker = block.ordered ? "list-decimal" : "list-disc";
      return (
        <List className={`${marker} space-y-2 pl-6 text-body-md text-ink`}>
          {block.items.map((item, index) => (
            <li key={index} className="pl-1"><InlineText value={item} /></li>
          ))}
        </List>
      );
    }
    case "image":
    case "video":
      return (
        <figure className="flex flex-col gap-2">
          <div className="overflow-hidden">
            {block.type === "image" ? (
              <WritingImage image={block.src} alt={block.alt?.trim() ?? ""} />
            ) : (
              <WritingVideo
                key={block.src}
                src={block.src}
                width={block.width}
                height={block.height}
                alt={block.alt?.trim()}
              />
            )}
          </div>
          {block.caption?.trim() && (
            <figcaption className="text-center text-body-sm italic text-subdued">
              {block.caption.trim()}
            </figcaption>
          )}
        </figure>
      );
  }
}

export function WritingBody({body}: {body: WritingBlock[]}) {
  if (!body.length) return null;

  return (
    <div className="flex flex-col gap-6">
      {body.map((block, index) => <Block key={index} block={block} />)}
    </div>
  );
}
