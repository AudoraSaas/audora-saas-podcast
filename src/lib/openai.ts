import OpenAI from 'openai'
import AudioChunker from './audio-chunker'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function generateTranscript(
  audioBuffer: Buffer,
  options?: { mime?: string; filename?: string }
): Promise<string> {
  console.log('🔧 OpenAI generateTranscript called with buffer size:', audioBuffer.length)
  
  // Check API key first
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY not found in environment variables')
    throw new Error('OpenAI API key is not configured')
  }
  console.log('✅ OpenAI API key found')
  
  const chunker = new AudioChunker()
  
  // Check if file needs chunking
  console.log('🔍 Checking if file needs chunking...')
  const needsChunking = await chunker.needsChunking(audioBuffer)
  console.log('📊 Needs chunking:', needsChunking)
  
  if (!needsChunking) {
     // Process single file directly - no FFmpeg needed
    console.log('📄 Processing single file directly...')
    const mime = options?.mime || 'audio/mpeg'
    // Map mime to reasonable filename extension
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
    const filename = options?.filename || defaultNameByMime[mime] || 'audio.bin'
    console.log('🧾 Using mime/filename:', mime, filename)
    try {
      console.log('🤖 Calling OpenAI transcription API...')
      const transcription = await openai.audio.transcriptions.create({
        file: new File([new Uint8Array(audioBuffer)], filename, { type: mime }),
        model: 'whisper-1',
      })
      console.log('✅ OpenAI transcription successful')
      return transcription.text
    } catch (error: any) {
      console.error('❌ OpenAI transcription error:', error)
      console.error('Error details:', {
        status: error?.status,
        message: error?.message,
        code: error?.code,
        type: error?.type
      })
      
      if (error?.status === 401) {
        throw new Error('OpenAI API key is invalid or missing')
      } else if (error?.status === 429) {
        throw new Error('OpenAI API quota exceeded or rate limit reached')
      } else if (error?.status === 413) {
        throw new Error('Audio file is too large for OpenAI API')
      } else if (error?.message?.includes('format')) {
        throw new Error('Unsupported audio file format')
      } else {
        throw new Error(`OpenAI API error: ${error?.message || 'Unknown error'}`)
      }
    }
  }
  
  // For large files, validate that ffmpeg is available for chunking
  const hasFFmpeg = await chunker.validateDependencies()
  
  if (!hasFFmpeg) {
    throw new Error('Audio file is too large (>25MB) and requires FFmpeg for chunking. Please install FFmpeg or use a smaller audio file.')
  }
  
  // Process large file with chunking
  try {
    const chunks = await chunker.chunkAudio(audioBuffer)
    const transcripts: string[] = []
    
    // Process each chunk with status updates
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      console.log(`🎯 Processing chunk ${i + 1}/${chunks.length} (${chunk.startTime.toFixed(1)}s - ${chunk.endTime.toFixed(1)}s)`)

      // Update status to show current chunk progress (this will be visible in the UI if polling)
      if (typeof window !== 'undefined' && chunks.length > 1) {
        // Note: In a real implementation, you might use WebSocket or Server-Sent Events
        // For now, the processing info will be updated after completion
        console.log(`🔄 Processing chunk ${i + 1} of ${chunks.length}...`)
      }

      try {
        const transcription = await openai.audio.transcriptions.create({
          file: new File([new Uint8Array(chunk.buffer)], `audio_chunk_${i}.mp3`, { type: 'audio/mpeg' }),
          model: 'whisper-1',
        })

        transcripts.push(transcription.text)
        console.log(`✅ Chunk ${i + 1} transcribed: ${transcription.text.length} characters`)
      } catch (error: any) {
        console.error(`❌ Error transcribing chunk ${i}:`, error)

        // For chunked processing, we can be more lenient and continue with other chunks
        if (error?.status === 401) {
          throw new Error('OpenAI API key is invalid or missing')
        } else if (error?.status === 429) {
          throw new Error('OpenAI API quota exceeded or rate limit reached')
        } else {
          console.warn(`⚠️ Chunk ${i} failed, continuing with other chunks`)
          // Continue with other chunks, use empty string for failed chunk
          transcripts.push('')
        }
      }
    }
    
    // Merge all transcripts
    const mergedTranscript = chunker.mergeTranscripts(chunks, transcripts)
    return mergedTranscript
    
  } catch (error) {
    console.error('Error in chunked transcription:', error)
    throw new Error('Failed to process audio file. Please try again or use a smaller file.')
  }
}

export async function generateTitle(transcript: string): Promise<string[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a professional podcast title generator. Generate 5 SEO-optimized, catchy titles based on the provided transcript. Return only the titles, one per line.'
      },
      {
        role: 'user',
        content: transcript
      }
    ],
    max_tokens: 200,
    temperature: 0.7,
  })

  return completion.choices[0].message.content?.split('\n').filter(t => t.trim()) || []
}

export async function generateSummary(transcript: string): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a professional podcast summary writer. Create a compelling, concise summary (2-3 paragraphs) of the podcast transcript. Focus on key insights and takeaways.'
      },
      {
        role: 'user',
        content: transcript
      }
    ],
    max_tokens: 500,
    temperature: 0.3,
  })

  return completion.choices[0].message.content || ''
}

export async function generateCoverArt(prompt: string, style: string = 'digital art', numberOfImages: number = 3): Promise<string[]> {
  const stylePrompt = `Create a podcast cover art in ${style} style: ${prompt}. The image should be professional, high-quality, and suitable for Apple Podcasts specifications (minimum 1400x1400 pixels).`

  // Generate the specified number of images
  const imagePromises = []
  for (let i = 0; i < numberOfImages; i++) {
    const variationText = i > 0 ? `, variation ${i + 1}` : ''
    imagePromises.push(
      openai.images.generate({
        model: 'dall-e-3',
        prompt: `${stylePrompt}${variationText}`,
        size: '1024x1024',
        quality: 'hd',
        n: 1,
      })
    )
  }

  const images = await Promise.all(imagePromises)
  return images.flatMap(img => img.data?.map(item => item.url!) || [])
}

export async function extractKeywords(transcript: string): Promise<string[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'Extract 5-10 key topics or keywords from this podcast transcript. Return them as a comma-separated list.'
      },
      {
        role: 'user',
        content: transcript
      }
    ],
    max_tokens: 100,
    temperature: 0.1,
  })

  const keywords = completion.choices[0].message.content || ''
  return keywords.split(',').map(k => k.trim()).filter(k => k)
}