"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { parseImages } from "@/lib/images";
import AddToCartButton from "@/components/AddToCartButton";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: string;
  description: string | null;
  category: Category | null;
};

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    const res = await fetch(`/api/products?${params.toString()}`);
    setProducts(await res.json());
    setLoading(false);
  }, [q, categorySlug]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(load, 250);
    return () => clearTimeout(timeout);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <input
          placeholder="Tìm kiếm sản phẩm..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[220px] bg-white"
        />
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-neutral-400 text-sm">Đang tải sản phẩm...</p>}
      {!loading && products.length === 0 && (
        <p className="text-neutral-400 text-sm">Không tìm thấy sản phẩm phù hợp.</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {products.map((p) => {
          const thumbnail = parseImages(p.images)[0];
          return (
            <div
              key={p.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <Link href={`/san-pham/${p.slug}`} className="contents">
                <div className="relative aspect-square bg-neutral-100">
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-300 text-sm">
                      Không có ảnh
                    </div>
                  )}
                </div>
                <div className="px-3 pt-3 flex flex-col flex-1 gap-1">
                  {p.category && (
                    <span className="text-xs text-neutral-400">{p.category.name}</span>
                  )}
                  <h3 className="text-sm font-medium text-neutral-900 line-clamp-2">{p.name}</h3>
                  <p className="text-sm font-semibold text-neutral-900 mt-auto">
                    {formatPrice(p.price)}
                  </p>
                </div>
              </Link>
              <div className="p-3 pt-2">
                <AddToCartButton
                  productId={p.id}
                  slug={p.slug}
                  name={p.name}
                  price={p.price}
                  image={thumbnail ?? null}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
