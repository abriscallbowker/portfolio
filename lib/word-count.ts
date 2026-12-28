import {plainText, type RichText, type WritingBlock} from "@/lib/writing";

export function wordCount(body: WritingBlock[]) {
  const text = body.flatMap((block): RichText[] => {
    if (typeof block === "string" || Array.isArray(block)) return [block];
    if (block.type === "list") return block.items;
    if (block.type === "heading" || block.type === "quote") return [block.text];
    return [];
  });

  return text.map((value) => plainText(value, " ")).join(" ").split(/\s+/).filter(Boolean).length;
}
