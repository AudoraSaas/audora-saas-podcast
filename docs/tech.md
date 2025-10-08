Audora - AI Podcast Assistant
Fitur Utama
1. Authentication & User Management
Clerk authentication integration

User session management

Subscription tiers (Free/Starter/Premium/Pro/Agency)

2. Audio Management
Upload audio files (MP3, WAV, etc.)

Audio storage in S3 bucket

Audio preview player

3. AI-Powered Content Generation
Automatic transcript generation (OpenAI Whisper/Whisper API)

SEO-optimized title suggestions

Podcast summary generation

AI cover art generation (DALL-E/OpenAI Image API)

4. Editor Interface
Distraction-free writing environment

Google Docs-like layout

Real-time transcript editing

Sidebar properties panel

Download transcript (TXT, PDF)

Download cover art (PNG, JPG)

5. Image Generation Features
Keyword extraction from transcript

Prompt suggestions for cover art

Custom prompt input

Style selection (illustration, photo, etc.)

Multiple image previews

Alur Aplikasi
1. User Authentication
User signs in → Clerk authentication → Create/retrieve user profile → Dashboard
2. Podcast Creation Flow
text
Upload audio → Store in S3 → Auto-generate transcript → 
AI generates title/summary suggestions → User edits content → 
Generate cover art → Download assets → Final review → Publish ready
3. Editor Workflow
text
Main Editor (Left 70%) | Properties Panel (Right 30%)
- Transcript editing     - AI Tools:
- Content writing        • Generate titles
- Real-time preview      • Generate summary
- Download transcript    • Cover art generator (Style selection, prompt suggestion, download cover art)
                
Database Schema (Supabase)
SQL Migration (Updated)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (sync with Clerk)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_user_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    subscription_tier VARCHAR(50) DEFAULT 'free',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Podcasts table
CREATE TABLE podcasts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500),
    audio_file_url TEXT,
    audio_file_key VARCHAR(500), -- S3 object key
    transcript TEXT,
    summary TEXT,
    seo_title VARCHAR(500),
    status VARCHAR(50) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cover Art table
CREATE TABLE cover_arts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    podcast_id UUID REFERENCES podcasts(id) ON DELETE CASCADE,
    image_url TEXT,
    image_key VARCHAR(500), -- S3 object key
    prompt TEXT,
    style VARCHAR(100),
    is_selected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generated Content table (for AI suggestions history)
CREATE TABLE generated_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    podcast_id UUID REFERENCES podcasts(id) ON DELETE CASCADE,
    content_type VARCHAR(50), -- 'title', 'summary', 'transcript'
    content TEXT,
    ai_model VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Download History table (NEW)
CREATE TABLE download_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    podcast_id UUID REFERENCES podcasts(id) ON DELETE CASCADE,
    file_type VARCHAR(50), -- 'transcript', 'cover_art'
    format VARCHAR(20), -- 'txt', 'pdf', 'png', 'jpg'
    downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_podcasts_user_id ON podcasts(user_id);
CREATE INDEX idx_podcasts_status ON podcasts(status);
CREATE INDEX idx_cover_arts_podcast_id ON cover_arts(podcast_id);
CREATE INDEX idx_generated_content_podcast_id ON generated_content(podcast_id);
CREATE INDEX idx_download_history_user_id ON download_history(user_id);
CREATE INDEX idx_download_history_podcast_id ON download_history(podcast_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_podcasts_updated_at BEFORE UPDATE ON podcasts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

RLS (Row Level Security) Policies (Updated)
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE podcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cover_arts ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_history ENABLE ROW LEVEL SECURITY;

-- Users policies (users can only access their own data)
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (auth.uid()::text = clerk_user_id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (auth.uid()::text = clerk_user_id);

-- Podcasts policies
CREATE POLICY "Users can view own podcasts" ON podcasts FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));
CREATE POLICY "Users can insert own podcasts" ON podcasts FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));
CREATE POLICY "Users can update own podcasts" ON podcasts FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));
CREATE POLICY "Users can delete own podcasts" ON podcasts FOR DELETE USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));

