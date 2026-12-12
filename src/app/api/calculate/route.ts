import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body harus berupa JSON yang valid." }, { status: 400 });
  }

  const pythonUrl = process.env.PYTHON_API_URL || "http://127.0.0.1:8001";
  try {
    const response = await fetch(`${pythonUrl.replace(/\/$/, "")}/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });
    const body = await response.json().catch(() => ({ error: "Python calculation service returned an invalid response." }));
    if (!response.ok && body.detail && !body.error) {
      body.error = Array.isArray(body.detail)
        ? body.detail.map((item: { msg?: string }) => item.msg || "Invalid request").join("; ")
        : body.detail;
    }
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Python calculation service is unavailable.";
    return NextResponse.json({ error: `Tidak dapat menghubungi mesin perhitungan Python: ${message}` }, { status: 502 });
  }
}
