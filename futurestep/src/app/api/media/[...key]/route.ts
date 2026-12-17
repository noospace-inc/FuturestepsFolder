import { getMediaBucket } from "@/lib/cf-env";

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
  if (!bucket) {
    return new Response("Media storage unavailable", { status: 503 });
  }

  const object = await bucket.get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
