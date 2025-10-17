import { NextResponse } from "next/server";

export async function POST(req) {
  return NextResponse.json({ error: "No implementado. Usar /auth/register en el backend." }, { status: 501 });
}