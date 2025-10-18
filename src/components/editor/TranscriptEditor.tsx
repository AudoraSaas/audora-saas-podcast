'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DocumentTextIcon, SparklesIcon } from '@heroicons/react/24/outline'

interface TranscriptEditorProps {
  transcript: string
  onTranscriptChange: (transcript: string) => void
  onGenerateTranscript: () => void
  isGenerating: boolean
  duration?: number
  processingInfo?: string
}

export function TranscriptEditor({
  transcript,
  onTranscriptChange,
  onGenerateTranscript,
  isGenerating,
  duration,
  processingInfo
}: TranscriptEditorProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DocumentTextIcon className="h-5 w-5" />
              Transcript
            </CardTitle>
            <CardDescription>
              {duration 
                ? `Generate transcript for ${Math.round(duration / 60)} minute audio file`
                : 'Generate your audio transcript in a minute'
              }
            </CardDescription>
          </div>
          {!transcript && (
            <Button
              onClick={onGenerateTranscript}
              disabled={isGenerating}
              variant="outline"
              className="flex items-center gap-2"
            >
              <SparklesIcon className="h-4 w-4" />
              {isGenerating 
                ? (processingInfo || 'Generating...') 
                : (duration && duration > 300 ? 'Generate (Large File)' : 'Generate')
              }
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <textarea
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder="Your transcript will appear here. You can edit it directly or generate it from your audio file."
          className="w-full h-96 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          disabled={isGenerating}
        />
        {transcript && (
          <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
            <div className="flex gap-4">
              <span>{transcript.split(' ').length} words</span>
              {duration && <span>{Math.round(duration / 60)} min audio</span>}
            </div>
            <span>{Math.ceil(transcript.split(' ').length / 150)} min read</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}