import { NextResponse } from "next/server";
import { getCurrentUser } from "@/shared/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}
