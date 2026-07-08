import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { serializeImages } from "@/lib/images";

const SOURCE_BASE = "https://nhattamvietnam.com";
const STORE_API = `${SOURCE_BASE}/wp-json/wc/store/v1/products`;

type StoreProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  short_description: string;
  description: string;
  prices: { price: string };
  images: { src: string }[];
  categories: { id: number; name: string; slug: string }[];
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  nbsp: " ",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
};

function decodeEntities(text: string): string {
  return text.replace(/&#(\d+);|&#x([0-9a-fA-F]+);|&(\w+);/g, (match, dec, hex, name) => {
    if (dec) return String.fromCodePoint(Number(dec));
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    return NAMED_ENTITIES[name] ?? match;
  });
}

function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(p|br|div|li)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .split("\n")
      .map((line) => line.trim())
      .join("\n")
      .trim()
  );
}

async function fetchAllProducts(): Promise<StoreProduct[]> {
  const all: StoreProduct[] = [];
  let page = 1;

  while (true) {
    const res = await fetch(`${STORE_API}?per_page=50&page=${page}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; NhatTamCrawler/1.0)" },
    });
    if (!res.ok) throw new Error(`Fetch thất bại trang ${page}: ${res.status}`);

    const batch = (await res.json()) as StoreProduct[];
    all.push(...batch);

    const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
    if (page >= totalPages || batch.length === 0) break;
    page++;
  }

  return all;
}

export type SyncResult = {
  total: number;
  created: number;
  updated: number;
  finishedAt: string;
};

export async function syncProducts(): Promise<SyncResult> {
  const items = await fetchAllProducts();

  let created = 0;
  let updated = 0;

  for (const item of items) {
    const name = decodeEntities(item.name);
    const price = Math.round(Number(item.prices.price) || 0);
    const images = serializeImages([...new Set(item.images.map((img) => img.src))]);
    const description = htmlToText(item.description || item.short_description || "");
    const sourceUrl = item.permalink;

    let categoryId: string | undefined;
    const sourceCategory = item.categories[0];
    if (sourceCategory) {
      const slug = slugify(sourceCategory.name);
      const category = await prisma.category.upsert({
        where: { slug },
        update: {},
        create: { name: sourceCategory.name, slug },
      });
      categoryId = category.id;
    }

    const existing = await prisma.product.findFirst({
      where: { sourceUrl },
    });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { name, price, images, description, categoryId },
      });
      updated++;
    } else {
      const baseSlug = slugify(name) || `san-pham-${item.id}`;
      let slug = baseSlug;
      let counter = 1;
      while (await prisma.product.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter++}`;
      }

      await prisma.product.create({
        data: { name, slug, price, images, description, sourceUrl, categoryId },
      });
      created++;
    }
  }

  return { total: items.length, created, updated, finishedAt: new Date().toISOString() };
}
