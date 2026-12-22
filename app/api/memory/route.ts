import { NextRequest, NextResponse } from "next/server";
import { accountsOn, getMemory, remember, userFrom } from "@/lib/sb";

export const runtime = "nodejs";

const ID = /^[fm]\d{2}$/;

/** GET ?ids=f01,m03 -> what those characters remember about this player. */
export async function GET(req: NextRequest) {
  if (!accountsOn()) return NextResponse.json({ notes: {} });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ notes: {} });
  const ids = (req.nextUrl.searchParams.get("ids") || "").split(",").filter((i) => ID.test(i)).slice(0, 12);
  if (!ids.length) return NextResponse.json({ notes: {} });
  return NextResponse.json({ notes: await getMemory(u.id, ids) });
}

/** POST {castId, note} -> store the short note a character keeps after a play. */
export async function POST(req: NextRequest) {
  if (!accountsOn()) return NextResponse.json({ ok: true });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });
  let b: { castId?: unknown; note?: unknown };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (typeof b.castId !== "string" || !ID.test(b.castId) || typeof b.note !== "string") return NextResponse.json({ ok: false }, { status: 400 });
  await remember(u.id, b.castId, b.note.replace(/\s+/g, " ").trim().slice(0, 400));
  return NextResponse.json({ ok: true });
}
