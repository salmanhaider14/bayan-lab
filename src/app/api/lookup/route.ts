import { NextRequest, NextResponse } from "next/server";
import { lookupLiveWord } from "@/lib/arabic/live-lookup";

export async function GET(req: NextRequest) {
  const rawWord = req.nextUrl.searchParams.get("word")?.trim() || "";
  const rawFallback = req.nextUrl.searchParams.get("fallback")?.trim() || "";
  const rawRoot = req.nextUrl.searchParams.get("root")?.trim() || "";
  const skipWiktionary = req.nextUrl.searchParams.get("skipWikt") === "1";

  if (!rawWord && !rawRoot) {
    return NextResponse.json({ error: "Provide a word or root query." }, { status: 400 });
  }

  const payload = await lookupLiveWord({
    word: rawWord,
    fallbackWord: rawFallback || null,
    root: rawRoot || null,
    skipWiktionary,
  });

  return NextResponse.json(payload);
}
