import { NextRequest, NextResponse } from "next/server";
import { checkAdminCredentials } from "@/lib/auth/credentials";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  let valid: boolean;
  try {
    valid = await checkAdminCredentials(body.email, body.password);
  } catch (e) {
    // Missing env config — a 500 here means the deployment isn't configured yet,
    // not that the person's password is wrong.
    return NextResponse.json({ error: e instanceof Error ? e.message : "Auth not configured" }, { status: 500 });
  }

  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = await createSessionToken(body.email);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE.name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE.maxAge,
  });
  return res;
}
