import {plainText, type WritingBlock} from "@/lib/writing";

export type WritingHeading = {
  id: string;
  text: string;
  level: number;
};

export function getWritingHeadings(body: WritingBlock[]): WritingHeading[] {
  return body.flatMap((block) => {
    if (typeof block === "string" || Array.isArray(block) || block.type !== "heading") {
      return [];
    }
    return [{id: block.id, level: block.level, text: plainText(block.text).trim()}];
  });
}
