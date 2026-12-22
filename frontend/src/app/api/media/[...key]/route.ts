import { getDb, getMediaBucket } from "@backend/cloudflare/cf-env";
import { getMediaFromD1 } from "@backend/db/media-fallback";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key: parts } = await context.params;
  const key = parts.join("/");
  if (!key || key.includes("..")) {
    return new Response("Invalid key", { status: 400 });
  }

  const bucket = await getMediaBucket();
  if (bucket) {
    const object = await bucket.get(key);
    if (object) {
      return new Response(object.body, {
        headers: {
          "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  }

  const db = await getDb();
  if (!db) {
    return new Response("Media storage unavailable", { status: 503 });
  }

  const d1Media = await getMediaFromD1(db, key);
  if (!d1Media) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(d1Media.bytes.buffer as ArrayBuffer, {
    headers: {
      "Content-Type": d1Media.contentType,
      "Content-Length": String(d1Media.bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
