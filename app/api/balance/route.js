import { NextResponse } from "next/server";
import { checkBalance } from "@/lib/gateway";

export async function GET() {
  try {
    const result = await checkBalance();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { status: "Error", message: error.message ?? "Balance check failed" },
      { status: 422 },
    );
  }
}
