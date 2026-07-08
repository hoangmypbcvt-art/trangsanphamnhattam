import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/images";
import ProductForm from "@/components/ProductForm";

type Params = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Params) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Sửa sản phẩm</h1>
      <ProductForm
        productId={product.id}
        initial={{
          name: product.name,
          price: product.price,
          images: parseImages(product.images),
          description: product.description,
          sourceUrl: product.sourceUrl,
          categoryName: product.category?.name ?? null,
        }}
      />
    </div>
  );
}
