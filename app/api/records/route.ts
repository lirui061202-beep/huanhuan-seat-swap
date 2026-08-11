import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { seatRecords } from "../../../db/schema";
import {
  demoRecords,
  publicCreatedRecord,
  toDatabaseRecord,
  toPublicRecord,
} from "../../../lib/records.mjs";

function isMissingLocalTable(error: unknown) {
  return error instanceof Error && /no such table|Database unavailable/i.test(error.message);
}

export async function GET() {
  try {
    const rows = await getDb()
      .select()
      .from(seatRecords)
      .where(eq(seatRecords.status, "active"))
      .orderBy(desc(seatRecords.createdAt), desc(seatRecords.id))
      .limit(100);
    return Response.json({ records: rows.map(toPublicRecord), demo: false }, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    if (isMissingLocalTable(error)) {
      return Response.json({ records: demoRecords, demo: true }, {
        headers: { "cache-control": "no-store" },
      });
    }
    return Response.json({ error: "暂时无法读取换座信息" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const values = toDatabaseRecord(await request.json());
    try {
      const [record] = await getDb().insert(seatRecords).values(values).returning();
      return Response.json({ record: publicCreatedRecord(record), demo: false }, { status: 201 });
    } catch (error) {
      if (isMissingLocalTable(error)) {
        return Response.json({
          record: publicCreatedRecord({ id: `demo-${Date.now()}`, ...values }),
          demo: true,
        }, { status: 201 });
      }
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "提交失败";
    const isValidation = /无效|不能为空|不能超过/.test(message);
    return Response.json(
      { error: isValidation ? message : "暂时无法提交，请稍后再试" },
      { status: isValidation ? 400 : 503 },
    );
  }
}
