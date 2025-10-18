-- Migration for supporting chunked audio transcription
-- Add columns to support duration tracking and processing status

-- Add duration column to podcasts table
ALTER TABLE podcasts 
ADD COLUMN IF NOT EXISTS duration INTEGER DEFAULT 0;

-- Add processing_info column for status updates during chunking
ALTER TABLE podcasts 
ADD COLUMN IF NOT EXISTS processing_info TEXT;

-- Add metadata column to generated_content table for storing chunking info
ALTER TABLE generated_content 
ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Add index for better performance on duration queries
CREATE INDEX IF NOT EXISTS idx_podcasts_duration ON podcasts(duration);

-- Add index for processing status queries
CREATE INDEX IF NOT EXISTS idx_podcasts_processing ON podcasts(status, processing_info);

-- Update existing podcasts to have default duration of 0 if null
UPDATE podcasts SET duration = 0 WHERE duration IS NULL;

-- Add comment to document the new columns
COMMENT ON COLUMN podcasts.duration IS 'Audio duration in seconds';
COMMENT ON COLUMN podcasts.processing_info IS 'Additional processing status information for user feedback';
COMMENT ON COLUMN generated_content.metadata IS 'Additional metadata about content generation (duration, chunking info, etc.)';