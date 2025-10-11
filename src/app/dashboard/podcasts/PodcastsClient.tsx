'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { MicrophoneIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/date-utils'

interface Podcast {
  id: string
  user_id: string
  title?: string
  audio_file_url?: string
  audio_file_key?: string
  transcript?: string
  summary?: string
  seo_title?: string
  status: 'draft' | 'processing' | 'completed'
  created_at: string
  updated_at: string
}

export function PodcastsClient({ initialPodcasts }: { initialPodcasts: Podcast[] }) {
  const [podcasts, setPodcasts] = useState<Podcast[]>(initialPodcasts)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async (podcastId: string, podcastTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${podcastTitle || 'Untitled Podcast'}"? This action cannot be undone.`)) {
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/podcasts/${podcastId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete podcast')
      }

      // Remove the deleted podcast from the state
      setPodcasts(prev => prev.filter(p => p.id !== podcastId))
    } catch (error) {
      console.error('Error deleting podcast:', error)
      alert('Failed to delete podcast. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Podcasts</h1>
            <p className="text-gray-600 mt-2">Manage your podcast episodes</p>
          </div>
          <Link href="/dashboard/podcasts/new">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              New Podcast
            </Button>
          </Link>
        </div>

        {podcasts.length === 0 ? (
          <div className="text-center py-12">
            <MicrophoneIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No podcasts yet</h3>
            <p className="text-gray-600 mb-6">Get started by creating your first podcast episode.</p>
            <Link href="/dashboard/podcasts/new">
              <Button>
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Podcast
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {podcasts.map((podcast) => (
              <Card key={podcast.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{podcast.title}</CardTitle>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      podcast.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {podcast.status}
                    </span>
                  </div>
                  <CardDescription>
                    Created on {formatDate(podcast.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600">
                      {podcast.transcript && (
                        <div className="flex items-center justify-between">
                          <span>Transcript</span>
                          <span className="text-green-600">✓</span>
                        </div>
                      )}
                      {podcast.summary && (
                        <div className="flex items-center justify-between">
                          <span>Summary</span>
                          <span className="text-green-600">✓</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/editor/${podcast.id}`} className="flex-1">
                        <Button variant="outline" className="w-full">
                          Edit Podcast
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(podcast.id, podcast.title || 'Untitled Podcast')}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}