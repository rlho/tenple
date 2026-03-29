import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  const sql = getDb();
  const voterId = request.nextUrl.searchParams.get("voterId") || "anonymous";

  const posts = await sql`
    SELECT
      p.*,
      COALESCE(v.cnt, 0)::int AS vote_count,
      EXISTS(
        SELECT 1 FROM votes WHERE post_id = p.id AND voter_id = ${voterId}
      ) AS voted,
      COALESCE(
        (SELECT json_agg(json_build_object('category', i.category, 'brand', i.brand, 'url', i.url))
         FROM items i WHERE i.post_id = p.id), '[]'
      ) AS items
    FROM posts p
    LEFT JOIN (
      SELECT post_id, COUNT(*) AS cnt FROM votes GROUP BY post_id
    ) v ON v.post_id = p.id
    ORDER BY p.created_at DESC
  `;

  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const sql = getDb();
  const { name, caption, imageUrl, items } = await request.json();

  if (!name || !imageUrl) {
    return NextResponse.json({ error: "name and imageUrl required" }, { status: 400 });
  }

  const [post] = await sql`
    INSERT INTO posts (name, caption, image_url)
    VALUES (${name}, ${caption || ""}, ${imageUrl})
    RETURNING *
  `;

  if (items?.length) {
    for (const item of items) {
      if (item.brand?.trim()) {
        await sql`
          INSERT INTO items (post_id, category, brand, url)
          VALUES (${post.id}, ${item.category}, ${item.brand}, ${item.url || ""})
        `;
      }
    }
  }

  return NextResponse.json(post, { status: 201 });
}
