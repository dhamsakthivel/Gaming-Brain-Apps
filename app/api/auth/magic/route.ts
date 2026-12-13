import { NextResponse } from "next/server";
import { clientKey, tooMany } from "@/lib/rate-limit";
import { allowsBrowserWrite, siteOrigin } from "@/lib/same-origin";
import { supabaseBrowser } from "@/lib/supabase";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (tooMany(`magic:${clientKey(request)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "slow" }, { status: 429 });
  }
  const supabase = supabaseBrowser();
  if (!supabase) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const body = (await request.json()) as { email?: string };
  if (!body.email || !body.email.includes("@")) return NextResponse.json({ error: "missing" }, { status: 400 });
  const { error } = await supabase.auth.signInWithOtp({
    email: body.email,
    options: { emailRedirectTo: siteOrigin(request) },
  });
  if (error) return NextResponse.json({ error: "unavailable" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
