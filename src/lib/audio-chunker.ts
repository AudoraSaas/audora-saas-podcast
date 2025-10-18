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
        
        // Use ffprobe to get duration
        const { stdout } = await execAsync(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${tempFile}"`)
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
   * Splits audio buffer into chunks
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
    
    // Calculate number of chunks needed
    const numChunks = Math.ceil(duration / chunkDuration)
    const chunks: AudioChunk[] = []
    
    const tempDir = os.tmpdir()
    const inputFile = path.join(tempDir, `input_${Date.now()}.mp3`)
    
    try {
      await fs.writeFile(inputFile, audioBuffer)
      
      for (let i = 0; i < numChunks; i++) {
        const startTime = Math.max(0, i * chunkDuration - (i > 0 ? overlap : 0))
        const endTime = Math.min(duration, (i + 1) * chunkDuration)
        const actualDuration = endTime - startTime
        
        const outputFile = path.join(tempDir, `chunk_${i}_${Date.now()}.mp3`)
        
        try {
          // Use ffmpeg to extract chunk with high quality settings for transcription
          await execAsync(
            `ffmpeg -i "${inputFile}" -ss ${startTime} -t ${actualDuration} -acodec libmp3lame -ab 128k -ar 16000 -ac 1 "${outputFile}"`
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
   * Merges transcripts from multiple chunks, handling overlaps
   */
  mergeTranscripts(chunks: AudioChunk[], transcripts: string[]): string {
    if (chunks.length === 1) {
      return transcripts[0] || ''
    }

    let mergedTranscript = ''
    const overlap = this.options.overlapSeconds!
    
    for (let i = 0; i < transcripts.length; i++) {
      const transcript = transcripts[i] || ''
      
      if (i === 0) {
        // First chunk - use entire transcript
        mergedTranscript = transcript
      } else {
        // Subsequent chunks - try to remove overlap
        const words = transcript.split(' ')
        
        // Estimate words to remove based on overlap (rough calculation)
        const wordsPerSecond = 2.5 // Average speaking rate
        const overlapWords = Math.floor(overlap * wordsPerSecond)
        
        // Remove estimated overlap words from beginning
        const cleanedTranscript = words.slice(overlapWords).join(' ')
        
        // Add space if needed
        if (mergedTranscript && cleanedTranscript) {
          mergedTranscript += ' ' + cleanedTranscript
        } else if (cleanedTranscript) {
          mergedTranscript += cleanedTranscript
        }
      }
    }
    
    return mergedTranscript.trim()
  }

  /**
   * Validates that ffmpeg is available
   */
  async validateDependencies(): Promise<boolean> {
    try {
      await execAsync('ffmpeg -version')
      await execAsync('ffprobe -version')
      return true
    } catch (error) {
      console.error('FFmpeg not found. Please install FFmpeg to use audio chunking.')
      return false
    }
  }
}

export default AudioChunker