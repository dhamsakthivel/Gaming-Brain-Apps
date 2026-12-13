import { NextResponse } from "next/server";
import { allowsBrowserWrite, browserOrigin } from "@/lib/same-origin";
import { supabaseBrowser } from "@/lib/supabase";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const supabase = supabaseBrowser();
  if (!supabase) return NextResponse.json({ error: "unconfigured" }, { status: 503 });
  const body = (await request.json()) as { email?: string };
  if (!body.email || !body.email.includes("@")) return NextResponse.json({ error: "missing" }, { status: 400 });
  const origin = browserOrigin(request);
  const { error } = await supabase.auth.signInWithOtp({
    email: body.email,
    options: { emailRedirectTo: origin },
  });
  if (error) return NextResponse.json({ error: "unavailable" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
