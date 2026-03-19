import { NextResponse } from "next/server";

export interface ApiErrorPayload {
  ok: false;
  error: string;
  code: string;
}

export interface ApiSuccessPayload<T = Record<string, unknown>> {
  ok: true;
  data?: T;
}

export function apiError(
  message: string,
  status: number,
  code = "UNKNOWN_ERROR"
) {
  return NextResponse.json<ApiErrorPayload>(
    { ok: false, error: message, code },
    { status }
  );
}

export function apiOk<T>(data?: T) {
  return NextResponse.json<ApiSuccessPayload<T>>(
    data === undefined ? { ok: true } : { ok: true, data }
  );
}
