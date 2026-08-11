import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { seatRecords } from "../../../db/schema";

export async function GET(request: Request) {
  const rawId = new URL(request.url).searchParams.get("id") ?? "";
  if (rawId.startsWith("demo-")) {
    return Response.json({ contact: "演示模式暂不提供联系方式", demo: true });
  }
  const id = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(id) || id < 1) {
    return Response.json({ error: "记录无效" }, { status: 400 });
  }

  try {
    const [record] = await getDb()
      .select({ contact: seatRecords.contact })
      .from(seatRecords)
      .where(and(eq(seatRecords.id, id), eq(seatRecords.status, "active")))
      .limit(1);
    if (!record) return Response.json({ error: "记录不存在" }, { status: 404 });
    return Response.json({ contact: record.contact, demo: false }, {
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return Response.json({ error: "暂时无法读取联系方式" }, { status: 503 });
  }
}
