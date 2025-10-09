'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  SparklesIcon,
  PhotoIcon,
  DocumentTextIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline'
import { CoverArt } from '@/types'

interface PropertiesPanelProps {
  title: string
  onTitleChange: (title: string) => void
  summary: string
  onSummaryChange: (summary: string) => void
  transcript: string
  coverArts: CoverArt[]
  userPlan?: string
  onGenerateTitle: () => void
  onGenerateSummary: () => void
  onGenerateCoverArt: (prompt: string, style: string) => void
  onSelectCoverArt: (coverArtId: string) => void
  isGeneratingTitle: boolean
  isGeneratingSummary: boolean
  isGeneratingCoverArt: boolean
}

export function PropertiesPanel({
  title,
  onTitleChange,
  summary,
  onSummaryChange,
  transcript,
  coverArts,
  userPlan = 'free',
  onGenerateTitle,
  onGenerateSummary,
  onGenerateCoverArt,
  onSelectCoverArt,
  isGeneratingTitle,
  isGeneratingSummary,
  isGeneratingCoverArt
}: PropertiesPanelProps) {
  const [expandedSections, setExpandedSections] = useState({
    titles: false,
    summary: false,
    coverArt: false
  })
  const [coverArtPrompt, setCoverArtPrompt] = useState('')
  const [coverArtStyle, setCoverArtStyle] = useState('digital art')

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  return (
    <div className="space-y-6">
      {/* Title Section */}
      <Card>
        <CardHeader>
          <div
            className="flex justify-between items-center cursor-pointer"
            onClick={() => toggleSection('titles')}
          >
            <div>
              <CardTitle className="text-lg">SEO Title</CardTitle>
              <CardDescription>
                Generate an optimized title for your podcast
              </CardDescription>
            </div>
            {expandedSections.titles ? (
              <ChevronUpIcon className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.titles && (
          <CardContent className="space-y-4">
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Enter podcast title"
            />
            <Button
              onClick={onGenerateTitle}
              disabled={!transcript || isGeneratingTitle}
              variant="outline"
              className="w-full"
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              {isGeneratingTitle ? 'Generating...' : 'Generate Title'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Summary Section */}
      <Card>
        <CardHeader>
          <div
            className="flex justify-between items-center cursor-pointer"
            onClick={() => toggleSection('summary')}
          >
            <div>
              <CardTitle className="text-lg">Summary</CardTitle>
              <CardDescription>
                Create a compelling summary for your podcast
              </CardDescription>
            </div>
            {expandedSections.summary ? (
              <ChevronUpIcon className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.summary && (
          <CardContent className="space-y-4">
            <textarea
              value={summary}
              onChange={(e) => onSummaryChange(e.target.value)}
              placeholder="Enter podcast summary"
              className="w-full h-32 p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button
              onClick={onGenerateSummary}
              disabled={!transcript || isGeneratingSummary}
              variant="outline"
              className="w-full"
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              {isGeneratingSummary ? 'Generating...' : 'Generate Summary'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Cover Art Section */}
      <Card>
        <CardHeader>
          <div
            className="flex justify-between items-center cursor-pointer"
            onClick={() => toggleSection('coverArt')}
          >
            <div>
              <CardTitle className="text-lg">Cover Art</CardTitle>
              <CardDescription>
                Generate professional cover art for your podcast
              </CardDescription>
            </div>
            {expandedSections.coverArt ? (
              <ChevronUpIcon className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.coverArt && (
          <CardContent className="space-y-4">
            <Input
              value={coverArtPrompt}
              onChange={(e) => setCoverArtPrompt(e.target.value)}
              placeholder="Describe your cover art (e.g., 'Technology podcast with circuits and digital elements')"
            />

            <select
              value={coverArtStyle}
              onChange={(e) => setCoverArtStyle(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="digital art">Digital Art</option>
              <option value="illustration">Illustration</option>
              <option value="photography">Photography</option>
              <option value="abstract">Abstract</option>
              <option value="minimalist">Minimalist</option>
            </select>

            {userPlan === 'free' && (
              <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                Free plan: {coverArts.length}/1 image generated (regeneration replaces previous)
                <br />
                Images generated in HD quality for better results
              </div>
            )}

            <Button
              onClick={() => onGenerateCoverArt(coverArtPrompt, coverArtStyle)}
              disabled={!coverArtPrompt.trim() || isGeneratingCoverArt}
              variant="outline"
              className="w-full"
            >
              <PhotoIcon className="h-4 w-4 mr-2" />
              {isGeneratingCoverArt ? 'Generating...' : 'Generate Cover Art'}
            </Button>

            {coverArts.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Generated Cover Arts:</p>
                <div className={`grid gap-4 ${userPlan === 'free' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {coverArts.map((coverArt) => (
                    <div key={coverArt.id} className="relative">
                      {coverArt.imageUrl ? (
                        <img
                          src={coverArt.imageUrl}
                          alt="Cover art"
                          className="w-full h-32 object-cover rounded-lg border-2 border-gray-200 cursor-pointer hover:border-primary transition-colors"
                          onError={(e) => {
                            console.error('Image failed to load:', coverArt.imageUrl, {
                              id: coverArt.id,
                              isTemporary: coverArt.id.startsWith('temp-'),
                              timestamp: new Date().toISOString()
                            })

                            // Try to reload once after a delay
                            const img = e.currentTarget
                            if (!img.dataset.retryAttempted) {
                              img.dataset.retryAttempted = 'true'
                              setTimeout(() => {
                                console.log('Retrying image load:', coverArt.imageUrl)
                                img.src = coverArt.imageUrl + '?retry=' + Date.now()
                              }, 2000)
                            } else {
                              // Show fallback on second failure
                              img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjMyMCIgdmlld0JveD0iMCAwIDMyMCAzMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMjAiIGhlaWdodD0iMzIwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMjAgMTIwSDIwMFYyMDBIMTIwVjEyMFoiIGZpbGw9IiNEMUQ1REIiLz4KPHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxMjgiIHk9IjEyOCI+CjxwYXRoIGQ9Ik00MCAxNkM0MCAxMi42ODYzIDQyLjY4NjMgMTAgNDYgMTBIMTguMDA5QzEzLjU4MTcgMTAgMTAgMTMuNTgxNyAxMCAxOC4wMDlWNDUuOTkxQzEwIDUwLjQxODMgMTMuNTgxNyA1NCAxOC4wMDkgNTRINDZDNDkuMzEzNyA1NCA1MiA1MS4zMTM3IDUyIDQ4VjE2SDQwWiIgZmlsbD0iIzlDQUNBRSIvPgo8L3N2Zz4KPC9zdmc+'
                            }
                          }}
                          onLoad={() => {
                            console.log('Image loaded successfully:', coverArt.imageUrl, {
                              id: coverArt.id,
                              isTemporary: coverArt.id.startsWith('temp-'),
                              timestamp: new Date().toISOString()
                            })
                          }}
                          onClick={() => {
                            // Open image in new tab for better viewing
                            window.open(coverArt.imageUrl, '_blank')
                          }}
                        />
                      ) : (
                        <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-gray-500 text-sm">No image</span>
                        </div>
                      )}
                      <button
                        onClick={() => onSelectCoverArt(coverArt.id)}
                        className={`absolute top-2 right-2 p-1 rounded-full ${
                          coverArt.isSelected
                            ? 'bg-primary text-white'
                            : 'bg-white text-gray-600 border border-gray-300'
                        }`}
                      >
                        {coverArt.isSelected ? '✓' : ''}
                      </button>
                      {coverArt.id.startsWith('temp-') && (
                        <div className="absolute bottom-2 left-2 bg-yellow-100 text-yellow-800 text-xs px-1 rounded">
                          Processing...
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {coverArts.length === 0 && (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">No cover arts generated yet</p>
              </div>
            )}

            </CardContent>
        )}
      </Card>

    </div>
  )
}