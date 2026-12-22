import type { D1DatabaseBinding } from "@backend/cloudflare/cf-env";

const CHUNK_RAW_BYTES = 512 * 1024; // 512 KB raw (~683 KB base64), safely under D1's 1 MB row limit

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const sliceSize = 0x8000;
  for (let i = 0; i < bytes.length; i += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + sliceSize));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function ensureMediaChunksTable(db: D1DatabaseBinding): Promise<void> {
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS media_chunks (media_key TEXT NOT NULL, chunk_index INTEGER NOT NULL, data_b64 TEXT NOT NULL, PRIMARY KEY (media_key, chunk_index))",
    )
    .run();
}

export async function putMediaInD1(
  db: D1DatabaseBinding,
  key: string,
  buffer: ArrayBuffer,
): Promise<void> {
  await ensureMediaChunksTable(db);
  const bytes = new Uint8Array(buffer);
  const statements = [];
  let chunkIndex = 0;
  for (let offset = 0; offset < bytes.length; offset += CHUNK_RAW_BYTES) {
    const chunk = bytes.subarray(offset, offset + CHUNK_RAW_BYTES);
    statements.push(
      db
        .prepare("INSERT INTO media_chunks (media_key, chunk_index, data_b64) VALUES (?, ?, ?)")
        .bind(key, chunkIndex, bytesToBase64(chunk)),
    );
    chunkIndex += 1;
  }
  if (statements.length === 0) {
    statements.push(
      db
        .prepare("INSERT INTO media_chunks (media_key, chunk_index, data_b64) VALUES (?, 0, '')")
        .bind(key),
    );
  }
  for (let i = 0; i < statements.length; i += 25) {
    await db.batch(statements.slice(i, i + 25));
  }
}

export async function getMediaFromD1(
  db: D1DatabaseBinding,
  key: string,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const meta = await db
    .prepare("SELECT content_type FROM media_assets WHERE key = ? LIMIT 1")
    .bind(key)
    .first<{ content_type: string }>();
  if (!meta) return null;

  await ensureMediaChunksTable(db);
  const rows = await db
    .prepare("SELECT data_b64 FROM media_chunks WHERE media_key = ? ORDER BY chunk_index ASC")
    .bind(key)
    .all<{ data_b64: string }>();

  const chunks = rows.results ?? [];
  if (chunks.length === 0) return null;

  const decoded = chunks.map((c) => base64ToBytes(c.data_b64));
  const totalLen = decoded.reduce((sum, part) => sum + part.length, 0);
  const combined = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of decoded) {
    combined.set(part, pos);
    pos += part.length;
  }

  return {
    bytes: combined,
    contentType: meta.content_type || "application/octet-stream",
  };
}

export async function deleteMediaFromD1(db: D1DatabaseBinding, key: string): Promise<void> {
  await ensureMediaChunksTable(db);
  await db.prepare("DELETE FROM media_chunks WHERE media_key = ?").bind(key).run();
}
