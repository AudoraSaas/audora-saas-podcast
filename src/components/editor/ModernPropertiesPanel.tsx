'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  SparklesIcon,
  PhotoIcon,
  DocumentTextIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline'
import { CoverArt } from '@/types'

interface ModernPropertiesPanelProps {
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

export function ModernPropertiesPanel({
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
}: ModernPropertiesPanelProps) {
  const [activePanel, setActivePanel] = useState<'title' | 'summary' | 'coverArt' | null>(null)
  const [coverArtPrompt, setCoverArtPrompt] = useState('')
  const [coverArtStyle, setCoverArtStyle] = useState('digital art')

  const menuItems = [
    {
      id: 'title' as const,
      label: 'SEO Title',
      icon: DocumentTextIcon,
      description: 'Generate optimized title'
    },
    {
      id: 'summary' as const,
      label: 'Summary',
      icon: SparklesIcon,
      description: 'Create compelling summary'
    },
    {
      id: 'coverArt' as const,
      label: 'Cover Art',
      icon: PhotoIcon,
      description: 'Generate cover art'
    }
  ]

  const handleOpenPanel = (panel: typeof activePanel) => {
    setActivePanel(panel)
  }

  const handleClosePanel = () => {
    setActivePanel(null)
  }

  const handleDownloadCoverArt = (coverArt: CoverArt) => {
    // If it's a temporary ID, we can't download it yet
    if (coverArt.id.startsWith('temp-')) {
      alert('Please wait a moment for the cover art to be fully processed, then try again.')
      return
    }
    // Open download link in new tab
    window.open(`/api/download/cover-art?coverArtId=${coverArt.id}&format=png`, '_blank')
  }

  return (
    <div className="relative">
      {/* Main Property Menu */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">AI Tools</h2>
          {activePanel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClosePanel}
              className="lg:hidden"
            >
              <XMarkIcon className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="space-y-2">
          {menuItems.map((item) => {
            const isActive = activePanel === item.id
            const Icon = item.icon

            return (
              <button
                key={item.id}
                onClick={() => handleOpenPanel(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                <div className="flex-1">
                  <div className={`font-medium text-sm ${isActive ? 'text-white' : 'text-gray-900'}`}>
                    {item.label}
                  </div>
                  <div className={`text-xs ${isActive ? 'text-white/80' : 'text-gray-500'}`}>
                    {item.description}
                  </div>
                </div>
                {isActive ? (
                  <ChevronRightIcon className="h-4 w-4 text-white" />
                ) : (
                  <ChevronLeftIcon className="h-4 w-4 text-gray-400" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Sliding Panel */}
      <div className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl border-l border-gray-200 transform transition-transform duration-300 ease-in-out z-50 ${
        activePanel ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {activePanel && (
          <div className="h-full flex flex-col">
            {/* Panel Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">
                {menuItems.find(item => item.id === activePanel)?.label}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClosePanel}
              >
                <XMarkIcon className="h-5 w-5" />
              </Button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activePanel === 'title' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Podcast Title
                    </label>
                    <Input
                      value={title}
                      onChange={(e) => onTitleChange(e.target.value)}
                      placeholder="Enter podcast title"
                      className="w-full"
                    />
                  </div>
                  <Button
                    onClick={onGenerateTitle}
                    disabled={!transcript || isGeneratingTitle}
                    variant="outline"
                    className="w-full"
                  >
                    <SparklesIcon className="h-4 w-4 mr-2" />
                    {isGeneratingTitle ? 'Generating...' : 'Generate Title'}
                  </Button>
                  <p className="text-sm text-gray-500">
                    Generate an SEO-optimized title for your podcast using AI.
                  </p>
                </div>
              )}

              {activePanel === 'summary' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Podcast Summary
                    </label>
                    <textarea
                      value={summary}
                      onChange={(e) => onSummaryChange(e.target.value)}
                      placeholder="Enter podcast summary"
                      className="w-full h-32 p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <Button
                    onClick={onGenerateSummary}
                    disabled={!transcript || isGeneratingSummary}
                    variant="outline"
                    className="w-full"
                  >
                    <SparklesIcon className="h-4 w-4 mr-2" />
                    {isGeneratingSummary ? 'Generating...' : 'Generate Summary'}
                  </Button>
                  <p className="text-sm text-gray-500">
                    Create a compelling summary that captures the essence of your podcast.
                  </p>
                </div>
              )}

              {activePanel === 'coverArt' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cover Art Prompt
                    </label>
                    <textarea
                      value={coverArtPrompt}
                      onChange={(e) => setCoverArtPrompt(e.target.value)}
                      placeholder="Describe your cover art in detail (e.g., 'Technology podcast with circuits and digital elements, modern blue and white color scheme')"
                      className="w-full h-24 p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Style
                    </label>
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
                  </div>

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
                          <div key={coverArt.id} className="relative group">
                            {coverArt.imageUrl ? (
                              <div className="relative">
                                <img
                                  src={coverArt.imageUrl}
                                  alt="Cover art"
                                  className="w-full aspect-square object-cover rounded-lg border-2 border-gray-200 cursor-pointer hover:border-primary transition-colors"
                                  onError={(e) => {
                                    console.error('Image failed to load:', coverArt.imageUrl)
                                    // Try to reload once after a delay
                                    const img = e.currentTarget
                                    if (!img.dataset.retryAttempted) {
                                      img.dataset.retryAttempted = 'true'
                                      setTimeout(() => {
                                        img.src = coverArt.imageUrl + '?retry=' + Date.now()
                                      }, 2000)
                                    }
                                  }}
                                  onClick={() => {
                                    // Open image in new tab for better viewing
                                    window.open(coverArt.imageUrl, '_blank')
                                  }}
                                />

                                {/* Overlay with download button on hover */}
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDownloadCoverArt(coverArt)
                                    }}
                                    className="opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-200 bg-white text-gray-900 p-2 rounded-full shadow-lg hover:bg-gray-100"
                                    title="Download cover art"
                                  >
                                    <ArrowDownTrayIcon className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="w-full aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                                <span className="text-gray-500 text-sm">No image</span>
                              </div>
                            )}

                            {/* Selection indicator */}
                            <button
                              onClick={() => onSelectCoverArt(coverArt.id)}
                              className={`absolute top-2 right-2 p-2 rounded-full transition-all ${
                                coverArt.isSelected
                                  ? 'bg-primary text-white shadow-lg'
                                  : 'bg-white/90 text-gray-600 border border-gray-300 hover:bg-white'
                              }`}
                            >
                              {coverArt.isSelected ? (
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <div className="h-4 w-4 border-2 border-gray-400 rounded"></div>
                              )}
                            </button>

                            {/* Processing indicator */}
                            {coverArt.id.startsWith('temp-') && (
                              <div className="absolute bottom-2 left-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                                <div className="animate-spin rounded-full h-3 w-3 border border-yellow-600 border-t-transparent"></div>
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

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-700">
                      <strong>Tips:</strong> Click on an image to view full size. Hover and click the download icon to save your cover art. Select an image by clicking the checkmark.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Overlay for mobile */}
      {activePanel && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={handleClosePanel}
        />
      )}
    </div>
  )
}