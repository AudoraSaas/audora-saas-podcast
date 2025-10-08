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
}

export function TranscriptEditor({
  transcript,
  onTranscriptChange,
  onGenerateTranscript,
  isGenerating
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
              Edit your transcript or generate it from audio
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
              {isGenerating ? 'Generating...' : 'Generate'}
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
            <span>{transcript.split(' ').length} words</span>
            <span>{Math.ceil(transcript.split(' ').length / 150)} min read</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}