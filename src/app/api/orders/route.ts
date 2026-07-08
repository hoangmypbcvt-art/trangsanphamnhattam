import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PAYMENT_METHODS, generateOrderCode } from "@/lib/orders";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { customerName, customerPhone, customerAddress, note, paymentMethod, items } = body;

  if (!customerName || typeof customerName !== "string") {
    return NextResponse.json({ error: "Vui lòng nhập họ tên" }, { status: 400 });
  }
  if (!customerPhone || typeof customerPhone !== "string") {
    return NextResponse.json({ error: "Vui lòng nhập số điện thoại" }, { status: 400 });
  }
  if (!customerAddress || typeof customerAddress !== "string") {
    return NextResponse.json({ error: "Vui lòng nhập địa chỉ giao hàng" }, { status: 400 });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return NextResponse.json({ error: "Phương thức thanh toán không hợp lệ" }, { status: 400 });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Giỏ hàng đang trống" }, { status: 400 });
  }

  const productIds = items.map((i: { productId: string }) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const productById = new Map(products.map((p) => [p.id, p]));

  const orderItems: { productId: string; productName: string; price: number; quantity: number }[] = [];
  let totalAmount = 0;

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product) continue;
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    orderItems.push({
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity,
    });
    totalAmount += product.price * quantity;
  }

  if (orderItems.length === 0) {
    return NextResponse.json({ error: "Sản phẩm trong giỏ không còn tồn tại" }, { status: 400 });
  }

  const order = await prisma.order.create({
    data: {
      code: generateOrderCode(),
      customerName,
      customerPhone,
      customerAddress,
      note: note || null,
      paymentMethod,
      totalAmount,
      items: { create: orderItems },
    },
    include: { items: true },
  });

  return NextResponse.json(order, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim();

  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}
