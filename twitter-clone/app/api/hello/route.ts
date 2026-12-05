import { NextResponse, type NextRequest } from "next/server";
import fs from "node:fs/promises";
type HelloBody = { text: string };

export async function GET(request: NextRequest) {
  console.log("Request to", request.url);
  try {
    const data: string = await fs.readFile("note.txt", { encoding: "utf8" });
    return NextResponse.json({ note: data });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ note: "No note yet" }, { status: 404 });
    }
    throw err;
  }
}

export async function POST(request: NextRequest) {
  const body: HelloBody = await request.json();
  console.log("Received:", body.text);
  try {
    await fs.writeFile("note.txt", body.text, "utf-8");
    return NextResponse.json({ ok: true });
  } catch {
    // Milestone 5: on Vercel the file system is read-only, so writing fails.
    // That's why real data lives in MongoDB (Milestone 3), not in files.
    return NextResponse.json(
      { error: "Could not save the note (read-only file system?)" },
      { status: 500 },
    );
  }
}
