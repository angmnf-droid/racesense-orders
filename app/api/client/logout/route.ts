import { NextResponse } from "next/server";
import { clearClientSession } from "@/lib/session";

export async function POST() {
  clearClientSession();
  return NextResponse.json({ ok: true });
}
