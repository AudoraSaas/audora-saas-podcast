import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateCoverArt, extractKeywords } from '@/lib/openai'
import { uploadFile, generateUserFileKey } from '@/lib/s3'
import { upscaleImage } from '@/lib/imageUpscaler'
import { CoverArtResponse, CoverArtGenerationOptions } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { podcastId, options }: { podcastId: string; options: CoverArtGenerationOptions } = await request.json()

    if (!podcastId || !options) {
      return NextResponse.json({ error: 'Podcast ID and options are required' }, { status: 400 })
    }

    // Get user from database
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, subscription_tier')
      .eq('clerk_user_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check generation limits for free plan
    if (user.subscription_tier === 'free') {
      // Count existing cover arts for this podcast
      const { data: existingCoverArts, error: countError } = await supabaseAdmin
        .from('cover_arts')
        .select('id')
        .eq('podcast_id', podcastId)

      if (countError) {
        console.error('Error counting cover arts:', countError)
        return NextResponse.json({ error: 'Failed to check generation limits' }, { status: 500 })
      }

      const existingCount = existingCoverArts?.length || 0
      const maxImages = 2 // Free plan limit: 2 images total (1 initial + 1 regeneration)

      if (existingCount >= maxImages) {
        return NextResponse.json({
          error: `Free plan limit reached. You can only generate ${maxImages} cover art images per podcast (1 initial + 1 regeneration). Please upgrade your plan to generate more.`,
          code: 'PLAN_LIMIT_EXCEEDED'
        }, { status: 403 })
      }

      // For free plan, always generate only 1 image
      options.numberOfImages = 1
    }

    // Verify podcast ownership and get transcript
    const { data: podcast } = await supabaseAdmin
      .from('podcasts')
      .select('id, transcript')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (!podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    try {
      // Generate cover art URLs using OpenAI DALL-E
      console.log('Generating cover art with options:', options)
      const imageUrls = await generateCoverArt(options.prompt, options.style, options.numberOfImages)

      const uploadedImages = []

      // Upload each generated image to S3
      for (let i = 0; i < imageUrls.length; i++) {
        const imageUrl = imageUrls[i]
        console.log(`Processing image ${i + 1}/${imageUrls.length}:`, imageUrl)

        // Download image from OpenAI
        const imageResponse = await fetch(imageUrl)
        if (!imageResponse.ok) {
          throw new Error(`Failed to download image from OpenAI: ${imageResponse.statusText}`)
        }
        const originalImageBuffer = Buffer.from(await imageResponse.arrayBuffer())
        console.log(`Downloaded image ${i + 1}, size: ${originalImageBuffer.length} bytes`)

        // Upscale image to meet Apple Podcasts specifications (1400x1400px minimum)
        const upscaledBuffer = await upscaleImage(originalImageBuffer, 1400, 1400)
        console.log(`Upscaled image ${i + 1}, size: ${upscaledBuffer.length} bytes`)

        // Upload to S3
        const imageKey = generateUserFileKey(user.id, 'images', `${podcastId}-cover-${i + 1}-1400px.png`)
        console.log(`Uploading image ${i + 1} to S3 with key:`, imageKey)
        const uploadedUrl = await uploadFile(imageKey, upscaledBuffer, 'image/png')
        console.log(`Successfully uploaded image ${i + 1} to:`, uploadedUrl.url)

        // Save to database
        console.log(`Saving image ${i + 1} to database...`)
        const { data: coverArt, error: dbError } = await supabaseAdmin
          .from('cover_arts')
          .insert([
            {
              podcast_id: podcastId,
              image_url: uploadedUrl.url,
              image_key: imageKey,
              prompt: options.prompt,
              style: options.style,
              is_selected: false
            }
          ])
          .select()
          .single()

        if (dbError) {
          console.error(`Database error for image ${i + 1}:`, dbError)
          throw new Error(`Failed to save cover art to database: ${dbError.message}`)
        }

        if (coverArt) {
          console.log(`Successfully saved image ${i + 1} with ID:`, coverArt.id)
          uploadedImages.push({
            url: uploadedUrl.url,
            key: imageKey,
            prompt: options.prompt,
            style: options.style
          })
        } else {
          console.error(`Failed to save image ${i + 1} to database`)
        }
      }

      const response: CoverArtResponse = {
        images: uploadedImages
      }

      console.log('Cover art generation successful:', uploadedImages.length, 'images')

      return NextResponse.json({
        success: true,
        images: uploadedImages
      })

    } catch (generationError) {
      console.error('Cover art generation error:', generationError)
      return NextResponse.json({
        error: 'Failed to generate cover art. Please try again.'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Cover art API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}