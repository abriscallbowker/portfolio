import type {WritingListItem} from "@/lib/writing";
import ds from "./ds";
import joiningPrax from "./joining-prax";
import talking from "./talking";
import cradle from "./cradle";
import pencil from "./pencil";
import roleModel from "./role-model";
import feedchat from "./feedchat";
import archive from "./archive";
import jelly from "./jelly";
import leavingCaura from "./leaving-caura";
import caura from "./caura";
import becoming from "./becoming";

const articles = [
  ds,
  joiningPrax,
  talking,
  cradle,
  pencil,
  roleModel,
  feedchat,
  archive,
  jelly,
  leavingCaura,
  caura,
  becoming,
].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const posts: WritingListItem[] = articles.map(
  ({slug, title, category, publishedAt, coverImage}) => ({
    slug, title, category, publishedAt, coverUrl: coverImage?.src.src,
  }),
);

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
