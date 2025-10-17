import { NextResponse } from "next/server";

export async function POST(req) {
  return NextResponse.json({ error: "No implementado. Usar /auth/login en el backend." }, { status: 501 });
}