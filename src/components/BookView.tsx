"use client";

import { useState } from "react";

interface Item { category: string; brand: string; url: string; }
interface Post {
  id: number; name: string; caption: string; image_url: string;
  created_at: string; vote_count: number; voted: boolean; items: Item[];
}

export default function BookView({
  posts, onClose, startIndex = 0, onVote,
}: {
  posts: Post[]; onClose: () => void; startIndex?: number; onVote: (id: number) => void;
}) {
  const [current, setCurrent] = useState(startIndex);
  const [fading, setFading] = useState(false);

  const post = posts[current];
  if (!post) return null;

  const goTo = (next: number) => {
    if (next < 0 || next >= posts.length) return;
    setFading(true);
    setTimeout(() => { setCurrent(next); setFading(false); }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <div className="h-12 px-4 flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="TENPLE" className="h-8" />
          <span className="text-[10px] tracking-[0.3em] uppercase text-muted">
            {String(current + 1).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}
          </span>
        </div>
        <button onClick={onClose} className="text-[11px] text-muted hover:text-text cursor-pointer uppercase tracking-wider">
          Close
        </button>
      </div>

      <div className={`flex-1 flex flex-col sm:flex-row overflow-hidden transition-opacity duration-200 ${fading ? "opacity-0" : "opacity-100"}`}>
        {/* Image */}
        <div className="sm:w-1/2 bg-card flex items-center justify-center border-b sm:border-b-0 sm:border-r border-border">
          <img src={post.image_url} alt={post.name} className="w-full h-full object-contain max-h-[45vh] sm:max-h-full p-4" />
        </div>

        {/* Info */}
        <div className="sm:w-1/2 p-6 sm:p-10 overflow-y-auto flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-wide mb-1">{post.name}</h2>
            {post.caption && <p className="text-xs text-muted mt-2 mb-6">{post.caption}</p>}

            {post.items.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-4">Details</p>
                {post.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border text-xs">
                    <div className="flex gap-4">
                      <span className="text-muted w-16 shrink-0">{item.category}</span>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          className="underline underline-offset-2 hover:text-muted transition-colors">{item.brand}</a>
                      ) : (
                        <span>{item.brand}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button onClick={() => onVote(post.id)}
              className={`text-sm cursor-pointer ${post.voted ? "text-text" : "text-muted hover:text-text"}`}>
              {post.voted ? "♥" : "♡"} {post.vote_count}
            </button>
            <span className="text-[10px] text-muted">
              {new Date(post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="h-12 px-4 flex items-center justify-between border-t border-border shrink-0">
        <button onClick={() => goTo(current - 1)} disabled={current === 0}
          className="text-[11px] uppercase tracking-wider text-muted hover:text-text disabled:opacity-20 cursor-pointer">
          Prev
        </button>
        <div className="flex gap-1.5">
          {posts.map((_, i) => (
            <button key={i} onClick={() => goTo(i)}
              className={`h-0.5 rounded-full transition-all cursor-pointer ${i === current ? "w-5 bg-black" : "w-2 bg-border hover:bg-muted"}`} />
          ))}
        </div>
        <button onClick={() => goTo(current + 1)} disabled={current === posts.length - 1}
          className="text-[11px] uppercase tracking-wider text-muted hover:text-text disabled:opacity-20 cursor-pointer">
          Next
        </button>
      </div>
    </div>
  );
}
