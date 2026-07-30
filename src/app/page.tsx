import Catalog from "@/components/Catalog";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function Home() {
  return (
    <div className="min-h-screen bg-purple-50">
      <SiteHeader />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Catalog />
      </main>

      <SiteFooter />
    </div>
  );
}
