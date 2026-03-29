import Link from "next/link";
import Gallery from "@/components/Gallery";

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <img src="/logo.png" alt="TENPLE" className="h-14" />
          <nav className="flex items-center gap-6">
            <Link href="/winners" className="text-[11px] tracking-[0.15em] uppercase text-muted hover:text-text transition-colors">
              Winners
            </Link>
            <span className="text-[11px] text-muted">SoHo NYC</span>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6 pb-24">
        <Gallery />
      </main>
    </div>
  );
}
