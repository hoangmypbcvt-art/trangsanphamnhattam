import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/images";
import { formatPrice } from "@/lib/format";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/contact";
import ProductGallery from "@/components/ProductGallery";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AddToCartButton from "@/components/AddToCartButton";

type Params = { params: Promise<{ slug: string }> };

export default async function ProductDetailPage({ params }: Params) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) notFound();

  const images = parseImages(product.images);

  return (
    <div className="min-h-screen bg-neutral-50">
      <SiteHeader />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/" className="text-sm text-neutral-500 hover:underline">
          ← Quay lại danh sách sản phẩm
        </Link>

        <div className="mt-4 grid md:grid-cols-2 gap-10">
          <ProductGallery images={images} name={product.name} />

          <div className="space-y-5">
            {product.category && (
              <span className="inline-block text-xs font-medium text-neutral-500 bg-neutral-200 rounded-full px-3 py-1">
                {product.category.name}
              </span>
            )}
            <h1 className="text-2xl font-bold text-neutral-900">{product.name}</h1>
            <p className="text-3xl font-bold text-neutral-900">{formatPrice(product.price)}</p>

            <div className="grid grid-cols-2 gap-3">
              <AddToCartButton
                productId={product.id}
                slug={product.slug}
                name={product.name}
                price={product.price}
                image={images[0] ?? null}
                className="text-center bg-neutral-900 text-white font-semibold rounded-lg py-3 hover:bg-neutral-800"
              />
              <a
                href={`tel:${PHONE_TEL}`}
                className="block text-center bg-white border border-neutral-300 text-neutral-900 font-semibold rounded-lg py-3 hover:bg-neutral-50"
              >
                📞 {PHONE_DISPLAY}
              </a>
            </div>

            {product.description && (
              <div className="pt-4 border-t border-neutral-200">
                <h2 className="text-sm font-semibold text-neutral-900 mb-2">Mô tả sản phẩm</h2>
                <p className="text-sm text-neutral-700 whitespace-pre-line leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
