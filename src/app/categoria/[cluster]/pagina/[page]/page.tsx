import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView, { PAGE_SIZE } from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  if (!meta) return { title: "Categoría no encontrada" };

  return {
    title: `${meta.name} — Página ${pageNum}`,
    description: meta.description,
    alternates: {
      canonical:
        pageNum === 1
          ? `${SITE_URL}/categoria/${meta.id}/`
          : `${SITE_URL}/categoria/${meta.id}/pagina/${pageNum}/`,
    },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  if (!meta) notFound();

  const pageNum = parseInt(page, 10);
  const articles = getPublishedArticlesByCluster(meta.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));

  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
    notFound();
  }

  return (
    <ClusterHubView
      title={`${meta.name} (${pageNum}).`}
      description={meta.description}
      badge={`${meta.badge} · Página ${pageNum}/${totalPages}`}
      articles={articles}
      currentPage={pageNum}
      basePath={`/categoria/${meta.id}`}
      cluster={meta}
    />
  );
}
