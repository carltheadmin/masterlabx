import { NextResponse } from "next/server";
import { processProductNotificationQueue } from "@/lib/product-notifications";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await processProductNotificationQueue(25);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[product-updates] Scheduled queue processing failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Queue processing failed" }, { status: 500 });
  }
}
