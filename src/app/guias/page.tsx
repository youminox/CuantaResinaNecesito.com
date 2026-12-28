import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas las Guías, Rankings y Comparativas de Resina Epoxi",
  description:
    "Explora todas nuestras comparativas reales de resinas epoxi, moldes de silicona, pigmentos, básculas, cámaras de vacío y guías técnicas de taller en español.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Guías y comparativas."
      description="Índice completo de análisis técnicos de productos en Amazon España y USA/Latinoamérica junto con tutoriales de cálculo, curado y emprendimiento en resina epoxi."
      badge="Biblioteca Editorial Activa"
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
