#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json DTOs from src/content/articles/*.json
 * and synchronizes status: "completed" in data/seo-plan.json.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const MAX_IMAGE_BYTES = 100 * 1024;

function countWords(str) {
  if (!str || typeof str !== "string") return 0;
  return str
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function computeArticleWordCount(a) {
  let total = 0;
  total += countWords(a.title);
  total += countWords(a.metaDescription);
  total += countWords(a.directAnswer);

  if (a.comparisonTable) {
    total += countWords(a.comparisonTable.caption);
    for (const h of a.comparisonTable.headers || []) total += countWords(h);
    for (const row of a.comparisonTable.rows || []) {
      for (const cell of row) total += countWords(cell);
    }
  }

  for (const prod of a.products || []) {
    total += countWords(prod.name);
    total += countWords(prod.bestFor);
    total += countWords(prod.analysis);
    for (const s of prod.keySpecs || []) total += countWords(s);
    for (const s of prod.pros || []) total += countWords(s);
    for (const s of prod.cons || []) total += countWords(s);
  }

  for (const sec of a.sections || []) {
    total += countWords(sec.heading);
    for (const p of sec.paragraphs || []) total += countWords(p);
    for (const b of sec.bullets || []) total += countWords(b);
    if (sec.callout) {
      total += countWords(sec.callout.label);
      total += countWords(sec.callout.text);
    }
    if (sec.table) {
      total += countWords(sec.table.caption);
      for (const h of sec.table.headers || []) total += countWords(h);
      for (const row of sec.table.rows || []) {
        for (const cell of row) total += countWords(cell);
      }
    }
  }

  if (a.buyersGuide) {
    total += countWords(a.buyersGuide.heading);
    for (const p of a.buyersGuide.paragraphs || []) total += countWords(p);
  }

  for (const f of a.faqs || []) {
    total += countWords(f.question);
    total += countWords(f.answer);
  }

  return total;
}

function main() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const planBySlug = new Map(plan.map((p) => [p.slug, p]));

  const files = fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
    : [];

  const indexEntries = [];
  const completedSlugs = new Set();

  for (const f of files) {
    const fp = path.join(ARTICLES_DIR, f);
    const a = JSON.parse(fs.readFileSync(fp, "utf8"));
    const p = planBySlug.get(a.slug);
    const wc = computeArticleWordCount(a);
    const readMin = Math.max(4, Math.ceil(wc / 210));

    let validImage = null;
    if (a.type === "transactional" && p?.requiresImage) {
      const imgFile = path.join(IMAGES_DIR, `${a.slug}.webp`);
      if (fs.existsSync(imgFile) && fs.statSync(imgFile).size < MAX_IMAGE_BYTES) {
        validImage = `/images/articles/${a.slug}.webp`;
      }
    }

    // Keep JSON metadata synced with plan calendar
    let changed = false;
    if (a.wordCount !== wc) {
      a.wordCount = wc;
      changed = true;
    }
    const readTimeStr = `${readMin} min de lectura`;
    if (a.readTime !== readTimeStr) {
      a.readTime = readTimeStr;
      changed = true;
    }
    if (p) {
      if (a.seoStatus !== p.seoStatus) { a.seoStatus = p.seoStatus; changed = true; }
      if (a.releaseAt !== p.releaseAt) { a.releaseAt = p.releaseAt; changed = true; }
      if (a.publishedAt !== p.releaseAt) { a.publishedAt = p.releaseAt; changed = true; }
      if (a.updatedAt !== p.releaseAt) { a.updatedAt = p.releaseAt; changed = true; }
      if (a.requiresImage !== Boolean(validImage)) { a.requiresImage = Boolean(validImage); changed = true; }
      if (a.image !== validImage) { a.image = validImage; changed = true; }
      if (validImage) {
        if (a.imageWidth !== 840) { a.imageWidth = 840; changed = true; }
        if (a.imageHeight !== 560) { a.imageHeight = 560; changed = true; }
      } else {
        if (a.imageWidth !== null) { a.imageWidth = null; changed = true; }
        if (a.imageHeight !== null) { a.imageHeight = null; changed = true; }
      }
    }
    if (changed) {
      fs.writeFileSync(fp, JSON.stringify(a, null, 2) + "\n", "utf8");
    }

    const minReq = a.type === "transactional" ? 1100 : 850;
    if (wc >= minReq) completedSlugs.add(a.slug);

    indexEntries.push({
      slug: a.slug,
      type: a.type,
      transactionalSubtype: a.type === "transactional" ? a.transactionalSubtype : null,
      cluster: a.cluster,
      title: a.title,
      metaDescription: a.metaDescription,
      primaryKeyword: a.primaryKeyword,
      wordCount: wc,
      requiresImage: Boolean(validImage),
      image: validImage,
      imageWidth: validImage ? 840 : null,
      imageHeight: validImage ? 560 : null,
      imageAlt: validImage ? a.imageAlt || a.title : null,
      readTime: readTimeStr,
      seoStatus: a.seoStatus,
      releaseAt: a.releaseAt,
      publishedAt: a.publishedAt,
      updatedAt: a.updatedAt,
    });
  }

  for (const p of plan) {
    p.status = completedSlugs.has(p.slug) ? "completed" : "pending";
  }

  const planLines = ["[", ...plan.map((o, i) => `  ${JSON.stringify(o)}${i < plan.length - 1 ? "," : ""}`), "]"];
  fs.writeFileSync(PLAN_PATH, planLines.join("\n") + "\n", "utf8");
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexEntries, null, 2) + "\n", "utf8");
  console.log(`Rebuilt data/article-index.json (${indexEntries.length} articles, ${completedSlugs.size}/${plan.length} completed).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
