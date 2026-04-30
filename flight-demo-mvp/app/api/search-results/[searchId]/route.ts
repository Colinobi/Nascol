import { NextRequest, NextResponse } from "next/server";

const searchCache: Record<string, any> = {};

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ searchId: string }> }
) {
  const { searchId } = await params;
  const body = await request.json();

  searchCache[searchId] = body;
  return NextResponse.json({ success: true });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ searchId: string }> }
) {
  const { searchId } = await params;
  const search = searchCache[searchId];

  if (!search) {
    return NextResponse.json({ error: "Search not found" }, { status: 404 });
  }

  return NextResponse.json(search);
}
