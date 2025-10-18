'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DocumentTextIcon,
  SparklesIcon,
  PlayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

interface ProcessingStep {
  id: string
  title: string
  description: string
  estimatedTime: number // in seconds
  status: 'pending' | 'inProgress' | 'completed' | 'error'
  error?: string
}

interface TranscriptEditorProps {
  transcript: string
  onTranscriptChange: (transcript: string) => void
  onGenerateTranscript: () => void
  isGenerating: boolean
  duration?: number
  processingInfo?: string
  podcastId?: string
}

export function TranscriptEditor({
  transcript,
  onTranscriptChange,
  onGenerateTranscript,
  isGenerating,
  duration,
  processingInfo,
  podcastId
}: TranscriptEditorProps) {
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [totalEstimatedTime, setTotalEstimatedTime] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [startTime, setStartTime] = useState<Date | null>(null)

  // Initialize processing steps based on duration
  useEffect(() => {
    if (duration) {
      const steps = createProcessingSteps(duration)
      setProcessingSteps(steps)
      setTotalEstimatedTime(steps.reduce((total, step) => total + step.estimatedTime, 0))
    }
  }, [duration])

  // Handle timer for elapsed time
  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isGenerating && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((new Date().getTime() - startTime.getTime()) / 1000))
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isGenerating, startTime])

  // Start generation timer
  useEffect(() => {
    if (isGenerating && !startTime) {
      setStartTime(new Date())
    } else if (!isGenerating && startTime) {
      setStartTime(null)
      setElapsedTime(0)
      setCurrentStepIndex(0)
    }
  }, [isGenerating, startTime])

  // Update processing steps based on processingInfo
  useEffect(() => {
    if (processingInfo && isGenerating) {
      updateProcessingSteps(processingInfo)
    }
  }, [processingInfo, isGenerating])

  const createProcessingSteps = (audioDuration: number): ProcessingStep[] => {
    // Base processing time: 10 seconds per minute of audio
    const baseProcessingTime = Math.ceil(audioDuration / 60) * 10

    // Chunking only for files over 25MB (approx 10 minutes at 128kbps)
    const needsChunking = audioDuration > 600 // 10 minutes

    if (needsChunking) {
      const numChunks = Math.ceil(audioDuration / 600) // 10-minute chunks
      return [
        {
          id: 'download',
          title: 'Downloading Audio',
          description: 'Retrieving your audio file from secure storage',
          estimatedTime: 5,
          status: 'pending'
        },
        {
          id: 'analyze',
          title: 'Analyzing Audio',
          description: `Detecting audio format and duration (${Math.round(audioDuration / 60)} minutes)`,
          estimatedTime: 3,
          status: 'pending'
        },
        {
          id: 'chunking',
          title: 'Preparing Audio Chunks',
          description: `Splitting audio into ${numChunks} optimized segments for processing`,
          estimatedTime: 8,
          status: 'pending'
        },
        {
          id: 'processing',
          title: 'Processing Audio Chunks',
          description: `Transcribing ${numChunks} audio segments with AI`,
          estimatedTime: baseProcessingTime,
          status: 'pending'
        },
        {
          id: 'merging',
          title: 'Merging Transcripts',
          description: 'Intelligently combining and cleaning up transcript segments',
          estimatedTime: 5,
          status: 'pending'
        },
        {
          id: 'finalizing',
          title: 'Finalizing Transcript',
          description: 'Final quality checks and optimization',
          estimatedTime: 2,
          status: 'pending'
        }
      ]
    } else {
      return [
        {
          id: 'download',
          title: 'Downloading Audio',
          description: 'Retrieving your audio file from secure storage',
          estimatedTime: 3,
          status: 'pending'
        },
        {
          id: 'analyze',
          title: 'Analyzing Audio',
          description: `Processing ${Math.round(audioDuration / 60)} minute audio file`,
          estimatedTime: baseProcessingTime,
          status: 'pending'
        },
        {
          id: 'finalizing',
          title: 'Finalizing Transcript',
          description: 'Final quality checks and optimization',
          estimatedTime: 2,
          status: 'pending'
        }
      ]
    }
  }

  const updateProcessingSteps = (info: string) => {
    setProcessingSteps(prev => {
      const updated = [...prev]

      // Update steps based on processing info
      if (info.includes('Downloading')) {
        const downloadStep = updated.find(s => s.id === 'download')
        if (downloadStep) downloadStep.status = 'inProgress'
      } else if (info.includes('Processing large audio')) {
        const chunkingStep = updated.find(s => s.id === 'chunking')
        if (chunkingStep) chunkingStep.status = 'inProgress'

        // Mark previous steps as completed
        const downloadStep = updated.find(s => s.id === 'download')
        const analyzeStep = updated.find(s => s.id === 'analyze')
        if (downloadStep) downloadStep.status = 'completed'
        if (analyzeStep) analyzeStep.status = 'completed'
      } else if (info.includes('chunk') || info.includes('Processing chunk')) {
        const processingStep = updated.find(s => s.id === 'processing')
        if (processingStep) processingStep.status = 'inProgress'

        // Mark previous steps as completed
        const downloadStep = updated.find(s => s.id === 'download')
        const analyzeStep = updated.find(s => s.id === 'analyze')
        const chunkingStep = updated.find(s => s.id === 'chunking')
        if (downloadStep) downloadStep.status = 'completed'
        if (analyzeStep) analyzeStep.status = 'completed'
        if (chunkingStep) chunkingStep.status = 'completed'
      }

      return updated
    })
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const calculateProgress = (): number => {
    if (!isGenerating) return 100
    if (elapsedTime === 0) return 0

    // Estimate progress based on elapsed time vs total estimated time
    const progress = Math.min((elapsedTime / totalEstimatedTime) * 100, 95)
    return progress
  }

  const getCurrentStep = (): ProcessingStep | null => {
    const inProgressStep = processingSteps.find(step => step.status === 'inProgress')
    if (inProgressStep) return inProgressStep

    // Find first pending step
    const pendingStep = processingSteps.find(step => step.status === 'pending')
    return pendingStep || null
  }

  const renderStepIcon = (step: ProcessingStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'inProgress':
        return <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      case 'error':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      default:
        return <div className="h-5 w-5 border-2 border-gray-300 rounded-full" />
    }
  }

  const renderModernLoading = () => {
    if (!isGenerating) return null

    const currentStep = getCurrentStep()
    const progress = calculateProgress()
    const remainingTime = Math.max(totalEstimatedTime - elapsedTime, 0)

    return (
      <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
              <PlayIcon className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Processing Audio</h3>
              <p className="text-sm text-gray-600">
                {currentStep?.title || 'Initializing...'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">
              {formatTime(elapsedTime)} / {formatTime(totalEstimatedTime)}
            </div>
            <div className="text-xs text-gray-600">
              ~{formatTime(remainingTime)} remaining
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm font-medium text-gray-900">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {currentStep && (
          <div className="text-sm text-gray-700 mb-4">
            <span className="font-medium">{currentStep.title}:</span> {currentStep.description}
          </div>
        )}

        <div className="space-y-2">
          {processingSteps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-3 text-sm">
              {renderStepIcon(step)}
              <span className={`${step.status === 'completed' ? 'text-gray-900' : step.status === 'inProgress' ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                {step.title}
              </span>
              {step.status === 'inProgress' && (
                <span className="text-xs text-gray-500">({step.estimatedTime}s)</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-blue-100 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="h-4 w-4 text-blue-600 mt-0.5">
              <SparklesIcon />
            </div>
            <div className="text-xs text-blue-800">
              <strong>Tip:</strong> Large audio files are being processed in optimized chunks to ensure high-quality transcription. This process typically takes 10-15 seconds per minute of audio.
            </div>
          </div>
        </div>
      </div>
    )
  }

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
        {renderModernLoading()}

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