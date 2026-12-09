import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProjectCard from "@/components/ProjectCard";
import ArticleCard from "@/components/ArticleCard";
import { getArchiveIndex } from "@/lib/archive";
import { getProjects } from "@/lib/projects";

export default async function Home() {
  const { projects, unavailable } = await getProjects();
  const featured = [...projects]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 3);
  const articles = getArchiveIndex();
  return (
    <main className="page home-page">
      <header className="overview-bar">
        <span>
          <span className="small-star">✳</span> Have a project or role in mind? Book a 30-minute call.
        </span>
        <a
          href="https://calendly.com/kidunejoseph91/30min"
          target="_blank"
          rel="noreferrer"
        >
          Let’s connect <Icon name="arrow" width="16" height="16" />
        </a>
      </header>
      <section className="intro-grid" aria-label="Introduction">
        <div className="intro-card card">
          <div className="intro-person">
            <Image
              src="/Masonda-profile.jpg"
              alt="Joseph Masonda"
              width={56}
              height={56}
              priority
            />
            <div>
              <span className="eyebrow">Hello, I’m</span>
              <h1>
                Joseph Masonda<span className="wave">✳</span>
              </h1>
            </div>
          </div>
          <h2>
            Research and policy,
            <br />
            turned into stories
            <br />
            <span>people act on.</span>
          </h2>
          <p className="intro-description">
            Development communications from the Global South: campaigns,
            media, film and design for adult learning, education and civil
            society across Africa.
          </p>
          <Link href="/contact" className="button button-dark">
            <Icon name="chat" width="18" height="18" />
            Discuss a project
            <Icon name="arrow" width="17" height="17" />
          </Link>
          <div className="intro-tags">
            <span>
              <Icon name="globe" />
              Development communications
            </span>
            <span>
              <Icon name="article" />
              Research to content
            </span>
            <span>
              <Icon name="chat" />
              Campaigns & media
            </span>
            <span>
              <Icon name="pen" />
              Film & design
            </span>
          </div>
          <div className="intro-foot">
            <span>Based in Dar es Salaam, TZ</span>
            <span>In communications since 2019</span>
          </div>
        </div>
        <div className="intro-art">
          <div className="art-panel paper-panel">
            <Image
              src="/images/paper-flow.webp"
              alt="Sculptural white paper flowing in delicate layers"
              fill
              priority
              sizes="(min-width: 1100px) 30vw, (min-width: 768px) 40vw, 100vw"
            />
            <span className="art-label">
              Clarity in every detail{" "}
              <Icon name="spark" width="16" height="16" />
            </span>
          </div>
          <Link href="/work" className="art-panel orbit-panel">
            <Image
              src="/images/pastel-orbit.webp"
              alt="Lavender sphere and an iridescent blue orbit"
              fill
              sizes="(min-width: 1100px) 30vw, (min-width: 768px) 40vw, 100vw"
            />
            <span className="art-label">
              A different perspective{" "}
              <span className="round-arrow">
                <Icon name="arrow" />
              </span>
            </span>
          </Link>
        </div>
      </section>
      <div className="at-a-glance">
        <div>
          <Icon name="work" />
          <strong>9 films</strong>
          <span>documentaries and explainers</span>
        </div>
        <div>
          <Icon name="briefcase" />
          <strong>7+ years</strong>
          <span>in development communications, since 2019</span>
        </div>
        <Link href="/archive">
          <Icon name="article" />
          <strong>{articles.length} articles</strong>
          <span>
            published writing <Icon name="arrow" width="15" height="15" />
          </span>
        </Link>
      </div>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The portfolio</p>
            <h2>
              Selected projects
              <span className="count-badge">{featured.length}</span>
            </h2>
          </div>
          <Link href="/work" className="text-link">
            All projects <Icon name="right" width="17" height="17" />
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="project-grid">
            {featured.map((project, index) => (
              <ProjectCard key={project._id} project={project} index={index} />
            ))}
          </div>
        ) : (
          <div className="empty-card card">
            <Icon name="work" />
            <h3>
              {unavailable
                ? "The project collection is temporarily unavailable."
                : "More work is on the way."}
            </h3>
            <p>Get in touch to see examples of my work.</p>
            <Link className="button button-light" href="/contact">
              Get in touch <Icon name="arrow" />
            </Link>
          </div>
        )}
      </section>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected writing</p>
            <h2>Writing & ideas</h2>
          </div>
          <Link href="/archive" className="text-link">
            All stories <Icon name="right" width="17" height="17" />
          </Link>
        </div>
        <div className="article-grid">
          {articles.slice(0, 3).map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>
      <section className="collaboration-card card">
        <span className="collaboration-icon">
          <Icon name="chat" width="28" height="28" />
        </span>
        <div>
          <h2>Have research that needs an audience?</h2>
          <p>Let’s plan how to get it to the people who need it.</p>
        </div>
        <Link href="/contact" className="button button-dark">
          Let’s talk <Icon name="arrow" />
        </Link>
      </section>
    </main>
  );
}
