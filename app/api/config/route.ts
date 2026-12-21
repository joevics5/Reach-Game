import { NextResponse } from "next/server";
import { publicConfig } from "@/lib/sb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(publicConfig(), { headers: { "cache-control": "no-store" } });
}
