"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";

export default function RavelThreadShowcase({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const anchor1Ref = useRef<HTMLDivElement | null>(null);
  const anchor2Ref = useRef<HTMLDivElement | null>(null);
  const anchor3Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!sec || !svg || !path) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 1;
    let secTop = 0;
    let secHeight = 1;

    const buildPath = () => {
      const rect = sec.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(H));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;
      const pts: { x: number; y: number }[] = [{ x: startX, y: 0 }];

      const anchors = [anchor1Ref.current, anchor2Ref.current, anchor3Ref.current];
      for (const el of anchors) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left - rect.left + r.width / 2;
        const cy = r.top - rect.top + r.height / 2;
        if (isMobile) {
          pts.push({ x: W - 9, y: Math.max(40, cy - r.height * 0.45) });
          pts.push({ x: cx, y: cy });
          pts.push({ x: W - 9, y: Math.min(H - 20, cy + r.height * 0.45) });
        } else {
          pts.push({ x: cx, y: cy });
        }
      }

      pts.push({ x: isMobile ? W - 9 : W * 0.5, y: H });

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const m = Math.max(40, Math.abs(p1.y - p0.y) * 0.55);
        d += ` C ${p0.x.toFixed(1)} ${(p0.y + m).toFixed(1)}, ${p1.x.toFixed(1)} ${(p1.y - m).toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      path.setAttribute("stroke-width", String(Math.max(5, W * 0.0065)));
      totalLen = Math.max(1, path.getTotalLength());
      path.style.strokeDasharray = `${totalLen}`;

      updateScroll();
    };

    const updateScroll = () => {
      if (prefersReduced) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const progress = Math.max(
        0,
        Math.min(1, (window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight)
      );
      path.style.strokeDashoffset = `${totalLen * (1 - progress)}`;
    };

    buildPath();
    const ro = new ResizeObserver(() => buildPath());
    ro.observe(sec);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", buildPath);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => buildPath()).catch(() => {});
    }

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", buildPath);
    };
  }, []);

  return (
    <section id="taller" ref={sectionRef} className="ravel-workshop">
      {/* Live-Drawn Continuous Crimson Resin Thread (Ravel #yarn mechanic) */}
      <svg
        id="resin-thread"
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="wrap relative z-10">
        {/* Interactive Calculator anchored directly on the flowing crimson resin stream */}
        <div ref={anchor1Ref}>{children}</div>

        {/* Ravel Editorial Dual Showcase Heading */}
        <div className="mt-24 sm:mt-32">
          <h2
            className="ravel-h text-[#100d0c]"
            style={{ fontSize: "clamp(46px, 8.2vw, 148px)" }}
          >
            Dos componentes.
            <br />
            Un espejo eterno.
          </h2>
        </div>

        {/* Row 1: River Tables & Deep Pour (#mesas-rio) */}
        <article
          id="mesas-rio"
          className="mt-16 sm:mt-24 grid items-center gap-[clamp(24px,5vw,90px)] md:grid-cols-2"
        >
          <div
            ref={anchor2Ref}
            className="overflow-hidden rounded-[2rem] border border-[#100d0c]/12 bg-[#f5ede7] p-6 sm:p-10 shadow-lg"
          >
            <div className="aspect-[4/3] w-full rounded-2xl bg-gradient-to-br from-[#0a2a9c] via-[#1742b8] to-[#5a3b24] p-6 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-white/80">
                <span>Colada Profunda · 5 a 10 cm</span>
                <span>2:1 en peso</span>
              </div>
              <div>
                <p className="ravel-h text-3xl sm:text-4xl">Mesas Río.</p>
                <p className="mt-2 text-sm text-white/85 max-w-sm">
                  Baja exotermia, viscosidad ultra fluida y resistencia UV para unir nogal, olivo o parota sin grietas térmicas.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-black/30 px-3 py-1">Epodex PRO+</span>
                <span className="rounded-full bg-black/30 px-3 py-1">Resin Pro Epoxytable</span>
                <span className="rounded-full bg-black/30 px-3 py-1">Superclear 2.0</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3
              className="ravel-h text-[#100d0c]"
              style={{ fontSize: "clamp(42px, 6.2vw, 110px)" }}
            >
              Alto espesor.
            </h3>
            <p className="max-w-[24em] text-[clamp(18px,1.5vw,23px)] leading-snug text-[#2c2420]">
              Madera noble, pigmentos de mica cobalto y coladas limpias de una sola capa. Calcula tu volumen exacto restando los tablones y elige resinas reales de baja exotermia.
            </p>
            <div className="pt-2 flex flex-wrap gap-5">
              <Link href="/mejores-resinas-epoxi-mesas-rio-alto-espesor/" className="more text-[#100d0c]">
                Ver ranking de alto espesor
              </Link>
              <Link href="/categoria/resinas-epoxi-transparentes-colada/" className="more text-[#0a2a9c]">
                Explorar resinas epoxi
              </Link>
            </div>
          </div>
        </article>

        {/* Row 2: Jewelry, Silicone Molds & Bubble-Free Curing (#joyeria-moldes) */}
        <article
          id="joyeria-moldes"
          className="mt-20 sm:mt-28 grid items-center gap-[clamp(24px,5vw,90px)] md:grid-cols-2"
        >
          <div className="order-2 md:order-1 md:pl-[clamp(0px,4vw,72px)] space-y-4">
            <h3
              className="ravel-h text-[#100d0c]"
              style={{ fontSize: "clamp(42px, 6.2vw, 110px)" }}
            >
              Cristal puro.
            </h3>
            <p className="max-w-[24em] text-[clamp(18px,1.5vw,23px)] leading-snug text-[#2c2420]">
              Moldes de silicona espejo, flores prensadas, resina UV sin pegajosidad y cámaras de vacío compactas para llevar tu emprendimiento artesanal a márgenes rentables.
            </p>
            <div className="pt-2 flex flex-wrap gap-5">
              <Link href="/mejores-moldes-silicona-resina-epoxi/" className="more text-[#100d0c]">
                Mejores moldes de silicona
              </Link>
              <Link href="/mejores-maquinas-camaras-eliminar-burbujas-resina/" className="more text-[#7a4a00]">
                Eliminar burbujas
              </Link>
            </div>
          </div>

          <div
            ref={anchor3Ref}
            className="order-1 md:order-2 overflow-hidden rounded-[2rem] border border-[#100d0c]/12 bg-[#f5ede7] p-6 sm:p-10 shadow-lg"
          >
            <div className="aspect-[4/3] w-full rounded-2xl bg-gradient-to-br from-[#7a4a00] via-[#b87314] to-[#2e1b08] p-6 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-white/80">
                <span>Joyería &amp; Encapsulados</span>
                <span>Filtro UV + HALS</span>
              </div>
              <div>
                <p className="ravel-h text-3xl sm:text-4xl">Moldes &amp; UV.</p>
                <p className="mt-2 text-sm text-white/85 max-w-sm">
                  Transparencia óptica para bisutería botánica, posavasos geoda, bandejas y recuerdos preservados sin amarilleamiento.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-black/30 px-3 py-1">Resin Pro iCrystal</span>
                <span className="rounded-full bg-black/30 px-3 py-1">ArtResin 1:1</span>
                <span className="rounded-full bg-black/30 px-3 py-1">Let&apos;s Resin UV</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
