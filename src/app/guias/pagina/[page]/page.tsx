import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView, { PAGE_SIZE } from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  return {
    title: `Guías y Comparativas de Resina Epoxi — Página ${pageNum}`,
    description: `Página ${pageNum} del archivo de guías técnicas y comparativas de resina epoxi en Amazon.`,
    alternates: {
      canonical: pageNum === 1 ? `${SITE_URL}/guias/` : `${SITE_URL}/guias/pagina/${pageNum}/`,
    },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = parseInt(page, 10);
  const articles = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));

  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
    notFound();
  }

  return (
    <ClusterHubView
      title={`Guías y comparativas (${pageNum}).`}
      description="Archivo paginado de análisis de productos de Amazon y guías técnicas de resina epoxi."
      badge={`Página ${pageNum} de ${totalPages}`}
      articles={articles}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
