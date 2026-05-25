import { NextResponse } from "next/server";
import { checkPaymentStatus } from "@/lib/gateway";

export async function GET(_request, { params }) {
  try {
    const { orderId } = await params;
    const result = await checkPaymentStatus(orderId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { status: "Error", message: error.message ?? "Status check failed" },
      { status: 422 },
    );
  }
}
