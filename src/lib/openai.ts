import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function generateTranscript(audioBuffer: Buffer): Promise<string> {
  const transcription = await openai.audio.transcriptions.create({
    file: new File([new Uint8Array(audioBuffer)], 'audio.mp3', { type: 'audio/mpeg' }),
    model: 'whisper-1',
  })

  return transcription.text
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