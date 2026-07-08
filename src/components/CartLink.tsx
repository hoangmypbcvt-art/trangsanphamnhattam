"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CartLink() {
  const { totalQuantity } = useCart();

  return (
    <Link
      href="/gio-hang"
      className="relative bg-white text-neutral-900 text-sm font-semibold px-4 py-2 rounded-full hover:bg-neutral-200"
    >
      🛒 Giỏ hàng
      {totalQuantity > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {totalQuantity}
        </span>
      )}
    </Link>
  );
}
