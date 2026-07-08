import { NextRequest, NextResponse } from "next/server";
import { syncProducts } from "@/lib/syncProducts";
import { setLastSync } from "@/lib/syncState";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 401 });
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
