import type {WritingBlock} from "@/lib/writing";
import type {StaticImageData} from "next/image";

export const PHONE_ASPECT = 9 / 19.5;

type GalleryMedia = Extract<WritingBlock, {type: "image" | "video"}>;

export type ScreenshotItem = {
  id: string;
  title: string;
  type: "mobile" | "laptop" | "monitor";
  hardware?: "chatplc";
  wideBezel?: boolean;
  date: {year: number; end?: number | "Present"};
  description?: string;
  footnote?: string;
  closingLogo?: "Prism" | "ChatPLC";
  gallery: GalleryMedia[];
  alt?: string;
} & (
  | {image: StaticImageData; video?: string}
  | {image?: StaticImageData; video: string}
);
