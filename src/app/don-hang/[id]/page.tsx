import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { vietQrImageUrl } from "@/lib/bank";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, type OrderStatus, type PaymentMethod } from "@/lib/orders";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/contact";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

type Params = { params: Promise<{ id: string }> };

export default async function OrderConfirmationPage({ params }: Params) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) notFound();

  const paymentMethod = order.paymentMethod as PaymentMethod;
  const status = order.status as OrderStatus;

  return (
    <div className="min-h-screen bg-neutral-50">
      <SiteHeader />

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6 text-center space-y-2">
          <p className="text-emerald-600 text-2xl">✓</p>
          <h1 className="text-xl font-bold text-neutral-900">Đặt hàng thành công!</h1>
          <p className="text-sm text-neutral-500">
            Mã đơn hàng: <span className="font-semibold text-neutral-900">{order.code}</span>
          </p>
          <p className="text-xs text-neutral-400">
            Trạng thái hiện tại: {ORDER_STATUS_LABELS[status] ?? order.status}
          </p>
        </div>

        {paymentMethod === "BANK_TRANSFER" && (
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-3 text-center">
            <h2 className="text-sm font-semibold text-neutral-900">
              Quét mã QR để chuyển khoản
            </h2>
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={vietQrImageUrl(order.totalAmount, order.code)}
                alt="Mã QR chuyển khoản"
                width={280}
                height={280}
                className="rounded-lg border border-neutral-200"
              />
            </div>
            <p className="text-sm text-neutral-600">
              Số tiền: <span className="font-semibold text-neutral-900">{formatPrice(order.totalAmount)}</span>
            </p>
            <p className="text-xs text-neutral-400">
              Nội dung chuyển khoản sẽ tự động điền: Thanh toan don hang {order.code}
            </p>
          </div>
        )}

        {paymentMethod === "COD" && (
          <div className="bg-white rounded-xl shadow-sm p-6 text-center space-y-1">
            <p className="text-sm text-neutral-700">
              Bạn sẽ thanh toán <span className="font-semibold">{formatPrice(order.totalAmount)}</span> khi
              nhận hàng.
            </p>
            <p className="text-xs text-neutral-400">
              Nhân viên sẽ gọi điện xác nhận đơn hàng qua số {order.customerPhone}
            </p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-900">Thông tin giao hàng</h2>
          <div className="text-sm text-neutral-600 space-y-1">
            <p>Người nhận: {order.customerName}</p>
            <p>Điện thoại: {order.customerPhone}</p>
            <p>Địa chỉ: {order.customerAddress}</p>
            {order.note && <p>Ghi chú: {order.note}</p>}
            <p>Phương thức thanh toán: {PAYMENT_METHOD_LABELS[paymentMethod] ?? order.paymentMethod}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-900">Sản phẩm đã đặt</h2>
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

        <div className="text-center space-y-2">
          <p className="text-sm text-neutral-500">
            Có thắc mắc? Gọi cho chúng tôi:{" "}
            <a href={`tel:${PHONE_TEL}`} className="font-semibold text-neutral-900 hover:underline">
              {PHONE_DISPLAY}
            </a>
          </p>
          <Link href="/" className="text-sm font-semibold text-neutral-900 hover:underline">
            ← Tiếp tục mua sắm
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
