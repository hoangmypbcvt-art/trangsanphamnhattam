import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { serializeImages } from "@/lib/images";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const categorySlug = searchParams.get("category")?.trim();

  const products = await prisma.product.findMany({
    where: {
      AND: [
        q ? { name: { contains: q, mode: "insensitive" } } : {},
        categorySlug ? { category: { slug: categorySlug } } : {},
      ],
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, price, images, description, sourceUrl, categoryName } = body;

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Tên sản phẩm là bắt buộc" }, { status: 400 });
  }

  let categoryId: string | undefined;
  if (categoryName) {
    const slug = slugify(categoryName);
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: categoryName, slug },
    });
    categoryId = category.id;
  }

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let counter = 1;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      price: Number(price) || 0,
      images: serializeImages(Array.isArray(images) ? images : []),
      description: description || null,
      sourceUrl: sourceUrl || null,
      categoryId,
    },
    include: { category: true },
  });

  return NextResponse.json(product, { status: 201 });
}
