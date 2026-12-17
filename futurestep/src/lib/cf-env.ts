import { getCloudflareContext } from "@opennextjs/cloudflare";

export type D1PreparedStatement = {
  bind: (...values: unknown[]) => D1PreparedStatement;
  first: <T = Record<string, unknown>>(colName?: string) => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[]; success: boolean }>;
  run: () => Promise<{ success: boolean; meta?: { changes?: number } }>;
};

export type D1DatabaseBinding = {
  prepare: (query: string) => D1PreparedStatement;
  batch: <T = unknown>(statements: D1PreparedStatement[]) => Promise<T[]>;
  exec: (query: string) => Promise<unknown>;
};

export type R2BucketBinding = {
  put: (
    key: string,
    value: ArrayBuffer | ArrayBufferView | ReadableStream | string | Blob,
    options?: { httpMetadata?: { contentType?: string } },
  ) => Promise<unknown>;
  get: (key: string) => Promise<{
    body: ReadableStream;
    httpMetadata?: { contentType?: string };
    size: number;
  } | null>;
  delete: (key: string) => Promise<void>;
  list: (options?: { prefix?: string; limit?: number }) => Promise<{
    objects: Array<{ key: string; size: number; uploaded: Date }>;
  }>;
};

export type CloudflareAppEnv = {
  DB?: D1DatabaseBinding;
  MEDIA?: R2BucketBinding;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
};

export async function getCfEnv(): Promise<CloudflareAppEnv> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = (ctx?.env ?? {}) as CloudflareAppEnv;
    return {
      DB: env.DB,
      MEDIA: env.MEDIA,
      ADMIN_USERNAME: env.ADMIN_USERNAME ?? process.env.ADMIN_USERNAME,
      ADMIN_PASSWORD: env.ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD,
      ADMIN_SESSION_SECRET: env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_SESSION_SECRET,
    };
  } catch {
    return {
      ADMIN_USERNAME: process.env.ADMIN_USERNAME,
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
      ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
    };
  }
}

export async function getDb(): Promise<D1DatabaseBinding | null> {
  const env = await getCfEnv();
  return env.DB ?? null;
}

export async function getMediaBucket(): Promise<R2BucketBinding | null> {
  const env = await getCfEnv();
  return env.MEDIA ?? null;
}
