import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateSummary } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { podcastId, transcript } = await request.json()

    if (!podcastId || !transcript) {
      return NextResponse.json({ error: 'Podcast ID and transcript are required' }, { status: 400 })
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

    // Verify podcast ownership
    const { data: podcast } = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (!podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    // Generate summary using OpenAI
    const summary = await generateSummary(transcript)

    // Update podcast with summary
    const { error: updateError } = await supabaseAdmin
      .from('podcasts')
      .update({ summary })
      .eq('id', podcastId)

    if (updateError) {
      return NextResponse.json({ error: 'Failed to update podcast' }, { status: 500 })
    }

    // Store in generated content history
    await supabaseAdmin
      .from('generated_content')
      .insert([
        {
          podcast_id: podcastId,
          content_type: 'summary',
          content: summary,
          ai_model: 'gpt-4'
        }
      ])

    return NextResponse.json({
      success: true,
      summary
    })

  } catch (error) {
    console.error('Summary generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}