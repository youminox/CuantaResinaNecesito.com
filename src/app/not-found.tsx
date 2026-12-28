import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-20 sm:py-28">
      <div className="wrap max-w-2xl text-center space-y-6">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
          Error 404
        </p>
        <h1 className="ravel-h text-5xl sm:text-7xl text-[#100d0c]">
          Página no encontrada.
        </h1>
        <p className="text-base text-[#3d332e]">
          La guía o herramienta que buscas no existe o ha cambiado de ubicación. Puedes calcular tu mezcla exacta de resina o explorar nuestro índice actualizado.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/" className="btn">
            Ir al inicio
          </Link>
          <Link href="/calculadora/" className="more text-[#100d0c]">
            Abrir calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}
