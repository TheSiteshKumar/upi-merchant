import { listCallbacks } from "@/lib/callback-store";

export async function GET() {
  const callbacks = await listCallbacks();
  return Response.json({ callbacks });
}
