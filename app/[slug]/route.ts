import { redis } from "@/lib/redis";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    const url = await redis.get<string>(slug);

    if (!url) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.redirect(url, 307);
  } catch (error) {
    console.error("Redirect error:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}