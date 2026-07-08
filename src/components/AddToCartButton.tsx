"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

type Props = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  className?: string;
};

export default function AddToCartButton({ productId, slug, name, price, image, className }: Props) {
  const { addItem } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem({ productId, slug, name, price, image });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      onClick={handleClick}
      onMouseDown={() => router.prefetch("/gio-hang")}
      className={
        className ??
        "block w-full text-center text-xs font-semibold bg-neutral-900 text-white rounded-md py-2 hover:bg-neutral-800"
      }
    >
      {added ? "Đã thêm ✓" : "🛒 Thêm vào giỏ"}
    </button>
  );
}
