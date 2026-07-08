import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { COMPANY_NAME } from "@/lib/contact";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-neutral-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/admin" className="font-bold text-lg">
            {COMPANY_NAME} · Quản trị
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/admin" className="hover:underline">
              Sản phẩm
            </Link>
            <Link href="/admin/orders" className="hover:underline">
              Đơn hàng
            </Link>
            <Link href="/" className="hover:underline" target="_blank">
              Xem trang khách hàng
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
