import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import os from 'os'

const execAsync = promisify(exec)

export interface AudioChunk {
  buffer: Buffer
  startTime: number
  endTime: number
  chunkIndex: number
}

export interface ChunkingOptions {
  maxSizeBytes?: number
  chunkDurationSeconds?: number
  overlapSeconds?: number
}

/**
 * Splits audio file into smaller chunks for processing with OpenAI Whisper API
 * Handles files up to 60 minutes by creating chunks under 25MB limit
 */
export class AudioChunker {
  private readonly defaultOptions: Required<ChunkingOptions> = {
    maxSizeBytes: 24 * 1024 * 1024, // 24MB to stay under 25MB limit
    chunkDurationSeconds: 600, // 10 minutes per chunk
    overlapSeconds: 5 // 5 seconds overlap to maintain context
  }

  private dependenciesValidated = false
  private ffmpegAvailable = false
  private workingFFmpegPath?: string
  private workingFFprobePath?: string

  constructor(private options: ChunkingOptions = {}) {
    this.options = { ...this.defaultOptions, ...options }
  }

  /**
   * Checks if audio file needs chunking based on size
   */
  async needsChunking(audioBuffer: Buffer): Promise<boolean> {
    return audioBuffer.length > this.options.maxSizeBytes!
  }

  /**
   * Gets audio duration using ffprobe (if available) or estimates based on file size
   */
  async getAudioDuration(audioBuffer: Buffer): Promise<number> {
    // First try to use ffprobe if available
    if (await this.validateDependencies()) {
      const tempDir = os.tmpdir()
      const tempFile = path.join(tempDir, `temp_audio_${Date.now()}.mp3`)

      try {
        // Write buffer to temporary file
        await fs.writeFile(tempFile, audioBuffer)

        // Use working ffprobe path to get duration
        const ffprobePath = this.workingFFprobePath || 'ffprobe'
        const { stdout } = await execAsync(`"${ffprobePath}" -v quiet -show_entries format=duration -of csv=p=0 "${tempFile}"`)
        const duration = parseFloat(stdout.trim())

        if (isNaN(duration)) {
          throw new Error('Invalid duration returned from ffprobe')
        }

        return duration
      } catch (error) {
        console.error('FFprobe error:', error)
        // Fall back to estimation
      } finally {
        // Clean up temporary file
        try {
          await fs.unlink(tempFile)
        } catch (cleanupError) {
          console.warn('Failed to cleanup temp file:', cleanupError)
        }
      }
    }

    // Fallback: Estimate duration based on file size
    // Rough estimation: MP3 at 128kbps = ~16KB per second
    const estimatedDuration = audioBuffer.length / (16 * 1024)
    console.warn(`FFmpeg not available, estimating duration: ${Math.round(estimatedDuration)} seconds`)
    return estimatedDuration
  }

