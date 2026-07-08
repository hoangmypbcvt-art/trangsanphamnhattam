"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/orders";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalAmount, clear } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Giỏ hàng đang trống");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        customerAddress,
        note,
        paymentMethod,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });
    setSubmitting(false);

    if (res.ok) {
      const order = await res.json();
      clear();
      router.push(`/don-hang/${order.id}`);
    } else {
      const data = await res.json();
      setError(data.error ?? "Đặt hàng thất bại, vui lòng thử lại");
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <SiteHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm p-8 text-center space-y-3">
            <p className="text-neutral-500">Giỏ hàng đang trống, không thể thanh toán.</p>
            <Link href="/" className="text-neutral-900 font-semibold hover:underline">
              ← Về trang chủ
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <SiteHeader />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-neutral-900 mb-6">Thanh toán</h1>

        <div className="grid md:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <div className="space-y-1">
              <label className="text-sm font-medium text-neutral-700">Họ và tên *</label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-neutral-700">Số điện thoại *</label>
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-neutral-700">Địa chỉ giao hàng *</label>
              <textarea
                required
                rows={2}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-neutral-700">Ghi chú</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-neutral-700">Phương thức thanh toán *</label>
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method}
                  className="flex items-center gap-2 border border-neutral-300 rounded-md px-3 py-2 text-sm cursor-pointer has-[:checked]:border-neutral-900 has-[:checked]:bg-neutral-50"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  {PAYMENT_METHOD_LABELS[method]}
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-neutral-900 text-white font-semibold rounded-lg py-3 hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? "Đang đặt hàng..." : "Đặt hàng"}
            </button>
          </form>

          <div className="bg-white rounded-xl shadow-sm p-6 h-fit space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900">Đơn hàng của bạn</h2>
            <div className="divide-y divide-neutral-100">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between py-2 text-sm">
                  <span className="text-neutral-600">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium text-neutral-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3 border-t border-neutral-200 font-bold text-neutral-900">
              <span>Tổng cộng</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
