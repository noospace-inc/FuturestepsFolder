-- Migration 0004: Chunked D1 fallback storage for uploaded images/PDFs when R2 is unavailable
CREATE TABLE IF NOT EXISTS media_chunks (
  media_key TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  data_b64 TEXT NOT NULL,
  PRIMARY KEY (media_key, chunk_index)
);
