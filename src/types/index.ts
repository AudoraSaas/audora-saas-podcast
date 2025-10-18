export interface User {
  id: string;
  clerkUserId: string;
  email: string;
  fullName?: string;
  subscriptionTier: 'free' | 'starter' | 'premium' | 'pro' | 'agency';
  createdAt: Date;
  updatedAt: Date;
}

export interface Podcast {
  id: string;
  userId: string;
  title?: string;
  audioFileUrl?: string;
  audioFileKey?: string;
  transcript?: string;
  summary?: string;
  seoTitle?: string;
  status: 'draft' | 'processing' | 'completed';
  duration?: number; // Duration in seconds
  processing_info?: string; // Additional processing status info
  createdAt: Date;
  updatedAt: Date;
}

export interface CoverArt {
  id: string;
  podcastId: string;
  imageUrl?: string;
  imageKey?: string;
  prompt?: string;
  style?: string;
  isSelected: boolean;
  createdAt: Date;
}

export interface GeneratedContent {
  id: string;
  podcastId: string;
  contentType: 'title' | 'summary' | 'transcript';
  content: string;
  aiModel: string;
  metadata?: {
    duration?: number;
    chunked?: boolean;
    file_size?: number;
    [key: string]: any;
  };
  createdAt: Date;
}

export interface DownloadHistory {
  id: string;
  userId: string;
  podcastId: string;
  fileType: 'transcript' | 'cover_art';
  format: 'txt' | 'pdf' | 'png' | 'jpg';
  downloadedAt: Date;
}

export interface AudioUploadResponse {
  fileKey: string;
  fileUrl: string;
  duration?: number;
}

export interface TranscriptResponse {
  transcript: string;
  duration: number;
}

export interface CoverArtGenerationOptions {
  prompt: string;
  style: string;
  numberOfImages: number;
}

export interface CoverArtResponse {
  images: Array<{
    url: string;
    key: string;
    prompt: string;
  }>;
}