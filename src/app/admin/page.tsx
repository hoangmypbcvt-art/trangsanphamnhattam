"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/format";
import { parseImages } from "@/lib/images";
import SyncButton from "@/components/SyncButton";

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: string;
  category: Category | null;
};

export default function AdminProductsPage() {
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

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Xóa sản phẩm "${name}"?`)) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-neutral-900">Sản phẩm</h1>
        <div className="flex items-center gap-3">
          <SyncButton onSynced={load} />
          <Link
            href="/admin/products/new"
            className="bg-neutral-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-neutral-800"
          >
            + Thêm sản phẩm
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          placeholder="Tìm theo tên..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm flex-1 min-w-[200px]"
        />
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Sản phẩm</th>
              <th className="text-left px-4 py-3 font-medium">Danh mục</th>
              <th className="text-left px-4 py-3 font-medium">Giá</th>
              <th className="text-right px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && products.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                  Chưa có sản phẩm nào.
                </td>
              </tr>
            )}
            {products.map((p) => {
              const thumbnail = parseImages(p.images)[0];
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3 flex items-center gap-3">
                    <div className="relative w-10 h-10 bg-neutral-100 rounded overflow-hidden shrink-0">
                      {thumbnail && (
                        <Image
                          src={thumbnail}
                          alt={p.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                          unoptimized
                        />
                      )}
                    </div>
                    <span className="font-medium text-neutral-900">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{p.category?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-900">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <Link
                      href={`/san-pham/${p.slug}`}
                      target="_blank"
                      className="text-neutral-600 hover:text-neutral-900 hover:underline"
                    >
                      Xem
                    </Link>
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="text-neutral-600 hover:text-neutral-900 hover:underline"
                    >
                      Sửa
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-600 hover:underline"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
