import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  const sql = getDb();
  const { postId, voterId } = await request.json();

  if (!postId || !voterId) {
    return NextResponse.json({ error: "postId and voterId required" }, { status: 400 });
  }

  const existing = await sql`
    SELECT id FROM votes WHERE post_id = ${postId} AND voter_id = ${voterId}
  `;

  if (existing.length > 0) {
    await sql`DELETE FROM votes WHERE post_id = ${postId} AND voter_id = ${voterId}`;
    return NextResponse.json({ voted: false });
  } else {
    await sql`INSERT INTO votes (post_id, voter_id) VALUES (${postId}, ${voterId})`;
    return NextResponse.json({ voted: true });
  }
}
