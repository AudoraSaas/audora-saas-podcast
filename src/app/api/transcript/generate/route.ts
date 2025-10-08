import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getSignedFileUrl } from '@/lib/s3'
import { generateTranscript } from '@/lib/openai'
import { TranscriptResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { podcastId } = await request.json()

    if (!podcastId) {
      return NextResponse.json({ error: 'Podcast ID is required' }, { status: 400 })
    }

    // Get user from database
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_user_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get podcast from database
    const { data: podcast, error: podcastError } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (podcastError || !podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    if (!podcast.audio_file_key) {
      return NextResponse.json({ error: 'Audio file not found' }, { status: 400 })
    }

    // Update status to processing
    await supabaseAdmin
      .from('podcasts')
      .update({ status: 'processing' })
      .eq('id', podcastId)

    try {
      // Get signed URL for audio file
      const audioUrl = await getSignedFileUrl(podcast.audio_file_key, 3600)

      // Download audio file
      const audioResponse = await fetch(audioUrl)
      const audioBuffer = Buffer.from(await audioResponse.arrayBuffer())

      // Generate transcript using OpenAI Whisper
      const transcript = await generateTranscript(audioBuffer)

      // Update podcast with transcript
      const { error: updateError } = await supabaseAdmin
        .from('podcasts')
        .update({
          transcript,
          status: 'completed'
        })
        .eq('id', podcastId)

      if (updateError) {
        throw new Error('Failed to update podcast with transcript')
      }

      // Store in generated content history
      await supabaseAdmin
        .from('generated_content')
        .insert([
          {
            podcast_id: podcastId,
            content_type: 'transcript',
            content: transcript,
            ai_model: 'whisper-1'
          }
        ])

      const response: TranscriptResponse = {
        transcript,
        duration: 0 // You could extract this from the audio file if needed
      }

      return NextResponse.json({
        success: true,
        ...response
      })

    } catch (transcriptError) {
      console.error('Transcript generation error:', transcriptError)

      // Update status back to draft if transcript generation fails
      await supabaseAdmin
        .from('podcasts')
        .update({ status: 'draft' })
        .eq('id', podcastId)

      return NextResponse.json({
        error: 'Failed to generate transcript. Please try again.'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Transcript API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}