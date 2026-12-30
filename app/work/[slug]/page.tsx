import {AppearFade} from "@/components/appear";
import {NavControl} from "@/components/nav-control";
import {WorkDevice, WorkGallery} from "@/components/work-media";
import {WritingSignature} from "@/components/writing-signature";
import {work} from "@/content/work";
import {notFound} from "next/navigation";

const projects = work.flatMap(({company, projects}) =>
  projects.map((item) => ({company, item, slug: item.title.toLowerCase()})),
);

export function generateStaticParams() {
  return projects.map(({slug}) => ({slug}));
}

async function getProject({params}: PageProps<"/work/[slug]">) {
  const {slug} = await params;
  const project = projects.find((project) => project.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata(props: PageProps<"/work/[slug]">) {
  const {item} = await getProject(props);
  return {title: item.title, description: item.description};
}

export default async function WorkPage(props: PageProps<"/work/[slug]">) {
  const {company, item} = await getProject(props);
  return (
    <div className="flex min-h-full flex-col">
      <NavControl href="/" label="Back to work" icon="home" position="left" />
      <AppearFade delay={0} className="flex flex-1 flex-col">
        <main className="flex flex-1 flex-col items-center pt-24 pb-16">
          <article className="site-column flex w-full flex-col gap-8 px-4">
            <header className="flex flex-col gap-8">
              <div className="flex items-center justify-between gap-3 text-overline text-subdued">
                <span>{company}</span>
                <span>{item.date.year}{item.date.end && `–${item.date.end}`}</span>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-heading-1 text-ink">{item.title}</h1>
                <p className="text-body-md text-subdued">{item.description}</p>
              </div>
            </header>
            <WorkDevice item={item} detail eager />
            {item.footnote && <small className="text-body-xs text-subdued">{item.footnote}</small>}
            {item.gallery.length > 0 && <WorkGallery item={item} />}
            <WritingSignature key={item.id} />
          </article>
        </main>
      </AppearFade>
    </div>
  );
}