-- Cover Arts policies
CREATE POLICY "Users can view own cover arts" ON cover_arts FOR SELECT USING (podcast_id IN (SELECT id FROM podcasts WHERE user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text)));
CREATE POLICY "Users can insert own cover arts" ON cover_arts FOR INSERT WITH CHECK (podcast_id IN (SELECT id FROM podcasts WHERE user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text)));
CREATE POLICY "Users can update own cover arts" ON cover_arts FOR UPDATE USING (podcast_id IN (SELECT id FROM podcasts WHERE user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text)));

-- Generated Content policies
CREATE POLICY "Users can view own generated content" ON generated_content FOR SELECT USING (podcast_id IN (SELECT id FROM podcasts WHERE user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text)));
CREATE POLICY "Users can insert own generated content" ON generated_content FOR INSERT WITH CHECK (podcast_id IN (SELECT id FROM podcasts WHERE user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text)));

-- Download History policies (NEW)
CREATE POLICY "Users can view own download history" ON download_history FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));
CREATE POLICY "Users can insert own download history" ON download_history FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.uid()::text));
```
UI/UX Design Specification
Color Scheme - Audora
css
:root {
  --primary: #323CFE;
  --secondary: #191464;
  --accent: #E1E0FF;
  --background: #FFFFFF;
  --surface: #F8F9FA;
  --text-primary: #191464;
  --text-secondary: #6B7280;
  --border: #E5E7EB;
}
Typography
Primary Font: Public Sans (Google Fonts)

Weights: 300, 400, 500, 600, 700

Layout Structure
Dashboard Layout (/dashboard)
text
┌─────────────────────────────────────────────┐
│ Header                                      │
├─────────────┬───────────────────────────────┤
│ Sidebar     │ Main Content                  │
│ (Left)      │ (Dashboard, Podcast List,     │
│ • Dashboard │  Analytics, Settings)         │
│ • Podcasts  │                               │
│ • Analytics │                               │
│ • Settings  │                               │
└─────────────┴───────────────────────────────┘
Editor Layout (/editor/[id])
text
┌─────────────────────────────────────────────┐
│ Minimal Header (Logo + Basic Controls)      │
├─────────────────────────────────────────────┤
│ Main Editor (70%) | Properties Panel (30%)  │
│                                             │
│ Distraction-free editing environment        │
└─────────────────────────────────────────────┘
Tech Stack Implementation
Core Dependencies
json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "supabase-js": "^2.38.0",
    "@clerk/nextjs": "^4.29.0",
    "@aws-sdk/client-s3": "^3.450.0",
    "openai": "^4.20.0",
    "lucide-react": "^0.294.0",
    "class-variance-authority": "^0.7.0",
    "tailwind-merge": "^2.0.0",
    "jszip": "^3.10.1",
    "jspdf": "^2.5.1"
  }
}
Key API Routes Structure
text
/app/
  /api/
    /upload/audio/route.ts
    /transcript/generate/route.ts
    /content/title/route.ts
    /content/summary/route.ts
    /image/generate/route.ts
    /image/suggestions/route.ts
    /download/transcript/route.ts     # NEW
    /download/cover-art/route.ts      # NEW
Component Structure
text
/components/
  /layout/
    Header.tsx
    Sidebar.tsx
    DashboardLayout.tsx
    EditorLayout.tsx
  /ui/
    Button.tsx
    Card.tsx
    Input.tsx
    ...
  /editor/
    TranscriptEditor.tsx
    PropertiesPanel.tsx
    CoverArtGenerator.tsx
S3 Bucket Structure
text
s3://audora-bucket/
  users/
    {user-id}/
      audio/
        {podcast-id}.mp3
      images/
        {cover-art-id}.png
      exports/
        {podcast-id}-transcript.txt
        {podcast-id}-transcript.pdf
        {podcast-id}-cover.jpg
Download Features Implementation
Transcript Download
Formats: TXT (plain text), PDF (formatted)

Content: Clean transcript with timestamps (optional)

Metadata: Podcast title, generation date

Cover Art Download
Formats: PNG (high quality), JPG (compressed)

Sizes: minimal 1400px*1400px for apple podcast spec`

Quality: High-resolution for professional use

Security Considerations
Clerk Authentication: All routes protected by Clerk middleware

S3 Signed URLs: Generate temporary URLs for file access/download

RLS Policies: Database-level security for user data isolation

API Rate Limiting: Implement on AI generation and download endpoints

File Validation: Validate audio and image files on upload

Download Tracking: Log all download activities for security audit