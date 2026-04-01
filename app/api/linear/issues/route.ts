import { NextResponse } from "next/server";
import { fetchAllIssues } from "@/lib/linear";

export async function GET() {
  try {
    const issues = await fetchAllIssues();
    return NextResponse.json(issues);
  } catch (error) {
    console.error("Failed to fetch Linear issues:", error);
    return NextResponse.json(
      { error: "Failed to fetch issues" },
      { status: 500 }
    );
  }
}
