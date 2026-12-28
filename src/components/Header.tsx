"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [solid, setSolid] = useState(!isHome);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setSolid(true);
      return;
    }

    const onScroll = () => {
      const vh = window.innerHeight || 800;
      setSolid(window.scrollY > vh * 6.5);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  const navClass = isHome
    ? `ravel-nav ${solid || menuOpen ? "is-solid" : ""}`
    : "ravel-nav-sticky";

  return (
    <header className={navClass}>
      <Link
        href={isHome ? "#top" : "/"}
        className="ravel-h text-[26px] sm:text-[32px] tracking-[-0.06em] text-[#100d0c] hover:text-[#c8101a] transition-colors"
      >
        CuantaResina<span className="text-[#c8101a]">.</span>
      </Link>

      <nav
        aria-label="Navegación principal"
        className="hidden md:flex items-center gap-[clamp(18px,2.4vw,38px)] text-[17px] font-semibold text-[#100d0c]"
      >
        <Link
          href={isHome ? "#calculadora" : "/calculadora/"}
          className="hover:text-[#c8101a] transition-colors"
        >
          Calculadora
        </Link>
        <Link
          href={isHome ? "#analisis-visuales" : "/#analisis-visuales"}
          className="hover:text-[#c8101a] transition-colors"
        >
          Rankings
        </Link>
        <Link
          href={isHome ? "#categorias" : "/#categorias"}
          className="hover:text-[#c8101a] transition-colors"
        >
          Categorías
        </Link>
        <Link href="/guias/" className="hover:text-[#c8101a] transition-colors">
          Guías
        </Link>
      </nav>

      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={menuOpen}
        className="md:hidden inline-flex items-center justify-center rounded-full border border-[#100d0c]/20 bg-[#ece0d8]/90 px-4 py-1.5 text-sm font-bold text-[#100d0c] cursor-pointer"
      >
        {menuOpen ? "Cerrar" : "Menú"}
      </button>

      {menuOpen && (
        <div className="md:hidden absolute left-0 right-0 top-full border-b border-[#100d0c]/15 bg-[#ece0d8] px-6 py-5 shadow-xl">
          <div className="flex flex-col gap-3 text-base font-bold text-[#100d0c]">
            <Link
              href={isHome ? "#calculadora" : "/calculadora/"}
              onClick={() => setMenuOpen(false)}
              className="py-1 hover:text-[#c8101a]"
            >
              Calculadora de Resina
            </Link>
            <Link
              href={isHome ? "#analisis-visuales" : "/#analisis-visuales"}
              onClick={() => setMenuOpen(false)}
              className="py-1 hover:text-[#c8101a]"
            >
              Rankings y Comparativas
            </Link>
            <Link
              href={isHome ? "#categorias" : "/#categorias"}
              onClick={() => setMenuOpen(false)}
              className="py-1 hover:text-[#c8101a]"
            >
              8 Categorías Especializadas
            </Link>
            <Link
              href="/guias/"
              onClick={() => setMenuOpen(false)}
              className="py-1 hover:text-[#c8101a]"
            >
              Todas las Guías
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
