import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';
import type { ApiResponse } from '@/types/domain';

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>({ success: true, data }, { status });
}

export function fail(
  code: string,
  message: string,
  status = 400,
  details?: readonly { field: string; message: string }[]
) {
  return NextResponse.json<ApiResponse<never>>(
    {
      success: false,
      error: { code, message, details },
    },
    { status }
  );
}

export function fromZodError(err: ZodError) {
  return fail(
    'VALIDATION_ERROR',
    err.issues[0]?.message ?? 'Invalid request input',
    400,
    err.issues.map((issue) => ({
      field: issue.path.join('.') || 'root',
      message: issue.message,
    }))
  );
}

export function badRequest(message: string) {
  return fail('BAD_REQUEST', message, 400);
}

