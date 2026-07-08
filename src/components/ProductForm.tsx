"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  productId?: string;
  initial?: {
    name: string;
    price: number;
    images: string[];
    description: string | null;
    sourceUrl: string | null;
    categoryName: string | null;
  };
};

export default function ProductForm({ productId, initial }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [imagesText, setImagesText] = useState((initial?.images ?? []).join("\n"));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? "");
  const [categoryName, setCategoryName] = useState(initial?.categoryName ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const images = imagesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const payload = { name, price: Number(price) || 0, images, description, sourceUrl, categoryName };
    const res = await fetch(productId ? `/api/products/${productId}` : "/api/products", {
      method: productId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Có lỗi xảy ra");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5 max-w-2xl">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-neutral-700">Tên sản phẩm *</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-neutral-700">Giá (₫)</label>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-neutral-700">Danh mục</label>
          <input
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="VD: Máy massage"
            className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-neutral-700">URL hình ảnh (mỗi dòng một ảnh, ảnh đầu tiên là ảnh đại diện)</label>
        <textarea
          value={imagesText}
          onChange={(e) => setImagesText(e.target.value)}
          rows={3}
          placeholder={"https://.../anh-1.jpg\nhttps://.../anh-2.jpg"}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-neutral-700">Mô tả</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-neutral-700">Link nguồn</label>
        <input
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-neutral-900 text-white text-sm font-medium px-5 py-2.5 rounded-md hover:bg-neutral-800 disabled:opacity-60"
        >
          {saving ? "Đang lưu..." : "Lưu sản phẩm"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="text-sm font-medium px-5 py-2.5 rounded-md border border-neutral-300 hover:bg-neutral-50"
        >
          Hủy
        </button>
      </div>
    </form>
  );
}
