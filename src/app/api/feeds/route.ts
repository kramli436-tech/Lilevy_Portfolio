import { NextResponse } from "next/server";
import { getPortfolioFeeds } from "@/lib/feeds";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const payload = await getPortfolioFeeds({ realtime: true });
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
      }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Feed sync failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
