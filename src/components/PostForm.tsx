"use client";

import { useState, useRef } from "react";

interface Item { category: string; brand: string; url: string; }

const CATEGORIES = [
  "Tops", "Bottoms", "Dress", "Outerwear", "Jacket",
  "Shoes", "Bag", "Headpiece", "Accessories", "Other",
];

export default function PostForm({ onPosted }: { onPosted: () => void }) {
  const [name, setName] = useState("");
  const [caption, setCaption] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addItem = () => setItems([...items, { category: "Tops", brand: "", url: "" }]);
  const updateItem = (i: number, f: keyof Item, v: string) =>
    setItems(items.map((item, idx) => (idx === i ? { ...item, [f]: v } : item)));
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { url } = await (await fetch("/api/upload", { method: "POST", body: fd })).json();
      await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, caption, imageUrl: url, items: items.filter((it) => it.brand.trim()) }),
      });
      setName(""); setCaption(""); setItems([]); setFile(null); setPreview(null); setOpen(false);
      onPosted();
    } catch { alert("Failed"); } finally { setSubmitting(false); }
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 w-10 h-10 bg-black text-white text-lg flex items-center justify-center hover:opacity-70 transition-opacity cursor-pointer">
        +
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30">
      <div className="bg-white w-full max-w-md max-h-[85vh] overflow-y-auto p-5 border-t sm:border border-border">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold tracking-[0.2em] uppercase">Post</span>
          <button onClick={() => setOpen(false)} className="text-muted hover:text-text text-sm cursor-pointer">Close</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div onClick={() => fileRef.current?.click()}
            className="border border-border h-44 flex items-center justify-center cursor-pointer hover:bg-card transition-colors overflow-hidden">
            {preview
              ? <img src={preview} alt="" className="h-full w-full object-cover" />
              : <span className="text-[11px] text-muted uppercase tracking-wider">Select Image</span>}
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </div>
          <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required
            className="w-full border-b border-border py-2 text-sm placeholder:text-muted/50 focus:outline-none focus:border-black bg-transparent" />
          <input type="text" placeholder="Caption" value={caption} onChange={(e) => setCaption(e.target.value)}
            className="w-full border-b border-border py-2 text-sm placeholder:text-muted/50 focus:outline-none focus:border-black bg-transparent" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] tracking-[0.15em] uppercase text-muted">Items</span>
              <button type="button" onClick={addItem} className="text-[10px] uppercase tracking-wider text-muted hover:text-text cursor-pointer">+ Add</button>
            </div>
            {items.map((item, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <select value={item.category} onChange={(e) => updateItem(i, "category", e.target.value)}
                  className="border-b border-border py-1.5 text-xs bg-transparent focus:outline-none w-20 shrink-0">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <div className="flex-1 space-y-1">
                  <input placeholder="Brand" value={item.brand} onChange={(e) => updateItem(i, "brand", e.target.value)}
                    className="w-full border-b border-border py-1.5 text-xs placeholder:text-muted/50 focus:outline-none bg-transparent" />
                  <input placeholder="URL" value={item.url} onChange={(e) => updateItem(i, "url", e.target.value)}
                    className="w-full border-b border-border py-1.5 text-xs placeholder:text-muted/50 focus:outline-none bg-transparent" />
                </div>
                <button type="button" onClick={() => removeItem(i)} className="text-muted hover:text-text text-xs cursor-pointer">×</button>
              </div>
            ))}
          </div>

          <button type="submit" disabled={submitting || !file || !name}
            className="w-full py-2.5 bg-black text-white text-[11px] tracking-[0.15em] uppercase disabled:opacity-20 hover:opacity-70 transition-opacity cursor-pointer">
            {submitting ? "..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
