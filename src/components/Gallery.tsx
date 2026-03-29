"use client";

import { useState, useEffect, useCallback } from "react";
import { getVoterId } from "@/lib/voterId";
import PostForm from "./PostForm";
import BookView from "./BookView";

interface Item {
  category: string;
  brand: string;
  url: string;
}

interface Post {
  id: number;
  name: string;
  caption: string;
  image_url: string;
  created_at: string;
  vote_count: number;
  voted: boolean;
  items: Item[];
}

type SortMode = "new" | "top";
type ViewMode = "grid" | "book";

export default function Gallery() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortMode>("new");
  const [view, setView] = useState<ViewMode>("grid");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [bookStartIndex, setBookStartIndex] = useState(0);

  const fetchPosts = useCallback(async () => {
    const voterId = getVoterId();
    const res = await fetch(`/api/posts?voterId=${voterId}`);
    const data = await res.json();
    setPosts(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleVote = async (postId: number) => {
    const voterId = getVoterId();
    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, voterId }),
    });
    const { voted } = await res.json();
    const update = (p: Post) =>
      p.id === postId
        ? { ...p, voted, vote_count: voted ? p.vote_count + 1 : p.vote_count - 1 }
        : p;
    setPosts((prev) => prev.map(update));
    if (selectedPost?.id === postId) {
      setSelectedPost((prev) => (prev ? update(prev) : prev));
    }
  };

  const sorted = [...posts].sort((a, b) =>
    sort === "top" ? b.vote_count - a.vote_count : 0
  );

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted text-xs">Loading</div>;
  }

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div className="flex">
          {(["new", "top"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setSort(m)}
              className={`px-3 py-1 text-[11px] tracking-[0.1em] uppercase cursor-pointer transition-colors ${
                sort === m ? "text-text" : "text-muted hover:text-text"
              }`}
            >
              {m === "new" ? "New" : "Top"}
            </button>
          ))}
        </div>
        <div className="flex">
          {(["grid", "book"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setView(m); if (m === "book") setBookStartIndex(0); }}
              className={`px-3 py-1 text-[11px] tracking-[0.1em] uppercase cursor-pointer transition-colors ${
                view === m ? "text-text" : "text-muted hover:text-text"
              }`}
            >
              {m === "grid" ? "Grid" : "Book"}
            </button>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 text-muted text-xs">No posts yet</div>
      ) : view === "book" ? (
        <BookView posts={sorted} startIndex={bookStartIndex} onClose={() => setView("grid")} onVote={handleVote} />
      ) : (
        <div className="columns-2 gap-2 sm:columns-3 lg:columns-4">
          {sorted.map((post, i) => (
            <div key={post.id} className="break-inside-avoid mb-2 cursor-pointer group" onClick={() => setSelectedPost(post)}>
              <div className="overflow-hidden">
                <img
                  src={post.image_url}
                  alt={post.name}
                  className="w-full object-cover group-hover:opacity-90 transition-opacity"
                  loading="lazy"
                />
                <div className="flex items-center justify-between py-2">
                  <span className="text-[11px] font-medium truncate">{post.name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleVote(post.id); }}
                    className={`text-[11px] cursor-pointer transition-colors ${post.voted ? "text-text" : "text-muted hover:text-text"}`}
                  >
                    {post.voted ? "♥" : "♡"} {post.vote_count}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail */}
      {selectedPost && view === "grid" && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col" onClick={() => setSelectedPost(null)}>
          <div className="h-12 px-4 flex items-center justify-between border-b border-border shrink-0">
            <span className="text-[11px] font-medium">{selectedPost.name}</span>
            <button className="text-muted hover:text-text text-sm cursor-pointer" onClick={() => setSelectedPost(null)}>Close</button>
          </div>
          <div className="flex-1 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="max-w-lg mx-auto">
              <img src={selectedPost.image_url} alt={selectedPost.name} className="w-full" />
              <div className="px-4 py-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">{selectedPost.name}</span>
                  <button
                    onClick={() => handleVote(selectedPost.id)}
                    className={`text-sm cursor-pointer ${selectedPost.voted ? "text-text" : "text-muted hover:text-text"}`}
                  >
                    {selectedPost.voted ? "♥" : "♡"} {selectedPost.vote_count}
                  </button>
                </div>
                {selectedPost.caption && (
                  <p className="text-xs text-muted mb-4">{selectedPost.caption}</p>
                )}
                {selectedPost.items.length > 0 && (
                  <div className="border-t border-border pt-4">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">Details</p>
                    {selectedPost.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 text-xs">
                        <div className="flex gap-3">
                          <span className="text-muted w-16 shrink-0">{item.category}</span>
                          <span>{item.brand}</span>
                        </div>
                        {item.url && (
                          <a href={item.url} target="_blank" rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-muted hover:text-text underline underline-offset-2">
                            Link
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <PostForm onPosted={fetchPosts} />
    </>
  );
}
