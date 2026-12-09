import type { Metadata } from "next";
import { getProjects } from "@/lib/projects";
import PageHeader from "@/components/PageHeader";
import ProjectCollection from "@/components/ProjectCollection";
import Icon from "@/components/Icon";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Projects",
  description:
    "Development communications case studies by Joseph Masonda: explainer films, documentaries, advocacy, campaigns and network communications for adult learning and education.",
};
export default async function WorkPage() {
  const { projects, unavailable } = await getProjects();
  return (
    <main className="page">
      <PageHeader
        eyebrow="The portfolio"
        title="Projects"
        description="Development communications case studies first: research to content, documentary and film, campaigns and network communications. Earlier web projects follow, under Design lab."
      />
      {projects.length ? (
        <ProjectCollection projects={projects} />
      ) : (
        <div className="card empty-card">
          <Icon name="work" width="30" height="30" />
          <h2>
            {unavailable
              ? "The collection is temporarily unavailable."
              : "More work is on the way."}
          </h2>
          <p>In the meantime, get in touch to see examples of my work.</p>
          <Link href="/contact" className="button button-dark">
            Get in touch
            <Icon name="arrow" />
          </Link>
        </div>
      )}
    </main>
  );
}
