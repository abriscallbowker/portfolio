import type {WritingBlock} from "@/lib/writing";
import type {StaticImageData} from "next/image";

export const PHONE_ASPECT = 9 / 19.5;

export type ScreenshotItem = {
  id: string;
  title: string;
  type: "mobile" | "laptop" | "monitor";
  hardware?: "chatplc";
  date: {year: number; end?: number | "Present"};
  description?: string;
  gallery: Extract<WritingBlock, {type: "image" | "video"}>[];
  alt?: string;
} & (
  | {image: StaticImageData; video?: string}
  | {image?: StaticImageData; video: string}
);
