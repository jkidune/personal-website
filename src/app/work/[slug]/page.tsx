import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjects } from "@/lib/projects";
import ProjectCard from "@/components/ProjectCard";
import Icon from "@/components/Icon";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getProjects();
  const project = projects.find((p) => p.slug === slug);
  const cover = project?.coverUrl;
  return {
    title: project?.title || "Project",
    description: project?.description,
    openGraph: cover
      ? {
          type: "article",
          title: project?.title,
          description: project?.description,
          images: [{ url: cover, alt: project?.coverAlt || project?.title }],
        }
      : undefined,
    twitter: cover
      ? {
          card: "summary_large_image",
          title: project?.title,
          description: project?.description,
          images: [cover],
        }
      : undefined,
  };
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects, unavailable } = await getProjects();
  const project = projects.find((p) => p.slug === slug);
  if (unavailable)
    return (
      <main className="page">
        <div className="card empty-card">
          <h1>This project is temporarily unavailable.</h1>
          <p>Please try again shortly, or contact me for more details.</p>
          <Link href="/contact" className="button button-dark">
            Get in touch
          </Link>
        </div>
      </main>
    );
  if (!project) notFound();
  const related = projects.filter((p) => p.slug !== slug).slice(0, 2);
  const video = getVideo(project.videoUrl);
  const facts = [
    ["Client", project.client],
    ["Year", project.year?.toString()],
    ["Role", project.role],
    ["Services", project.services?.join(", ") || project.category],
    ["Tools", project.techStack?.join(", ")],
  ].filter(([, value]) => value);
  return (
    <main className="page">
      <Link className="detail-back" href="/work">
        <Icon name="back" width="16" height="16" />
        All projects
      </Link>
      <header className="detail-header">
        <span className="eyebrow">
          {project.category || "Selected project"}
        </span>
        <h1>{project.title}</h1>
        {project.description && <p>{project.description}</p>}
      </header>
      <div className="detail-cover">
        {video?.kind === "file" ? (
          <video
            src={video.src}
            poster={project.coverUrl}
            controls
            playsInline
            preload="metadata"
            aria-label={`${project.title}: video`}
            style={fillStyle}
          />
        ) : video ? (
          <iframe
            src={video.src}
            title={`${project.title}: video`}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            loading="lazy"
            style={{ ...fillStyle, border: 0 }}
          />
        ) : (
          <Image
            src={project.coverUrl || "/images/paper-flow.webp"}
            alt={project.coverUrl ? project.coverAlt || project.title : ""}
            fill
            priority
            sizes="(min-width: 1000px) 75vw, 100vw"
          />
        )}
      </div>
      {Boolean(project.highlights?.length) && (
        <div className="at-a-glance detail-highlights" aria-label="Key results">
          {project.highlights?.map((item) => (
            <div key={`${item.value}-${item.label}`}>
              <Icon name="work" />
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}
      <div className="detail-layout">
        <div className="card detail-notes">
          {project.fullDescription && (
            <section>
              <h2>Overview</h2>
              <p>{project.fullDescription}</p>
            </section>
          )}
          {[
            ["The challenge", project.challenge],
            ["The approach", project.approach],
            ["The outcome", project.outcome],
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <section key={label}>
                <h2>{label}</h2>
                <RichText text={value} />
              </section>
            ))}
          {Boolean(project.deliverables?.length) && (
            <section>
              <h2>Deliverables</h2>
              <ul>
                {project.deliverables?.map((item) =>
                  typeof item === "string" ? (
                    <li key={item}>{item}</li>
                  ) : (
                    <li key={item.label}>
                      {item.url ? (
                        <a
                          href={item.url}
                          className="text-link"
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.label}
                        </a>
                      ) : (
                        item.label
                      )}
                    </li>
                  ),
                )}
              </ul>
            </section>
          )}
          {!project.fullDescription &&
            !project.challenge &&
            !project.approach &&
            !project.outcome &&
            !project.deliverables?.length && (
              <section>
                <h2>About this project</h2>
                <p>
                  {project.description ||
                    `A selection from my work in ${project.category?.toLowerCase() || "communication and design"}.`}
                </p>
                <p>
                  Get in touch to learn more about the process and my
                  contribution.
                </p>
              </section>
            )}
        </div>
        <aside className="card project-facts">
          <dl>
            {facts.map(([label, value]) => (
              <div className="fact" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {[
            ["View website", project.liveUrl],
            ["Behance", project.behanceUrl],
            ["GitHub", project.githubUrl],
            ["Vimeo", project.vimeoUrl],
          ]
            .filter(([, href]) => href)
            .map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="button button-light"
                target="_blank"
                rel="noreferrer"
              >
                {label}
                <Icon name="arrow" width="16" height="16" />
              </a>
            ))}
        </aside>
      </div>
      {Boolean(project.gallery?.length) && (
        <div className="gallery-grid">
          {project.gallery
            ?.filter((image) => image.url)
            .map((image, index) => (
              <figure key={`${image.url}-${index}`}>
                <div className="gallery-photo">
                  <Image
                    src={image.url!}
                    alt={image.alt || project.title}
                    fill
                    sizes="(min-width: 700px) 40vw, 100vw"
                  />
                </div>
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            ))}
        </div>
      )}
      {related.length > 0 && (
        <section className="section-block">
          <div className="section-heading">
            <h2>More to explore</h2>
          </div>
          <div className="project-grid collection-grid">
            {related.map((item, index) => (
              <ProjectCard key={item._id} project={item} index={index} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

// Lines starting with "• " become a real list; other lines stay as paragraphs.
function RichText({ text }: { text?: string }) {
  if (!text) return null;
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const intro = lines.filter((line) => !line.startsWith("•"));
  const bullets = lines
    .filter((line) => line.startsWith("•"))
    .map((line) => line.replace(/^•\s*/, ""));
  return (
    <>
      {intro.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {bullets.length > 0 && (
        <ul>
          {bullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </>
  );
}

// Fills the existing .detail-cover box, the same way next/image's `fill` does.
const fillStyle = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
} as const;

type Video = { kind: "file" | "embed"; src: string };

function getVideo(url?: string): Video | null {
  if (!url) return null;
  if (/\.(mp4|webm)(\?.*)?$/i.test(url)) return { kind: "file", src: url };
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return id ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
    }
    if (host.endsWith("youtube.com")) {
      const id = parsed.searchParams.get("v") || parsed.pathname.split("/").pop();
      return id ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
    }
    if (host.endsWith("vimeo.com")) {
      const id = parsed.pathname.split("/").find((part) => /^\d+$/.test(part));
      return id ? { kind: "embed", src: `https://player.vimeo.com/video/${id}` } : null;
    }
  } catch {
    return null;
  }
  return null;
}
