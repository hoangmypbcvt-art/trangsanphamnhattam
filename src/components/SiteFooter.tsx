import { ADDRESS, COMPANY_NAME, COPYRIGHT, PHONE_DISPLAY, PHONE_TEL } from "@/lib/contact";

export default function SiteFooter() {
  return (
    <footer className="bg-purple-950 text-purple-200 text-sm mt-12">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="font-semibold text-white">{COMPANY_NAME}</p>
          <p>
            Liên hệ:{" "}
            <a href={`tel:${PHONE_TEL}`} className="font-semibold text-white hover:underline">
              {PHONE_DISPLAY}
            </a>
          </p>
        </div>
        <p className="text-purple-300">Địa chỉ: {ADDRESS}</p>
        <p className="text-purple-400 text-xs pt-2 border-t border-purple-800">
          © {new Date().getFullYear()} {COPYRIGHT}
        </p>
      </div>
    </footer>
  );
}
