export interface CursorPaginationParams {
  limit?: number;
  cursor?: string;
}

export interface CursorPayload {
  id: string;
  createdAt: string;
}

export function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

const SAFE_CURSOR_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function decodeCursor(cursor: string): CursorPayload | null {
  try {
    const raw = Buffer.from(cursor, 'base64').toString('utf8');
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      SAFE_CURSOR_ID_REGEX.test(parsed.id) &&
      typeof parsed.createdAt === 'string' &&
      !Number.isNaN(Date.parse(parsed.createdAt))
    ) {
      return { id: parsed.id, createdAt: new Date(parsed.createdAt).toISOString() };
    }
    return null;
  } catch {
    return null;
  }
}
