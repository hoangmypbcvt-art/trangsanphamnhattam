"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function CartPage() {
  const { items, setQuantity, removeItem, totalAmount } = useCart();

  return (
    <div className="min-h-screen bg-neutral-50">
      <SiteHeader />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <h1 className="text-2xl font-bold text-neutral-900">Giỏ hàng của bạn</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center space-y-3">
            <p className="text-neutral-500">Giỏ hàng đang trống.</p>
            <Link href="/" className="text-neutral-900 font-semibold hover:underline">
              ← Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm divide-y divide-neutral-100">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 p-4">
                  <div className="relative w-16 h-16 bg-neutral-100 rounded-lg overflow-hidden shrink-0">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/san-pham/${item.slug}`}
                      className="text-sm font-medium text-neutral-900 hover:underline line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm text-neutral-500 mt-1">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuantity(item.productId, item.quantity - 1)}
                      className="w-7 h-7 rounded-md border border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => setQuantity(item.productId, item.quantity + 1)}
                      className="w-7 h-7 rounded-md border border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                    >
                      +
                    </button>
                  </div>

                  <p className="w-28 text-right text-sm font-semibold text-neutral-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
              <span className="text-neutral-600">Tổng cộng</span>
              <span className="text-xl font-bold text-neutral-900">{formatPrice(totalAmount)}</span>
            </div>

            <div className="flex items-center justify-between">
              <Link href="/" className="text-sm text-neutral-500 hover:underline">
                ← Tiếp tục mua sắm
              </Link>
              <Link
                href="/thanh-toan"
                className="bg-neutral-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-neutral-800"
              >
                Tiến hành thanh toán
              </Link>
            </div>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