  /**
   * Splits audio buffer into chunks with improved duration handling
   */
  async chunkAudio(audioBuffer: Buffer): Promise<AudioChunk[]> {
    const needsChunking = await this.needsChunking(audioBuffer)

    if (!needsChunking) {
      return [{
        buffer: audioBuffer,
        startTime: 0,
        endTime: await this.getAudioDuration(audioBuffer),
        chunkIndex: 0
      }]
    }

    const duration = await this.getAudioDuration(audioBuffer)
    const chunkDuration = this.options.chunkDurationSeconds!
    const overlap = this.options.overlapSeconds!

    // Calculate number of chunks needed with better handling
    const effectiveChunkDuration = chunkDuration - overlap
    const numChunks = Math.ceil((duration - overlap) / effectiveChunkDuration)

    console.log(`🎯 Chunking ${Math.round(duration)}s audio into ${numChunks} chunks (${chunkDuration}s each, ${overlap}s overlap)`)

    const chunks: AudioChunk[] = []

    const tempDir = os.tmpdir()
    const inputFile = path.join(tempDir, `input_${Date.now()}.mp3`)

    try {
      await fs.writeFile(inputFile, audioBuffer)

      for (let i = 0; i < numChunks; i++) {
        const startTime = i * effectiveChunkDuration
        const endTime = Math.min(duration, startTime + chunkDuration)
        const actualDuration = endTime - startTime

        console.log(`📦 Creating chunk ${i + 1}/${numChunks}: ${startTime.toFixed(1)}s - ${endTime.toFixed(1)}s (${actualDuration.toFixed(1)}s)`)

        const outputFile = path.join(tempDir, `chunk_${i}_${Date.now()}.mp3`)

        try {
          // Use working ffmpeg path to extract chunk with high quality settings for transcription
          const ffmpegPath = this.workingFFmpegPath || 'ffmpeg'
          await execAsync(
            `"${ffmpegPath}" -i "${inputFile}" -ss ${startTime} -t ${actualDuration} -acodec libmp3lame -ab 128k -ar 16000 -ac 1 "${outputFile}"`
          )

          const chunkBuffer = await fs.readFile(outputFile)

          chunks.push({
            buffer: chunkBuffer,
            startTime,
            endTime,
            chunkIndex: i
          })

          await fs.unlink(outputFile)
        } catch (error) {
          console.error(`Error creating chunk ${i}:`, error)
          throw new Error(`Failed to create audio chunk ${i}`)
        }
      }

      console.log(`✅ Created ${chunks.length} chunks covering ${Math.round(duration)}s total duration`)
      return chunks
    } finally {
      try {
        await fs.unlink(inputFile)
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  }

  /**
   * Merges transcripts from multiple chunks with intelligent overlap handling
   */
  mergeTranscripts(chunks: AudioChunk[], transcripts: string[]): string {
    if (chunks.length === 1) {
      return transcripts[0] || ''
    }

    console.log(`🔗 Merging ${transcripts.length} transcripts with intelligent overlap handling`)
    let mergedTranscript = ''
    const overlap = this.options.overlapSeconds!

    for (let i = 0; i < transcripts.length; i++) {
      const transcript = transcripts[i] || ''

      if (!transcript.trim()) {
        console.log(`⚠️ Chunk ${i} transcript is empty, skipping`)
        continue
      }

      if (i === 0) {
        // First chunk - use entire transcript
        mergedTranscript = transcript
        console.log(`✅ Added first chunk transcript: ${transcript.length} characters`)
      } else {
        // Subsequent chunks - intelligent overlap removal
        const cleanedTranscript = this.removeOverlapIntelligently(mergedTranscript, transcript, overlap)

        if (cleanedTranscript.trim()) {
          // Add space if needed
          if (mergedTranscript && cleanedTranscript) {
            mergedTranscript += ' ' + cleanedTranscript
          } else if (cleanedTranscript) {
            mergedTranscript += cleanedTranscript
          }
          console.log(`✅ Added chunk ${i} transcript: ${cleanedTranscript.length} characters (after overlap removal)`)
        } else {
          console.log(`⚠️ Chunk ${i} transcript appears to be all overlap content, skipping`)
        }
      }
    }

    console.log(`📄 Final merged transcript: ${mergedTranscript.length} characters`)
    return mergedTranscript.trim()
  }

  /**
   * Intelligently removes overlap content between two transcript segments
   */
  private removeOverlapIntelligently(previousText: string, currentText: string, overlapSeconds: number): string {
    // Split both texts into sentences for better overlap detection
    const previousSentences = this.splitIntoSentences(previousText)
    const currentSentences = this.splitIntoSentences(currentText)

    if (previousSentences.length === 0 || currentSentences.length === 0) {
      return currentText
    }

    // Estimate how many sentences might be in the overlap
    const wordsPerSecond = 2.5
    const averageWordsPerSentence = 15
    const overlapSentences = Math.ceil((overlapSeconds * wordsPerSecond) / averageWordsPerSentence)

    // Take the last few sentences from previous text
    const recentPreviousSentences = previousSentences.slice(-Math.max(2, overlapSentences))

    // Find the best matching overlap point
    let bestMatchIndex = 0
    let bestMatchScore = 0

    for (let i = 0; i < Math.min(currentSentences.length, overlapSentences * 2); i++) {
      const currentSegment = currentSentences.slice(0, i + 1).join(' ').toLowerCase()
      let matchScore = 0

      for (const prevSentence of recentPreviousSentences) {
        const prevSentenceLower = prevSentence.toLowerCase()

        // Calculate similarity score
        const similarity = this.calculateSimilarity(prevSentenceLower, currentSegment)
        if (similarity > 0.6) { // 60% similarity threshold
          matchScore += similarity
        }
      }

      if (matchScore > bestMatchScore) {
        bestMatchScore = matchScore
        bestMatchIndex = i + 1
      }
    }

    // If we found a good overlap, remove it
    if (bestMatchIndex > 0 && bestMatchScore > 1.0) {
      console.log(`🔍 Found overlap: removing ${bestMatchIndex} sentences from chunk start`)
      return currentSentences.slice(bestMatchIndex).join(' ')
    }

    // Fallback: simple word-based overlap removal
    const words = currentText.split(' ')
    const overlapWords = Math.floor(overlapSeconds * wordsPerSecond)
    const fallbackResult = words.slice(overlapWords).join(' ')

    console.log(`🔍 Using fallback overlap removal: removing ${overlapWords} words`)
    return fallbackResult
  }

  /**
   * Splits text into sentences while preserving punctuation
   */
  private splitIntoSentences(text: string): string[] {
    return text.match(/[^.!?]+[.!?]+/g) || [text]
  }

  /**
   * Calculates similarity between two text strings
   */
  private calculateSimilarity(str1: string, str2: string): number {
    const words1 = str1.split(' ').filter(w => w.length > 2)
    const words2 = str2.split(' ').filter(w => w.length > 2)

    if (words1.length === 0 || words2.length === 0) return 0

    const intersection = words1.filter(word => words2.includes(word))
    const union = Array.from(new Set([...words1, ...words2]))

    return intersection.length / union.length
  }

  /**
   * Gets the correct FFmpeg executable path for the current platform
   */
  private getFFmpegPath(): string {
    if (os.platform() === 'win32') {
      // Try to find FFmpeg in Windows-specific locations
      const possiblePaths = [
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files (x86)\\ffmpeg\\bin\\ffmpeg.exe',
        'ffmpeg' // fallback to PATH
      ]
      return possiblePaths[0] // Return first possibility, will be validated in validateDependencies
    }
    return 'ffmpeg' // Linux/Mac - use PATH
  }

  /**
   * Gets the correct FFprobe executable path for the current platform
   */
  private getFFprobePath(): string {
    if (os.platform() === 'win32') {
      const possiblePaths = [
        'C:\\ffmpeg\\bin\\ffprobe.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffprobe.exe',
        'C:\\Program Files (x86)\\ffmpeg\\bin\\ffprobe.exe',
        'ffprobe' // fallback to PATH
      ]
      return possiblePaths[0] // Return first possibility, will be validated in validateDependencies
    }
    return 'ffprobe' // Linux/Mac - use PATH
  }

  /**
   * Validates that ffmpeg is available (cached for performance)
   */
  async validateDependencies(): Promise<boolean> {
    // Return cached result if already validated
    if (this.dependenciesValidated) {
      return this.ffmpegAvailable
    }

    const ffmpegPaths = os.platform() === 'win32'
      ? [
          'ffmpeg', // PATH first
          'C:\\ffmpeg\\bin\\ffmpeg.exe',
          'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
          'C:\\Program Files (x86)\\ffmpeg\\bin\\ffmpeg.exe'
        ]
      : ['ffmpeg', 'avconv'] // Linux/Mac with avconv fallback

    const ffprobePaths = os.platform() === 'win32'
      ? [
          'ffprobe', // PATH first
          'C:\\ffmpeg\\bin\\ffprobe.exe',
          'C:\\Program Files\\ffmpeg\\bin\\ffprobe.exe',
          'C:\\Program Files (x86)\\ffmpeg\\bin\\ffprobe.exe'
        ]
      : ['ffprobe', 'avprobe'] // Linux/Mac with avprobe fallback

    for (const ffmpegPath of ffmpegPaths) {
      try {
        await execAsync(`"${ffmpegPath}" -version`)
        // Store working path for later use
        this.workingFFmpegPath = ffmpegPath

        // Find corresponding ffprobe
        const ffprobeIndex = ffmpegPaths.indexOf(ffmpegPath)
        const ffprobePath = ffprobePaths[ffprobeIndex]

        if (ffprobePath) {
          await execAsync(`"${ffprobePath}" -version`)
          this.workingFFprobePath = ffprobePath
          this.dependenciesValidated = true
          this.ffmpegAvailable = true
          console.log(`✅ FFmpeg found at: ${ffmpegPath}`)
          return true
        }
      } catch (error) {
        continue
      }
    }

    this.dependenciesValidated = true
    this.ffmpegAvailable = false
    console.error('FFmpeg not found. Please install FFmpeg to use audio chunking.')
    if (os.platform() === 'win32') {
      console.error('Expected locations: C:\\ffmpeg\\bin\\ffmpeg.exe or add to PATH')
    }
    return false
  }
}

export default AudioChunker