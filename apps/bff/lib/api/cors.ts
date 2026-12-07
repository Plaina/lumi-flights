import { NextResponse } from "next/server";

export function withCors(response: NextResponse): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,DELETE,OPTIONS",
  );
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );
  return response;
}

export function jsonOk<T>(data: T, init?: ResponseInit): NextResponse {
  return withCors(NextResponse.json(data, init));
}

export function jsonError(
  message: string,
  status = 400,
): NextResponse {
  return withCors(NextResponse.json({ erro: message }, { status }));
}

export function optionsOk(): NextResponse {
  return withCors(new NextResponse(null, { status: 204 }));
}
