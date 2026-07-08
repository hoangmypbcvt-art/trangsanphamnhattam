import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { serializeImages } from "@/lib/images";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const { name, price, images, description, sourceUrl, categoryName } = body;

  let categoryId: string | null | undefined;
  if (categoryName === "" || categoryName === null) {
    categoryId = null;
  } else if (categoryName) {
    const slug = slugify(categoryName);
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: categoryName, slug },
    });
    categoryId = category.id;
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(price !== undefined ? { price: Number(price) || 0 } : {}),
      ...(images !== undefined ? { images: serializeImages(Array.isArray(images) ? images : []) } : {}),
      ...(description !== undefined ? { description: description || null } : {}),
      ...(sourceUrl !== undefined ? { sourceUrl: sourceUrl || null } : {}),
      ...(categoryId !== undefined ? { categoryId } : {}),
    },
    include: { category: true },
  });

  return NextResponse.json(product);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
