# Audora - AI Podcast Assistant

A comprehensive SaaS platform for transforming audio content with AI-powered transcription, summaries, and cover art generation.

## Features

- **Audio Management**: Upload and store audio files in S3 bucket
- **AI Transcription**: Automatic transcript generation using OpenAI Whisper
- **Content Generation**: SEO-optimized title suggestions and podcast summaries
- **Cover Art Creation**: AI-generated cover art using DALL-E
- **Editor Interface**: Distraction-free editing environment with real-time transcript editing
- **Download Functionality**: Export transcripts (TXT, PDF) and cover art (PNG, JPG)
- **User Authentication**: Clerk integration with subscription tiers
- **Analytics Dashboard**: Track podcast creation performance

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Authentication**: Clerk
- **Database**: Supabase (PostgreSQL)
- **File Storage**: AWS S3
- **AI Services**: OpenAI (Whisper, GPT-4, DALL-E)
- **UI Components**: Custom components with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Clerk account and API keys
- Supabase account and project
- AWS S3 bucket and credentials
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd audora-saas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.local` and update with your actual API keys:
   ```bash
   cp .env.local.example .env.local
   ```

   Required environment variables:
   ```env
   # Clerk Configuration
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # AWS S3 Configuration
   AWS_ACCESS_KEY_ID=your_aws_access_key_id
   AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
   AWS_REGION=your-aws-region
   AWS_S3_BUCKET_NAME=your-bucket-name

   # OpenAI Configuration
   OPENAI_API_KEY=your_openai_api_key
   ```

4. **Set up the database**

   Run the SQL migration in your Supabase project:
   ```sql
   -- See docs/tech.md for the complete database schema
   -- This includes tables for users, podcasts, cover_arts, generated_content, and download_history
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses the following main tables:

- **users**: User profiles synchronized with Clerk
- **podcasts**: Podcast episodes and metadata
- **cover_arts**: Generated cover art images
- **generated_content**: AI-generated content history
- **download_history**: Download tracking

See `docs/tech.md` for the complete database schema and RLS policies.

## API Routes

### Audio & Transcript Management
- `POST /api/upload/audio` - Upload audio files
- `POST /api/transcript/generate` - Generate transcripts

### Content Generation
- `POST /api/content/title` - Generate SEO titles
- `POST /api/content/summary` - Generate summaries
- `POST /api/image/generate` - Generate cover art
- `POST /api/image/suggestions` - Get keyword suggestions

### Downloads
- `GET /api/download/transcript` - Download transcripts (TXT/PDF)
- `GET /api/download/cover-art` - Download cover art (PNG/JPG)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Protected dashboard pages
│   └── sign-in/           # Authentication pages
├── components/
│   ├── layout/           # Layout components
│   ├── editor/           # Podcast editor components
│   └── ui/               # Reusable UI components
├── lib/                  # Utility libraries
│   ├── supabase.ts      # Supabase client
│   ├── s3.ts           # AWS S3 utilities
│   ├── openai.ts       # OpenAI API
│   └── utils.ts        # Helper functions
└── types/               # TypeScript type definitions
```

## Deployment

1. **Environment Setup**: Ensure all environment variables are set in your hosting platform
2. **Database**: Run the SQL migrations in your Supabase production project
3. **Build**: Run `npm run build`
4. **Deploy**: Deploy to your preferred platform (Vercel, Netlify, etc.)

## Security Features

- Clerk authentication with middleware protection
- Row Level Security (RLS) policies in Supabase
- S3 signed URLs for secure file access
- API rate limiting on endpoints
- File validation and size limits

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.