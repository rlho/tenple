import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  void request;
  const sql = getDb();

  const winners = await sql`
    SELECT
      w.week, w.theme,
      p.id, p.name, p.caption, p.image_url, p.created_at,
      COALESCE(v.cnt, 0)::int AS vote_count,
      COALESCE(
        (SELECT json_agg(json_build_object('category', i.category, 'brand', i.brand, 'url', i.url))
         FROM items i WHERE i.post_id = p.id), '[]'
      ) AS items
    FROM winners w
    JOIN posts p ON p.id = w.post_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) AS cnt FROM votes GROUP BY post_id
    ) v ON v.post_id = p.id
    ORDER BY w.week DESC
  `;

  return NextResponse.json(winners);
}
