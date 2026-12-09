import type { Metadata } from "next";
import { getPublishedArticles } from "@/lib/articles";
import PageHeader from "@/components/PageHeader";
import ArticleCollection from "@/components/ArticleCollection";
export const metadata: Metadata = {
  title: "Writing & ideas",
  description:
    "Articles by Joseph Masonda on adult education, communication, media and AI in Tanzania and East Africa.",
};
export default async function ArchivePage() {
  const articles = await getPublishedArticles();

  return (
    <main className="page">
      <PageHeader
        eyebrow="Articles and essays"
        title="Writing & ideas"
        description="Notes on communication, creativity, and a changing world. A few things I’ve learned, noticed, and wanted to share."
      />
      <ArticleCollection articles={articles} />
    </main>
  );
}
