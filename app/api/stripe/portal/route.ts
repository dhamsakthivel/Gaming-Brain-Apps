import { NextResponse } from "next/server";
import { allowsBrowserWrite } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!allowsBrowserWrite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await request.json().catch(() => ({}));
  return NextResponse.json({ error: "account" }, { status: 403 });
}
