import {AboutBio} from "@/components/about-bio";
import type {Metadata} from "next";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return <AboutBio />;
}
