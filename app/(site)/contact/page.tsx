import {ContactCanvas} from "@/components/contact-canvas";
import {SocialLinks} from "@/components/social-links";
import type {Metadata} from "next";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div data-contact className="flex flex-1 flex-col gap-6">
      <div className="site-column">
        <SocialLinks />
      </div>
      <ContactCanvas />
    </div>
  );
}
