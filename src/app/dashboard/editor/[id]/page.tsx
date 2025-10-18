'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { TranscriptEditor } from '@/components/editor/TranscriptEditor'
import { ModernPropertiesPanel } from '@/components/editor/ModernPropertiesPanel'
import { Button } from '@/components/ui/button'
import {
  ArrowDownTrayIcon,
  DocumentArrowDownIcon,
  PhotoIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline'
import { Podcast, CoverArt } from '@/types'

export default function EditorPage() {
  const params = useParams()
  const router = useRouter()
  const podcastId = params.id as string

  const [podcast, setPodcast] = useState<Podcast | null>(null)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [transcript, setTranscript] = useState('')
  const [coverArts, setCoverArts] = useState<CoverArt[]>([])
  const [userPlan, setUserPlan] = useState<string>('free')

  const [isLoading, setIsLoading] = useState(true)
  const [isGeneratingTranscript, setIsGeneratingTranscript] = useState(false)
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false)
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [isGeneratingCoverArt, setIsGeneratingCoverArt] = useState(false)

  useEffect(() => {
    // Load podcast data
    loadPodcast()
  }, [podcastId])

  useEffect(() => {
    console.log('Cover arts state changed:', coverArts)
  }, [coverArts])

  const loadPodcast = async () => {
    try {
      // Load podcast data
      const podcastResponse = await fetch(`/api/podcasts/${podcastId}`)

      if (!podcastResponse.ok) {
        throw new Error('Failed to load podcast')
      }

      const podcastData = await podcastResponse.json()

      // Load user information
      const userResponse = await fetch('/api/user/me')
      const userData = await userResponse.json()

      setUserPlan(userData.user.subscriptionTier || 'free')

      // Convert database fields to match our types
      const podcast: Podcast = {
        id: podcastData.podcast.id,
        userId: podcastData.podcast.user_id,
        title: podcastData.podcast.title,
        audioFileUrl: podcastData.podcast.audio_file_url,
        audioFileKey: podcastData.podcast.audio_file_key,
        transcript: podcastData.podcast.transcript,
        summary: podcastData.podcast.summary,
        seoTitle: podcastData.podcast.seo_title,
        status: podcastData.podcast.status,
        duration: podcastData.podcast.duration,
        processing_info: podcastData.podcast.processing_info,
        createdAt: new Date(podcastData.podcast.created_at),
        updatedAt: new Date(podcastData.podcast.updated_at)
      }

      setPodcast(podcast)
      setTitle(podcast.title || '')
      setSummary(podcast.summary || '')
      setTranscript(podcast.transcript || '')

      // Load cover arts
      const coverArtsData: CoverArt[] = podcastData.coverArts.map((art: any) => ({
        id: art.id,
        podcastId: art.podcast_id,
        imageUrl: art.image_url,
        imageKey: art.image_key,
        prompt: art.prompt,
        style: art.style,
        isSelected: art.is_selected,
        createdAt: new Date(art.created_at)
      }))

      setCoverArts(coverArtsData)
      console.log('Loaded cover arts:', coverArtsData) // Debug log
      console.log('User plan:', userData.user.subscriptionTier) // Debug log
    } catch (error) {
      console.error('Failed to load podcast:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateTranscript = async () => {
    if (!podcastId) return

    setIsGeneratingTranscript(true)
    let statusPollingInterval: NodeJS.Timeout | undefined

    try {
      // Start status polling
      statusPollingInterval = setInterval(async () => {
        try {
          const response = await fetch(`/api/podcasts/${podcastId}`)
          if (response.ok) {
            const data = await response.json()
            const updatedPodcast = data.podcast
            if (updatedPodcast.processing_info) {
              console.log('Status update:', updatedPodcast.processing_info)
              // The processing info will be automatically picked up by the TranscriptEditor component
            }
          }
        } catch (error) {
          console.error('Error polling status:', error)
        }
      }, 2000) // Poll every 2 seconds

      const response = await fetch('/api/transcript/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ podcastId }),
      })

      clearInterval(statusPollingInterval)

      if (response.ok) {
        const result = await response.json()
        setTranscript(result.transcript)

        // Reload podcast data to get updated duration and status
        await loadPodcast()
      } else {
        let serverMessage = 'Failed to generate transcript'
        try {
          const err = await response.json()
          serverMessage = err?.error || err?.message || serverMessage
        } catch (_) {
          // ignore parse errors
        }
        throw new Error(serverMessage)
      }
    } catch (error) {
      console.error('Transcript generation error:', error)
      alert(error instanceof Error ? error.message : 'Failed to generate transcript. Please try again.')
    } finally {
      if (statusPollingInterval) {
        clearInterval(statusPollingInterval)
      }
      setIsGeneratingTranscript(false)
    }
  }

  const handleGenerateTitle = async () => {
    if (!podcastId || !transcript) return

    setIsGeneratingTitle(true)
    try {
      const response = await fetch('/api/content/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ podcastId, transcript }),
      })

      if (response.ok) {
        const result = await response.json()
        const generatedTitle = result.titles[0] || ''
        setTitle(generatedTitle)

        // Automatically save the generated title to the database
        await handleSaveTitle(generatedTitle)
      } else {
        throw new Error('Failed to generate title')
      }
    } catch (error) {
      console.error('Title generation error:', error)
      alert('Failed to generate title. Please try again.')
    } finally {
      setIsGeneratingTitle(false)
    }
  }

  const handleSaveTitle = async (newTitle: string) => {
    if (!podcastId) return

    try {
      const response = await fetch(`/api/podcasts/${podcastId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      })

      if (!response.ok) {
        console.error('Failed to save title')
      }
    } catch (error) {
      console.error('Error saving title:', error)
    }
  }

  const handleTitleChange = async (newTitle: string) => {
    setTitle(newTitle)
    await handleSaveTitle(newTitle)
  }

  const handleGenerateSummary = async () => {
    if (!podcastId || !transcript) return

    setIsGeneratingSummary(true)
    try {
      const response = await fetch('/api/content/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ podcastId, transcript }),
      })

      if (response.ok) {
        const result = await response.json()
        setSummary(result.summary)
      } else {
        throw new Error('Failed to generate summary')
      }
    } catch (error) {
      console.error('Summary generation error:', error)
      alert('Failed to generate summary. Please try again.')
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  const handleGenerateCoverArt = async (prompt: string, style: string) => {
    if (!podcastId) return

    setIsGeneratingCoverArt(true)
    try {
      // Determine number of images based on user plan
      const numberOfImages = userPlan === 'free' ? 1 : 3

      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          podcastId,
          options: { prompt, style, numberOfImages }
        }),
      })

      if (response.ok) {
        const result = await response.json()
        console.log('Cover art generation result:', result) // Debug log

        // Transform the response to match CoverArt type and add to state
        const newCoverArts: CoverArt[] = result.images.map((img: any, index: number) => ({
          id: `temp-${Date.now()}-${index}`, // Better temporary ID format
          podcastId: podcastId,
          imageUrl: img.url,
          imageKey: img.key,
          prompt: img.prompt,
          style: img.style || style,
          isSelected: false, // Don't auto-select, let user choose
          createdAt: new Date()
        }))

        console.log('New cover arts to add:', newCoverArts) // Debug log

        // For free plan, replace existing images instead of adding them
        if (userPlan === 'free') {
          setCoverArts(prev => {
            const updated = [...newCoverArts] // Replace all images for free plan
            console.log('Updated cover arts state (free plan):', updated) // Debug log
            return updated
          })
        } else {
          // For paid plans, add to existing
          setCoverArts(prev => {
            const updated = [...prev, ...newCoverArts]
            console.log('Updated cover arts state (paid plan):', updated) // Debug log
            return updated
          })
        }

        // Reload the podcast data to get the real database IDs
        setTimeout(() => {
          console.log('Reloading podcast data to get real IDs...')
          loadPodcast()
        }, 1500) // Reduced delay for better UX
      } else {
        const errorData = await response.json()
        console.error('Cover art generation failed:', errorData)

        if (errorData.code === 'PLAN_LIMIT_EXCEEDED') {
          // Show upgrade prompt for plan limit errors
          if (confirm(errorData.error + '\n\nWould you like to upgrade your plan?')) {
            router.push('/pricing')
          }
          return
        }

        throw new Error(errorData.error || 'Failed to generate cover art')
      }
    } catch (error) {
      console.error('Cover art generation error:', error)
      alert(error instanceof Error ? error.message : 'Failed to generate cover art. Please try again.')
    } finally {
      setIsGeneratingCoverArt(false)
    }
  }

  const handleSelectCoverArt = async (coverArtId: string) => {
    console.log('Selecting cover art:', coverArtId) // Debug log

    // Update local state
    setCoverArts(prev => prev.map(art => ({
      ...art,
      isSelected: art.id === coverArtId
    })))

    // Find the selected cover art
    const selectedArt = coverArts.find(art => art.id === coverArtId)
    if (!selectedArt) return

    try {
      // Save selection to database if it has a real ID (not temporary)
      if (!coverArtId.startsWith('temp-')) {
        console.log('Saving selection to database for real ID:', coverArtId)
        await fetch(`/api/podcasts/${podcastId}/cover-art/select`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ coverArtId }),
        })
      } else {
        console.log('Temporary ID, skipping database save:', coverArtId)
      }
    } catch (error) {
      console.error('Error selecting cover art:', error)
    }
  }

  const handleDownloadTranscript = (format: 'txt' | 'pdf') => {
    // Implement download functionality
    window.open(`/api/download/transcript?podcastId=${podcastId}&format=${format}`, '_blank')
  }

  const handleDownloadCoverArt = (format: 'png' | 'jpg') => {
    const selectedCoverArt = coverArts.find(art => art.isSelected)
    if (selectedCoverArt) {
      // If it's a temporary ID, we can't download it yet
      if (selectedCoverArt.id.startsWith('temp-')) {
        alert('Please wait a moment for the cover art to be fully processed, then try again.')
        return
      }
      window.open(`/api/download/cover-art?coverArtId=${selectedCoverArt.id}&format=${format}`, '_blank')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading podcast...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!podcast) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Podcast not found</h3>
            <p className="text-gray-600 mb-6">The podcast you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/dashboard/podcasts')}>
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Podcasts
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard/podcasts')}
              className="flex items-center gap-2"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {title || 'Untitled Podcast'}
              </h1>
              <p className="text-gray-600 mt-1">
                Edit your podcast content and generate AI-powered assets
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleDownloadTranscript('txt')}
              className="flex items-center gap-2"
            >
              <DocumentArrowDownIcon className="h-4 w-4" />
              Transcript
            </Button>
            <Button
              variant="outline"
              onClick={() => handleDownloadCoverArt('png')}
              className="flex items-center gap-2"
            >
              <PhotoIcon className="h-4 w-4" />
              Cover Art
            </Button>
            <Button className="flex items-center gap-2">
              <ArrowDownTrayIcon className="h-4 w-4" />
              Download All
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <TranscriptEditor
              transcript={transcript}
              onTranscriptChange={setTranscript}
              onGenerateTranscript={handleGenerateTranscript}
              isGenerating={isGeneratingTranscript}
              duration={podcast?.duration}
              processingInfo={podcast?.processing_info}
              podcastId={podcastId}
            />
          </div>

          <div className="w-full lg:w-80 flex-shrink-0">
            <ModernPropertiesPanel
              title={title}
              onTitleChange={handleTitleChange}
              summary={summary}
              onSummaryChange={setSummary}
              transcript={transcript}
              coverArts={coverArts}
              userPlan={userPlan}
              onGenerateTitle={handleGenerateTitle}
              onGenerateSummary={handleGenerateSummary}
              onGenerateCoverArt={handleGenerateCoverArt}
              onSelectCoverArt={handleSelectCoverArt}
              isGeneratingTitle={isGeneratingTitle}
              isGeneratingSummary={isGeneratingSummary}
              isGeneratingCoverArt={isGeneratingCoverArt}
            />
          </div>
        </div>
      </div>
    </div>
  )
}