import type {StaticImageData} from "next/image";

export const writingCategories = [
  {value: "personal", label: "Personal"},
  {value: "work", label: "Work"},
  {value: "projects", label: "Projects"},
] as const;

export type WritingCategory = (typeof writingCategories)[number]["value"];

export const writingFilterOptions = [
  {value: "all", label: "All"},
  ...writingCategories,
] as const;

export type WritingFilter = (typeof writingFilterOptions)[number]["value"];

type Span = string | {text: string; href?: string; em?: boolean; strong?: boolean};
export type RichText = string | Span[];

type Media = {alt?: string; caption?: string};
export type WritingBlock =
  | RichText
  | {type: "heading"; id: string; level: 1 | 2 | 3 | 4 | 5 | 6; text: RichText}
  | {type: "quote"; text: RichText}
  | {type: "list"; ordered: boolean; items: RichText[]}
  | (Media & {type: "image"; src: StaticImageData})
  | (Media & {type: "video"; src: `/videos/${string}`; width: number; height: number});

type WritingMetadata = {
  slug: string;
  title: string;
  publishedAt: string;
  category: WritingCategory;
};

export type WritingListItem = WritingMetadata & {coverUrl?: string};

export type Article = WritingMetadata & {
  coverImage?: {src: StaticImageData; alt: string};
  body: WritingBlock[];
};

export function plainText(value: RichText, separator = "") {
  if (typeof value === "string") return value;
  return value.map((span) => typeof span === "string" ? span : span.text).join(separator);
}
