import type { IncomingMessage, ServerResponse } from "node:http";

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
};

function sendJson(res: VercelResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  sendJson(res, 200, {
    ok: true,
    runtime: "vercel-node",
    model: "gemini-helium",
    configured: Boolean(process.env.GEMINI_API_KEY),
  });
}
