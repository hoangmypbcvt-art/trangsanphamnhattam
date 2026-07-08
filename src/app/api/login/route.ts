import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    await createSession(username);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json(
    { ok: false, error: "Sai tài khoản hoặc mật khẩu" },
    { status: 401 }
  );
}
