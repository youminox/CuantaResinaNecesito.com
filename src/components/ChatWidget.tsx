"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface RecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  subtitle?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live?: boolean;
  region?: AmazonStoreRegion;
  cta_label?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: RecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asistente técnico de CuantaResinaNecesito.com. Dime las medidas de tu molde, la marca de resina que usas o si necesitas calcular el costo y precio de venta de tu pieza.";

const INITIAL_SUGGESTIONS = [
  "¿Cuánta resina necesito para una mesa río de 120×60×4 cm?",
  "¿Por qué mi resina quedó pegajosa y cómo arreglarla?",
  "¿Qué proporción usar en peso para Resin Pro o Epodex?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("crn-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    try {
      let vid = localStorage.getItem("crn_visitor_id");
      if (!vid) {
        vid = `crn-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("crn_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(product: RecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: product.asin || product.id || "chat-product",
        article_title: product.title,
        category: "chat-amazon-product",
        target_url: product.url,
        page_url: window.location.href,
      });
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(CHAT_ENDPOINT, blob)) return;
      }
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // never block navigation
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recs = Array.isArray(data.recommended_products)
          ? (data.recommended_products as RecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply, recommended_products: recs },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este momento. Intenta de nuevo en unos segundos o utiliza nuestra Calculadora Interactiva de Resina Epoxi.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto puedes calcular tu mezcla exacta de Parte A y Parte B en la Calculadora Interactiva.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 flex h-[540px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-[#ece0d8] shadow-2xl"
          role="dialog"
          aria-label="Asistente Técnico de Resina Epoxi"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-4 py-3 text-[#ece0d8]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c8101a] text-sm text-white">
                🧪
              </span>
              <div>
                <p className="text-sm font-black leading-none">Asesor de Resina</p>
                <p className="mt-0.5 font-mono text-[10px] text-[#d6c5b8]">
                  En línea · Mezclas, Curado y Costos ({region === "ES" ? "Amazon.es" : "Amazon.com"})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold hover:bg-white/20 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
            {messages.map((m, i) => {
              const liveFetched = m.recommended_products?.find(
                (p) => p.live && p.region === "ES" && p.price_display && p.fetched_at
              )?.fetched_at;
              const legalTimestamp = liveFetched ? formatAmazonFetchedAt(liveFetched) : null;

              return (
                <div key={i} className="space-y-2">
                  <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-[#c8101a] text-white"
                          : "border border-[#d6c5b8] bg-white text-[#100d0c]"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>

                  {m.role === "assistant" &&
                    Array.isArray(m.recommended_products) &&
                    m.recommended_products.length > 0 && (
                      <div className="space-y-2 pl-1 pr-2">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5d4f47]">
                          Recomendado en Amazon {region === "ES" ? "España" : "USA/Latam"}
                        </p>
                        {m.recommended_products.map((prod, pIdx) => {
                          const imgKey = `${i}-${pIdx}-${prod.asin || prod.id || prod.title}`;
                          const showLivePrice = Boolean(
                            prod.live === true &&
                              prod.region === "ES" &&
                              !prod.is_out_of_stock &&
                              prod.price_display
                          );
                          return (
                            <div
                              key={imgKey}
                              className="flex gap-2.5 rounded-2xl border border-[#d6c5b8] bg-[#f5ede7] p-2.5 shadow-xs"
                            >
                              {prod.image_url && !failedImages[imgKey] && (
                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#d6c5b8] bg-white p-1.5"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </a>
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold text-[#c8101a]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showLivePrice && prod.in_stock && (
                                    <span className="font-mono text-[9px] font-bold text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {prod.live === true &&
                                    prod.region === "ES" &&
                                    prod.is_out_of_stock && (
                                      <span className="font-mono text-[9px] font-bold text-amber-800">
                                        Sin stock
                                      </span>
                                    )}
                                </div>
                                <p className="line-clamp-2 text-[11px] font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>
                                {showLivePrice && (
                                  <div className="flex flex-wrap items-baseline gap-1.5">
                                    <span className="text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="text-[10px] text-[#6a5b52] line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {typeof prod.savings_percentage === "number" &&
                                      prod.savings_percentage > 0 && (
                                        <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                          -{prod.savings_percentage}%
                                        </span>
                                      )}
                                  </div>
                                )}
                                <div className="pt-0.5">
                                  <a
                                    href={prod.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    onClick={() => trackProductClick(prod)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[10px] font-bold text-white hover:bg-[#a90c15] transition-colors"
                                  >
                                    <span>
                                      {prod.cta_label ||
                                        (region === "ES"
                                          ? "Ver en Amazon.es"
                                          : "Ver en Amazon.com")}
                                    </span>
                                    <span>→</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {legalTimestamp && (
                          <p className="text-[9px] leading-tight text-[#6a5b52]">
                            {legalTimestamp}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#d6c5b8] bg-white px-3.5 py-2 text-[#5d4f47]">
                  Calculando respuesta técnica...
                </div>
              </div>
            )}

            {!loading && suggestions.length > 0 && messages.length <= 2 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="rounded-full border border-[#d6c5b8] bg-white px-2.5 py-1 text-left text-[11px] font-semibold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a] transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#d6c5b8] bg-[#f5ede7] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tus medidas o duda..."
              className="flex-1 rounded-full border border-[#d6c5b8] bg-white px-3.5 py-2 text-xs text-[#100d0c] placeholder:text-[#7c6d63]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2 text-xs font-bold text-white hover:bg-[#a90c15] disabled:opacity-50 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir chat técnico de resina epoxi"
        className="flex items-center gap-2 rounded-full bg-[#100d0c] px-4 py-3 text-xs font-extrabold text-[#ece0d8] shadow-xl hover:bg-[#c8101a] transition-colors cursor-pointer"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#c8101a] text-xs text-white">
          🧪
        </span>
        <span>{open ? "Cerrar chat" : "Asesor Resina IA"}</span>
      </button>
    </div>
  );
}
