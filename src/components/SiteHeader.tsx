import Link from "next/link";
import CartLink from "@/components/CartLink";
import { COMPANY_NAME, PHONE_DISPLAY, PHONE_TEL } from "@/lib/contact";

export default function SiteHeader() {
  return (
    <header className="bg-neutral-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-3">
        <Link href="/">
          <h1 className="text-lg font-bold text-emerald-400">{COMPANY_NAME}</h1>
          <p className="text-xs text-neutral-400">Sản phẩm chăm sóc sức khỏe chính hãng</p>
        </Link>
        <p className="text-xl sm:text-2xl font-extrabold tracking-wide text-amber-400">
          TRANG QUẢN LÝ SẢN PHẨM
        </p>
        <div className="flex items-center gap-3">
          <a
            href={`tel:${PHONE_TEL}`}
            className="bg-white text-neutral-900 text-sm font-semibold px-4 py-2 rounded-full hover:bg-neutral-200"
          >
            📞 {PHONE_DISPLAY}
          </a>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
