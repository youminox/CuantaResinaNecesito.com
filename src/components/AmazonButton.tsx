"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonLinkTarget,
  type AmazonStoreRegion,
} from "@/lib/amazon";

export default function AmazonButton({
  target,
  label = "Ver precio en Amazon",
  className = "",
}: {
  target: AmazonLinkTarget;
  label?: string;
  className?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl(target, region);
  const storeTag = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      className={
        className ||
        "inline-flex items-center justify-center gap-2 rounded-full bg-[#c8101a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#a90c15] hover:scale-[1.02] transition-all"
      }
    >
      <span>{label}</span>
      <span className="rounded-full bg-black/20 px-2 py-0.5 font-mono text-[10px] font-bold">
        {storeTag}
      </span>
    </a>
  );
}
