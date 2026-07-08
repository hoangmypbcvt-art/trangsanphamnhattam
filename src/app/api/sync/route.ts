import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { syncProducts } from "@/lib/syncProducts";
import { getLastSync, setLastSync } from "@/lib/syncState";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const result = await syncProducts();
    setLastSync(result);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Đồng bộ thất bại";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  return NextResponse.json(getLastSync());
}
