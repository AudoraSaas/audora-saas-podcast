import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getSignedFileUrl } from '@/lib/s3'
import { generateTranscript } from '@/lib/openai'
import { TranscriptResponse } from '@/types'
import AudioChunker from '@/lib/audio-chunker'

export async function POST(request: NextRequest) {
  console.log('🎙️ Starting transcript generation...')
  try {
    const { userId } = getAuth(request)
    console.log('👤 User ID:', userId)

    if (!userId) {
      console.log('❌ No user ID found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { podcastId } = await request.json()
    console.log('📻 Podcast ID:', podcastId)

    if (!podcastId) {
      console.log('❌ No podcast ID provided')
      return NextResponse.json({ error: 'Podcast ID is required' }, { status: 400 })
    }

    // Get user from database
    console.log('🔍 Looking up user in database...')
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_user_id', userId)
      .single()

    if (!user) {
      console.log('❌ User not found in database')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    console.log('✅ User found:', user.id)

    // Get podcast from database
    console.log('🔍 Looking up podcast in database...')
    const { data: podcast, error: podcastError } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (podcastError || !podcast) {
      console.log('❌ Podcast not found:', podcastError)
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }
    console.log('✅ Podcast found:', podcast.title, 'Audio key:', podcast.audio_file_key)

    if (!podcast.audio_file_key) {
      console.log('❌ No audio file key found')
      return NextResponse.json({ error: 'Audio file not found' }, { status: 400 })
    }

    // Update status to processing
    await supabaseAdmin
      .from('podcasts')
      .update({ status: 'processing' })
      .eq('id', podcastId)

    try {
      // Update status to show downloading progress
      await supabaseAdmin
        .from('podcasts')
        .update({ processing_info: 'Downloading audio file...' })
        .eq('id', podcastId)

      // Get signed URL for audio file
      console.log('🔗 Getting signed URL for audio file...')
      const audioUrl = await getSignedFileUrl(podcast.audio_file_key, 3600)
      console.log('✅ Signed URL obtained')

      // Download audio file
      console.log('⬇️ Downloading audio file...')
      const audioResponse = await fetch(audioUrl)
      if (!audioResponse.ok) {
        console.error('❌ Failed to download audio from S3. Status:', audioResponse.status)
        return NextResponse.json({ error: 'Failed to download audio file' }, { status: 502 })
      }
      const contentType = audioResponse.headers.get('content-type') || 'audio/mpeg'
      console.log('🧾 Audio content-type:', contentType)
      const audioBuffer = Buffer.from(await audioResponse.arrayBuffer())
      console.log('✅ Audio file downloaded, size:', audioBuffer.length, 'bytes')

      // Check audio file size and estimate processing time
      console.log('🔍 Checking if audio needs chunking...')
      await supabaseAdmin
        .from('podcasts')
        .update({ processing_info: 'Analyzing audio file...' })
        .eq('id', podcastId)

      const chunker = new AudioChunker()
      const needsChunking = await chunker.needsChunking(audioBuffer)
      console.log('📊 Needs chunking:', needsChunking)
      let duration = 0

      try {
        duration = await chunker.getAudioDuration(audioBuffer)
        console.log(`🎵 Audio duration: ${Math.round(duration / 60)} minutes`)

        // Validate duration limit (60 minutes = 3600 seconds)
        if (duration > 3600) {
          return NextResponse.json({
            error: 'Audio file is too long. Maximum duration is 60 minutes.'
          }, { status: 400 })
        }
      } catch (error) {
        console.warn('Could not get audio duration:', error)
        // For files that need chunking, we need FFmpeg
        if (needsChunking) {
          return NextResponse.json({
            error: 'Audio file is too large and requires FFmpeg for processing. Please install FFmpeg or use a smaller audio file (under 25MB).'
          }, { status: 400 })
        }
        // For small files, we can proceed without duration info
        duration = 0
      }

      // Update status with additional info for chunked processing
      let processingInfoSupported = true
      const statusUpdate = needsChunking
        ? { status: 'processing', processing_info: `Processing large audio file (${Math.round(duration / 60)} minutes) in chunks...` }
        : { status: 'processing', processing_info: 'Processing audio file...' }
      
      const { error: statusUpdateError } = await supabaseAdmin
        .from('podcasts')
        .update(statusUpdate)
        .eq('id', podcastId)
      
      if (statusUpdateError) {
        console.warn('⚠️ Status update failed, retrying without processing_info:', statusUpdateError?.message)
        processingInfoSupported = false
        // Retry without processing_info
        const { error: retryError } = await supabaseAdmin
          .from('podcasts')
          .update({ status: 'processing' })
          .eq('id', podcastId)
        if (retryError) {
          console.error('❌ Status update retry failed:', retryError?.message)
        }
      }

      // Generate transcript using OpenAI Whisper (with chunking support)
      console.log('🤖 Starting OpenAI transcript generation...')
      // Map content type to a reasonable filename extension
      const defaultNameByMime: Record<string, string> = {
        'audio/mpeg': 'audio.mp3',
        'audio/mp3': 'audio.mp3',
        'audio/wav': 'audio.wav',
        'audio/x-wav': 'audio.wav',
        'audio/webm': 'audio.webm',
        'audio/mp4': 'audio.m4a',
        'audio/x-m4a': 'audio.m4a',
        'audio/aac': 'audio.aac',
        'audio/ogg': 'audio.ogg',
      }
      const filename = defaultNameByMime[contentType] || 'audio.bin'
      const transcript = await generateTranscript(audioBuffer, { mime: contentType, filename })
      console.log('✅ Transcript generated successfully, length:', transcript.length, 'characters')

      // Update podcast with transcript
      const updatePayload: Record<string, any> = {
        transcript,
        status: 'completed',
        duration: Math.round(duration)
      }
      if (processingInfoSupported) {
        updatePayload.processing_info = null
      }
      let { error: updateError } = await supabaseAdmin
        .from('podcasts')
        .update(updatePayload)
        .eq('id', podcastId)

      if (updateError) {
        console.error('❌ Supabase update error:', updateError?.message)
        // Retry without duration if column is missing
        const msg = updateError?.message || ''
        if (msg.includes('duration') || msg.includes('column') && msg.includes('duration')) {
          console.warn('⚠️ Retrying update without duration column')
          const retryPayload: Record<string, any> = {
            transcript,
            status: 'completed'
          }
          if (processingInfoSupported) {
            retryPayload.processing_info = null
          }
          const { error: retryUpdateError } = await supabaseAdmin
            .from('podcasts')
            .update(retryPayload)
            .eq('id', podcastId)
          if (!retryUpdateError) {
            updateError = null
          } else {
            console.error('❌ Supabase update retry error:', retryUpdateError?.message)
            throw new Error(`Failed to update podcast with transcript: ${retryUpdateError?.message || 'unknown database error'}`)
          }
        } else {
          throw new Error(`Failed to update podcast with transcript: ${msg || 'unknown database error'}`)
        }
      }

      // Store in generated content history
      await supabaseAdmin
        .from('generated_content')
        .insert([
          {
            podcast_id: podcastId,
            content_type: 'transcript',
            content: transcript,
            ai_model: 'whisper-1',
            metadata: {
              duration: Math.round(duration),
              chunked: needsChunking,
              file_size: audioBuffer.length
            }
          }
        ])

      const response: TranscriptResponse = {
        transcript,
        duration: Math.round(duration)
      }

      return NextResponse.json({
        success: true,
        message: needsChunking 
          ? `Successfully transcribed ${Math.round(duration / 60)} minute audio file using advanced chunking.`
          : 'Transcript generated successfully.',
        ...response
      })

    } catch (transcriptError) {
      console.error('Transcript generation error:', transcriptError)

      // Update status back to draft if transcript generation fails
      await supabaseAdmin
        .from('podcasts')
        .update({ status: 'draft' })
        .eq('id', podcastId)

      // Provide specific error messages based on error type
      let errorMessage = 'Failed to generate transcript. Please try again.'
      
      if (transcriptError instanceof Error) {
        if (transcriptError.message.includes('API key')) {
          errorMessage = 'OpenAI API key is invalid or missing. Please check your configuration.'
        } else if (transcriptError.message.includes('quota')) {
          errorMessage = 'OpenAI API quota exceeded. Please check your usage limits.'
        } else if (transcriptError.message.includes('FFmpeg')) {
          errorMessage = transcriptError.message
        } else if (transcriptError.message.includes('file format')) {
          errorMessage = 'Unsupported audio file format. Please use MP3, WAV, or M4A files.'
        } else if (transcriptError.message.includes('too large')) {
          errorMessage = 'Audio file is too large. Please use a file smaller than 25MB or install FFmpeg for chunking.'
        } else {
          errorMessage = `Transcript generation failed: ${transcriptError.message}`
        }
      }

      // Map to appropriate HTTP status
      let status = 500
      if (errorMessage.includes('invalid or missing')) status = 401
      else if (errorMessage.includes('quota')) status = 429
      else if (errorMessage.includes('too large')) status = 413
      else if (errorMessage.includes('Unsupported audio file format')) status = 400
      else if (errorMessage.includes('FFmpeg')) status = 400

      return NextResponse.json({ error: errorMessage }, { status })
    }

  } catch (error) {
    console.error('Transcript API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}