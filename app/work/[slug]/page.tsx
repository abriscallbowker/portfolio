import {WorkCompanyIcon} from "@/components/work-company-icon";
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
  return (
    <div className="flex min-h-full flex-col">
      <NavControl href="/" label="Back to work" icon="home" position="left" />
      <main className="flex flex-1 flex-col items-center pt-24 pb-16">
        <article className="site-column flex w-full flex-col gap-8 px-4">
          <header className="flex flex-col gap-8">
            <div className="flex items-center justify-between gap-3 text-overline text-subdued">
              <div className="flex items-center gap-3">
                <WorkCompanyIcon company={company} logo={logo} />
                <WorkTransition part="company" name={company}>
                  <span>{company}</span>
                </WorkTransition>
              </div>
              <WorkTransition part="date" name={company}>
                <span>{item.date.year}{item.date.end && `–${item.date.end}`}</span>
              </WorkTransition>
            </div>
            <WorkTransition part="heading" name={item.id}>
              <div className="flex flex-col gap-2">
                <h1 className="text-heading-1 text-ink">{item.title}</h1>
                <p className="text-body-md text-subdued">{item.description}</p>
              </div>
            </WorkTransition>
          </header>
          <WorkTransition part="device" name={item.id}>
            <WorkDevice item={item} detail eager />
          </WorkTransition>
          {item.footnote && <small className="text-body-xs text-subdued">{item.footnote}</small>}
          {item.gallery.length > 0 && <WorkGallery item={item} />}
          <WritingSignature key={item.id} />
        </article>
      </main>
    </div>
  );
}
