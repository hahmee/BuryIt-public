-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to Tombstone table
-- Using 384 dimensions for sentence-transformers/all-MiniLM-L6-v2 model
ALTER TABLE "Tombstone" ADD COLUMN "embedding" vector(384);

-- Create index for fast similarity search using IVFFlat
-- IVFFlat is faster for larger datasets but requires training
-- For small datasets (<10k rows), we can use exact search without index
-- When dataset grows, run: CREATE INDEX ON "Tombstone" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
