export interface Cursor {
  created_at: string;
  id: number;
}

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify(c)).toString("base64url");
}

export class InvalidCursorError extends Error {
  constructor() { super("Invalid or malformed cursor token"); }
}

export function decodeCursor(token: string): Cursor {
  try {
    return JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
  } catch {
    throw new InvalidCursorError();
  }
}
