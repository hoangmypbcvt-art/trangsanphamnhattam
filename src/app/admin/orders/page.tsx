"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, type OrderStatus, type PaymentMethod } from "@/lib/orders";

type Order = {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  status: string;
  totalAmount: number;
  createdAt: string;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN");
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    const res = await fetch(`/api/orders?${params.toString()}`);
    setOrders(await res.json());
    setLoading(false);
  }, [status]);

  useEffect(() => {
    const timeout = setTimeout(load, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-neutral-900">Đơn hàng</h1>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-neutral-300 rounded-md px-3 py-2 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Mã đơn</th>
              <th className="text-left px-4 py-3 font-medium">Khách hàng</th>
              <th className="text-left px-4 py-3 font-medium">Thanh toán</th>
              <th className="text-left px-4 py-3 font-medium">Tổng tiền</th>
              <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                  Chưa có đơn hàng nào.
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="font-semibold text-neutral-900 hover:underline"
                  >
                    {o.code}
                  </Link>
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {o.customerName}
                  <br />
                  <span className="text-xs text-neutral-400">{o.customerPhone}</span>
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {PAYMENT_METHOD_LABELS[o.paymentMethod as PaymentMethod] ?? o.paymentMethod}
                </td>
                <td className="px-4 py-3 text-neutral-900 font-medium">
                  {formatPrice(o.totalAmount)}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block text-xs font-medium bg-neutral-100 rounded-full px-2.5 py-1">
                    {ORDER_STATUS_LABELS[o.status as OrderStatus] ?? o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-500 text-xs">{formatDate(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
