"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  type OrderStatus,
  type PaymentMethod,
} from "@/lib/orders";

type OrderItem = { id: string; productName: string; price: number; quantity: number };
type Order = {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  note: string | null;
  paymentMethod: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN");
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/orders/${id}`);
    if (res.ok) setOrder(await res.json());
  }, [id]);

  useEffect(() => {
    const timeout = setTimeout(load, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  async function handleStatusChange(status: OrderStatus) {
    setSaving(true);
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setSaving(false);
    if (res.ok) setOrder(await res.json());
  }

  if (!order) {
    return <p className="text-neutral-400">Đang tải...</p>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => router.push("/admin/orders")} className="text-sm text-neutral-500 hover:underline">
            ← Danh sách đơn hàng
          </button>
          <h1 className="text-2xl font-bold text-neutral-900 mt-1">Đơn hàng {order.code}</h1>
        </div>
        <select
          value={order.status}
          disabled={saving}
          onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-2 text-sm">
        <p className="text-neutral-900 font-semibold">Thông tin khách hàng</p>
        <p className="text-neutral-600">Họ tên: {order.customerName}</p>
        <p className="text-neutral-600">
          Điện thoại:{" "}
          <a href={`tel:${order.customerPhone}`} className="hover:underline">
            {order.customerPhone}
          </a>
        </p>
        <p className="text-neutral-600">Địa chỉ: {order.customerAddress}</p>
        {order.note && <p className="text-neutral-600">Ghi chú: {order.note}</p>}
        <p className="text-neutral-600">
          Thanh toán: {PAYMENT_METHOD_LABELS[order.paymentMethod as PaymentMethod] ?? order.paymentMethod}
        </p>
        <p className="text-neutral-400 text-xs">Đặt lúc: {formatDate(order.createdAt)}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
        <p className="text-neutral-900 font-semibold text-sm">Sản phẩm</p>
        <div className="divide-y divide-neutral-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between py-2 text-sm">
              <span className="text-neutral-600">
                {item.productName} × {item.quantity}
              </span>
              <span className="font-medium text-neutral-900">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between pt-3 border-t border-neutral-200 font-bold text-neutral-900">
          <span>Tổng cộng</span>
          <span>{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      <Link href={`/don-hang/${order.id}`} target="_blank" className="text-sm text-neutral-500 hover:underline">
        Xem trang xác nhận đơn hàng (khách hàng thấy) →
      </Link>
    </div>
  );
}
