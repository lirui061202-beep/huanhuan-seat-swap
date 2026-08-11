import { createRecord, listRecords } from "../../../lib/records.mjs";

export async function GET() {
  try {
    return Response.json(await listRecords(), {
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return Response.json({ error: "暂时无法读取换座信息" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return Response.json(await createRecord(process.env, body), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "提交失败";
    const isValidation = /无效|不能为空|不能超过/.test(message);
    return Response.json(
      { error: isValidation ? message : "暂时无法提交，请稍后再试" },
      { status: isValidation ? 400 : 503 },
    );
  }
}
