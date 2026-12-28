#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization & Vault Calendar Audit for data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
const imgs = plan.filter((p) => p.requiresImage);
const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");

if (plan.length !== 300) errors.push(`Expected 300 total items, found ${plan.length}`);
if (tx.length !== 160) errors.push(`Expected 160 transactional, found ${tx.length}`);
if (info.length !== 140) errors.push(`Expected 140 informational, found ${info.length}`);
if (imgs.length !== 20) errors.push(`Expected exactly 20 requiresImage:true, found ${imgs.length}`);
if (indexed.length !== 60) errors.push(`Expected 60 Day-1 indexed (20%), found ${indexed.length}`);
if (vault.length !== 240) errors.push(`Expected 240 vault (80%), found ${vault.length}`);

const slugs = new Set();
const pks = new Set();
const titles = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const day1ByCluster = new Map();
const vaultPerDay = new Map();

for (const item of plan) {
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const pk = item.primaryKeyword.toLowerCase().trim();
  if (pks.has(pk)) errors.push(`Duplicate primaryKeyword: ${pk}`);
  pks.add(pk);

  const t = item.title.toLowerCase().trim();
  if (titles.has(t)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(t);

  if (/202[4-9]|2030/.test(item.slug)) errors.push(`Slug contains year: ${item.slug}`);
  if (/[^a-z0-9-]/.test(item.slug)) errors.push(`Slug has invalid chars: ${item.slug}`);

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 2) {
      errors.push(`Missing amazonBrandsModels on ${item.slug}`);
    }
    if (item.minWords < 1100) errors.push(`Transactional minWords < 1100 on ${item.slug}`);
  } else {
    if (item.transactionalSubtype !== null) errors.push(`Informational has subtype: ${item.slug}`);
    if (item.requiresImage) errors.push(`Informational MUST NOT require image: ${item.slug}`);
    if (item.minWords < 850) errors.push(`Informational minWords < 850 on ${item.slug}`);
  }

  if (item.requiresImage && item.seoStatus !== "indexed") {
    errors.push(`Image item ${item.slug} is not Day-1 indexed`);
  }

  if (item.seoStatus === "indexed") {
    day1ByCluster.set(item.cluster, (day1ByCluster.get(item.cluster) || 0) + 1);
  } else {
    vaultPerDay.set(item.releaseAt, (vaultPerDay.get(item.releaseAt) || 0) + 1);
  }

  if (!Array.isArray(item.relatedClusterSlugs) || item.relatedClusterSlugs.length < 3) {
    errors.push(`Item ${item.slug} has < 3 relatedClusterSlugs`);
  } else {
    for (const rel of item.relatedClusterSlugs) {
      const target = bySlug.get(rel);
      if (!target) errors.push(`Unknown related slug ${rel} on ${item.slug}`);
      else if (target.releaseAt > item.releaseAt) {
        errors.push(`Future link violation: ${item.slug} (${item.releaseAt}) -> ${rel} (${target.releaseAt})`);
      }
    }
  }
}

for (const [c, cnt] of day1ByCluster.entries()) {
  if (cnt < 3) errors.push(`Cluster ${c} has < 3 active Day-1 items (${cnt})`);
}
for (const [day, cnt] of vaultPerDay.entries()) {
  if (cnt > 2) errors.push(`Vault spike on ${day}: ${cnt} items (expected <= 2/day)`);
}

console.log("=== SEO PLAN AUDIT (CuantaResinaNecesito.com) ===");
console.log(`Total: ${plan.length} | Tx: ${tx.length} | Info: ${info.length} | Images: ${imgs.length}`);
console.log(`Day-1 Indexed: ${indexed.length} | Vault: ${vault.length} across ${vaultPerDay.size} days`);
console.log("Day-1 per cluster:", Object.fromEntries(day1ByCluster));

if (errors.length > 0) {
  console.error(`\nFAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
