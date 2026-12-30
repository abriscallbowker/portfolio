import type {WritingBlock} from "@/lib/writing";
import type {StaticImageData} from "next/image";

export const PHONE_ASPECT = 9 / 19.5;

type GalleryMedia =
  | Extract<WritingBlock, {type: "image"}>
  | (Extract<WritingBlock, {type: "video"}> & {presentation?: "chatplc-connection"});

export type ScreenshotItem = {
  id: string;
  title: string;
  type: "mobile" | "laptop" | "monitor";
  hardware?: "chatplc";
  wideBezel?: boolean;
  date: {year: number; end?: number | "Present"};
  description?: string;
  footnote?: string;
  gallery: GalleryMedia[];
  alt?: string;
} & (
  | {image: StaticImageData; video?: string}
  | {image?: StaticImageData; video: string}
);
