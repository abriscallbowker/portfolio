import {WorkCompany} from "@/components/work-company";
import {WorkTransition} from "@/components/work-transition";
import {NavControl} from "@/components/nav-control";
import {WorkDevice, WorkGallery} from "@/components/work-media";
import {WritingSignature} from "@/components/writing-signature";
import {work} from "@/content/work";
import {notFound} from "next/navigation";

const projects = work.flatMap(({company, logo, projects}) =>
  projects.map((item) => ({company, logo, item, slug: item.title.toLowerCase()})),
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
  const {company, logo, item} = await getProject(props);
  const showProjectTitle = item.title !== company;
  return (
    <div className="flex min-h-full flex-col">
      <NavControl href="/" label="Back to work" icon="home" position="left" />
      <main className="flex flex-1 flex-col items-center pt-24 pb-16">
        <article className="site-column flex w-full flex-col gap-8 px-4">
          <header className="flex flex-col gap-8">
            <WorkCompany
              company={company}
              logo={logo}
              dates={item.date.end ? `${item.date.year}–${item.date.end}` : String(item.date.year)}
              titleAs={showProjectTitle ? "p" : "h1"}
            />
            <WorkTransition part="device" name={item.id}>
              <WorkDevice item={item} detail eager />
            </WorkTransition>
            <WorkTransition part="heading" name={item.id}>
              <div className="flex flex-col items-center gap-2 text-center text-balance">
                {showProjectTitle && <h1 className="text-heading-3 text-ink">{item.title}</h1>}
                <p className="text-body-md text-subdued">{item.description}</p>
              </div>
            </WorkTransition>
          </header>
          {item.footnote && <small className="text-body-xs text-center text-subdued">{item.footnote}</small>}
          {item.gallery.length > 0 && <WorkGallery item={item} />}
          <WritingSignature key={item.id} />
        </article>
      </main>
    </div>
  );
}
