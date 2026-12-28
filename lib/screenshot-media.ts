import type {StaticImageData} from "next/image";

export const PHONE_ASPECT = 9 / 19.5;

export type ScreenshotItem = {
  id: string;
  title: string;
  type: "mobile" | "laptop";
  date: {month: number; year: number};
  description?: string;
  linkedSlug?: string;
  linkedSlugText?: string;
  alt?: string;
} & (
  | {image: StaticImageData; video?: string}
  | {image?: StaticImageData; video: string}
);
