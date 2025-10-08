'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MicrophoneIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline'

export default function NewPodcastPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input changed')
    const selectedFile = e.target.files?.[0]
    console.log('Selected file:', selectedFile?.name, selectedFile?.type, selectedFile?.size)

    if (selectedFile) {
      // Validate file type
      const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/mp3', 'audio/ogg']
      if (!allowedTypes.includes(selectedFile.type)) {
        console.log('Invalid file type:', selectedFile.type)
        alert('Please select an audio file (MP3, WAV, M4A, or OGG)')
        return
      }

      // Validate file size (max 100MB)
      const maxSize = 100 * 1024 * 1024 // 100MB
      if (selectedFile.size > maxSize) {
        console.log('File too large:', selectedFile.size)
        alert('File size must be less than 100MB')
        return
      }

      console.log('File validation passed, setting file state')
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    console.log('Upload button clicked', { file: file?.name, title: title.trim() })

    if (!file || !title.trim()) {
      console.log('Validation failed:', { hasFile: !!file, hasTitle: !!title.trim() })
      alert('Please provide a title and select an audio file')
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      console.log('Starting upload...')
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title)

      console.log('Sending request to /api/upload/audio')
      const response = await fetch('/api/upload/audio', {
        method: 'POST',
        body: formData,
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('Upload failed:', errorData)
        throw new Error(errorData.error || `Upload failed with status ${response.status}`)
      }

      const result = await response.json()
      console.log('Upload result:', result)

      if (result.success) {
        console.log('Redirecting to editor:', result.podcastId)
        // Redirect to editor with the new podcast
        router.push(`/dashboard/editor/${result.podcastId}`)
      } else {
        throw new Error(result.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert(`Failed to upload audio: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`)
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Podcast</h1>
          <p className="text-gray-600 mt-2">Upload your audio and start creating content</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Podcast Details</CardTitle>
                <CardDescription>
                  Provide basic information about your podcast episode
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Episode Title
                  </label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="Enter episode title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Audio File
                  </label>
                  <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                    <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <div className="space-y-2">
                      <p className="text-gray-600">
                        {file ? file.name : 'Click to upload or drag and drop'}
                      </p>
                      <p className="text-sm text-gray-500">
                        MP3, WAV, M4A, OGG up to 100MB
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={isUploading}
                    />
                  </div>
                </div>

                {isUploading && (
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleUpload}
                  disabled={!file || !title.trim() || isUploading}
                  className="w-full"
                >
                  {isUploading ? 'Uploading...' : 'Upload and Create Podcast'}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>What's Next?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                        1
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium">Upload Audio</h4>
                      <p className="text-sm text-gray-600">Select your audio file to get started</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-medium">
                        2
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-400">Generate Transcript</h4>
                      <p className="text-sm text-gray-400">AI will transcribe your audio automatically</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-medium">
                        3
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-400">Create Content</h4>
                      <p className="text-sm text-gray-400">Generate titles, summaries, and cover art</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-medium">
                        4
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-400">Publish</h4>
                      <p className="text-sm text-gray-400">Download your podcast assets</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}