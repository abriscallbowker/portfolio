import type {WritingBlock} from "@/lib/writing";
import type {StaticImageData} from "next/image";

export const PHONE_ASPECT = 9 / 19.5;

export type GalleryMedia = Extract<WritingBlock, {type: "image" | "video"}>;

export type ShowcaseBrand = "Prism" | "ChatPLC";

export type ScreenshotItem = {
  id: string;
  title: string;
  type: "mobile" | "laptop" | "monitor";
  hardware?: "chatplc";
  wideBezel?: boolean;
  date: {year: number; end?: number | "Present"};
  description?: string;
  footnote?: string;
  closingLogo?: ShowcaseBrand;
  gallery: (GalleryMedia | {type: "showcase"; brand: ShowcaseBrand})[];
  alt?: string;
} & (
  | {image: StaticImageData; video?: string}
  | {image?: StaticImageData; video: string}
);
