"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Item { category: string; brand: string; url: string; }
interface Winner {
  id: number; week: string; theme: string; name: string; caption: string;
  image_url: string; vote_count: number; items: Item[];
}

function fmtDate(s: string) {
  return new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function WinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Winner | null>(null);

  useEffect(() => {
    fetch("/api/winners").then((r) => r.json()).then((d) => { setWinners(d); setLoading(false); });
  }, []);

  const latest = winners[0];
  const past = winners.slice(1);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted text-xs">Loading</div>;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/"><img src="/logo.png" alt="TENPLE" className="h-14 hover:opacity-60 transition-opacity" /></Link>
          <Link href="/" className="text-[11px] tracking-[0.15em] uppercase text-muted hover:text-text transition-colors">Gallery</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 pb-24">
        <h2 className="text-[10px] tracking-[0.3em] uppercase text-muted mb-8">Winners</h2>

        {/* Latest */}
        {latest && (
          <div className="mb-12 cursor-pointer group" onClick={() => setSelected(latest)}>
            <div className="border border-border">
              <div className="flex flex-col sm:flex-row">
                <div className="sm:w-1/2 overflow-hidden">
                  <img src={latest.image_url} alt={latest.name}
                    className="w-full h-[50vh] sm:h-[60vh] object-cover group-hover:opacity-90 transition-opacity" />
                </div>
                <div className="sm:w-1/2 p-6 sm:p-10 flex flex-col justify-center">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-muted">{fmtDate(latest.week)}</span>
                  <span className="text-[11px] tracking-wider text-muted mt-1 mb-4">{latest.theme}</span>
                  <h3 className="text-3xl font-bold tracking-wide mb-2">{latest.name}</h3>
                  {latest.caption && <p className="text-xs text-muted mb-4">{latest.caption}</p>}
                  <span className="text-xs">♥ {latest.vote_count}</span>

                  {latest.items.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-border">
                      <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">Details</p>
                      {latest.items.map((item, i) => (
                        <div key={i} className="flex gap-4 py-1 text-xs">
                          <span className="text-muted w-16 shrink-0">{item.category}</span>
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="underline underline-offset-2 hover:text-muted">{item.brand}</a>
                          ) : <span>{item.brand}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Archive */}
        {past.length > 0 && (
          <>
            <h3 className="text-[10px] tracking-[0.3em] uppercase text-muted mb-4">Archive</h3>
            <div className="divide-y divide-border border-y border-border">
              {past.map((w) => (
                <div key={w.id} className="flex cursor-pointer hover:bg-card transition-colors" onClick={() => setSelected(w)}>
                  <img src={w.image_url} alt={w.name} className="w-20 sm:w-32 object-cover shrink-0" />
                  <div className="p-4 sm:px-6 flex flex-col justify-center min-w-0 flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-muted">{fmtDate(w.week)}</span>
                      <span className="text-[10px]">♥ {w.vote_count}</span>
                    </div>
                    <span className="text-[10px] text-muted mb-1">{w.theme}</span>
                    <span className="text-sm font-medium truncate">{w.name}</span>
                    {w.items.length > 0 && (
                      <span className="text-[10px] text-muted mt-1 truncate">{w.items.map((it) => it.brand).join(" / ")}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col" onClick={() => setSelected(null)}>
          <div className="h-12 px-4 flex items-center justify-between border-b border-border shrink-0">
            <span className="text-[11px] font-medium">{selected.name}</span>
            <button className="text-[11px] text-muted hover:text-text cursor-pointer uppercase tracking-wider">Close</button>
          </div>
          <div className="flex-1 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="max-w-lg mx-auto">
              <img src={selected.image_url} alt={selected.name} className="w-full" />
              <div className="px-4 py-5">
                <span className="text-[10px] text-muted">{fmtDate(selected.week)}</span>
                <div className="flex items-center justify-between mt-1 mb-1">
                  <span className="text-sm font-medium">{selected.name}</span>
                  <span className="text-xs">♥ {selected.vote_count}</span>
                </div>
                <span className="text-[10px] text-muted">{selected.theme}</span>
                {selected.caption && <p className="text-xs text-muted mt-3">{selected.caption}</p>}
                {selected.items.length > 0 && (
                  <div className="border-t border-border mt-4 pt-4">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">Details</p>
                    {selected.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 text-xs">
                        <div className="flex gap-4">
                          <span className="text-muted w-16 shrink-0">{item.category}</span>
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer"
                              className="underline underline-offset-2 hover:text-muted">{item.brand}</a>
                          ) : <span>{item.brand}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
