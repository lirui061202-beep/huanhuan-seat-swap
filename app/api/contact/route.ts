import { getContact } from "../../../lib/records.mjs";

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id") ?? "";
    return Response.json(await getContact(process.env, id), {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "无法读取联系方式";
    const isValidation = /不能为空|不能超过/.test(message);
    return Response.json(
      { error: isValidation ? message : "暂时无法读取联系方式" },
      { status: isValidation ? 400 : 503 },
    );
  }
}
