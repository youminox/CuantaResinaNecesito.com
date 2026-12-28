#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for CuantaResinaNecesito.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 3. Calls Supabase Edge Function `cuantaresinanecesito-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/cuantaresinanecesito-images";
const TOKEN = process.env.CRN_IMG_TOKEN || "crn-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level artisan woodworking studio framing",
  "50mm shallow depth-of-field close-up highlighting crystal-clear glossy epoxy surface reflections",
  "three-quarter elevated editorial composition over a tidy birch and walnut workbench",
  "45-degree diagonal overhead flat-lay on a matte cream craft surface",
  "85mm tight macro detail shot focusing on shimmering metallic mica swirls and glass-smooth resin edges",
  "low-angle studio craft bench framing with soft window bokeh in the background",
  "horizontal editorial lifestyle perspective inside a sunlit modern maker studio",
  "clean side-profile workbench angle capturing precision tools and translucent silicone molds",
  "overhead organized workshop composition with crisp natural shadows",
  "wide daylight craft table photograph with authentic layered depth",
];

const LIGHTINGS = [
  "crisp diffused morning studio window daylight with clean specular highlights",
  "warm late-afternoon golden sunlight grazing glossy cured resin and wood grain",
  "soft overcast north-facing workshop light rendering authentic silicone and mineral pigment colors",
  "directional side-lighting emphasizing deep optical clarity and liquid epoxy ripples",
  "balanced bright artisan studio illumination with soft natural falloff",
  "warm architectural pendant light paired with cool natural daylight fill",
  "clean midday diffused skylight illuminating fine crystalline details without glare",
];

const SETTINGS = [
  "sunlit artisan woodworking bench with raw live-edge walnut slabs and wood shavings",
  "minimalist bright craft studio counter lined with matte silicone work mat",
  "modern resin jewelry maker table with tidy glass jars and brass tools",
  "clean industrial-chic maker workshop with brushed steel bench and natural oak shelving",
  "bright Mediterranean craft atelier with warm stone counter and soft linen backdrop",
  "organized carpentry studio corner with clamps, sanded olive wood, and fine abrasives",
  "airy contemporary studio desk beside tall frosted glass windows",
  "precision laboratory-style craft workbench with neutral concrete surface",
];

const PALETTES = [
  "deep cobalt blue, warm walnut brown, crystal clear, crimson pigment accent",
  "golden amber honey, sanded birch cream, warm ochre, brushed stainless steel",
  "translucent turquoise, pure white pearl, pale oak, charcoal matte",
  "emerald mineral green, copper mica shimmer, warm beige linen, dark obsidian",
  "sapphire resin blue, frosted silicone white, terracotta accent, natural cedar",
  "smoky quartz gray, champagne gold leaf, warm paper cream, deep espresso wood",
  "ruby carmine tint, crystal water clear, raw aluminum, pale travertine",
];

function loadUsed() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsed(entries) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(entries, null, 2) + "\n", "utf8");
}

function existingWebpCount() {
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, idx, used) {
  const usedSigs = new Set(used.map((u) => u.signature));
  let chosen = null;
  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (idx + offset) % CAMERA_ANGLES.length;
    const lIdx = (idx * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (idx * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (idx * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSigs.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }
  const subject = item.uniqueVisualBrief || item.title;
  const prompt = [
    subject,
    `Setting: ${chosen.setting}`,
    `Lighting: ${chosen.lighting}`,
    `Camera angle: ${chosen.angle}`,
    `Color palette: ${chosen.palette}`,
    "No text, no labels, no logos, no watermarks.",
  ].join(". ");
  return { ...chosen, subject, prompt };
}

async function compressUnder100KB(rawBuffer, outPath) {
  let width = 840;
  let height = 560;
  let quality = 78;

  for (let attempt = 0; attempt < 12; attempt++) {
    const outBuf = await sharp(rawBuffer)
      .resize(width, height, { fit: "cover", position: "centre" })
      .webp({ quality, effort: 6 })
      .toBuffer();

    if (outBuf.length < MAX_BYTES) {
      fs.writeFileSync(outPath, outBuf);
      return { bytes: outBuf.length, width, height, quality };
    }

    if (quality > 40) {
      quality -= 8;
    } else {
      width = Math.round(width * 0.9);
      height = Math.round(height * 0.9);
      quality = Math.max(34, quality - 4);
    }
  }
  throw new Error(`Could not compress under 100 KB: ${outPath}`);
}

async function generateOne(item, idx) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`SAFETY BLOCK: ${item.slug} is not an approved requiresImage transactional item.`);
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0 && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return;
  }

  const currentTotal = existingWebpCount();
  if (currentTotal >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD LIMIT REACHED: ${currentTotal}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  const used = loadUsed();
  const parts = buildUniquePromptParts(item, idx, used);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-crn-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt: parts.prompt, size: "landscape" }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.ok || !json?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: ${json?.error || res.status}`);
  }

  const rawBuf = Buffer.from(json.b64_json, "base64");
  const stats = await compressUnder100KB(rawBuf, outPath);

  const updated = used.filter((u) => u.slug !== item.slug);
  updated.push({
    slug: item.slug,
    subject: parts.subject,
    setting: parts.setting,
    lighting: parts.lighting,
    angle: parts.angle,
    palette: parts.palette,
    signature: parts.signature,
    model: "gpt-image-2.5-flare",
    quality: "low",
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    createdAt: new Date().toISOString(),
  });
  saveUsed(updated);

  console.log(
    `[OK ${existingWebpCount()}/${MAX_TOTAL_IMAGES}] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`
  );
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage);
  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan requests ${required.length} images, exceeding MAX_TOTAL_IMAGES=${MAX_TOTAL_IMAGES}`);
  }

  const args = process.argv.slice(2);
  if (args.includes("--all-required")) {
    for (let i = 0; i < required.length; i++) {
      await generateOne(required[i], i);
    }
    return;
  }

  const slugIdx = args.indexOf("--slug");
  if (slugIdx >= 0 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const idx = required.findIndex((r) => r.slug === slug);
    if (idx < 0) throw new Error(`Slug ${slug} is not marked requiresImage: true in data/seo-plan.json`);
    await generateOne(required[idx], idx);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
