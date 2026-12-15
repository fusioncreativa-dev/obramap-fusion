import { NextResponse } from "next/server";
import { TWO_FA_CHALLENGE_COOKIE, TWO_FA_VERIFIED_COOKIE } from "@/lib/two-factor";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(TWO_FA_CHALLENGE_COOKIE);
  res.cookies.delete(TWO_FA_VERIFIED_COOKIE);
  return res;
}
