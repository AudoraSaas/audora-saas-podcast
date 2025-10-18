# FFmpeg Installation Guide

FFmpeg is required for processing audio files larger than 25MB. This guide will help you install FFmpeg on Windows.

## Why FFmpeg is Needed

- **Small Audio Files (<25MB)**: Processed directly through OpenAI Whisper API - no FFmpeg required
- **Large Audio Files (>25MB)**: Automatically chunked into smaller segments using FFmpeg
- **Maximum Duration**: Up to 60 minutes supported with FFmpeg

## Installation Options

### Option 1: Using Chocolatey (Recommended)

1. Install Chocolatey if you haven't already:
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. Install FFmpeg:
   ```powershell
   choco install ffmpeg
   ```

3. Restart your terminal and verify installation:
   ```powershell
   ffmpeg -version
   ffprobe -version
   ```

### Option 2: Manual Installation

1. Download FFmpeg from the official website:
   - Go to https://ffmpeg.org/download.html
   - Click on "Windows" and select "Windows builds by BtbN"
   - Download the latest release (ffmpeg-master-latest-win64-gpl.zip)

2. Extract the downloaded file to a folder (e.g., `C:\ffmpeg`)

3. Add FFmpeg to your system PATH:
   - Open System Properties → Advanced → Environment Variables
   - Under "System Variables", find and select "Path", then click "Edit"
   - Click "New" and add the path to FFmpeg bin folder (e.g., `C:\ffmpeg\bin`)
   - Click "OK" to save changes

4. Restart your terminal and verify installation:
   ```cmd
   ffmpeg -version
   ffprobe -version
   ```

### Option 3: Using Winget

1. Install using Windows Package Manager:
   ```powershell
   winget install ffmpeg
   ```

2. Restart your terminal and verify installation:
   ```powershell
   ffmpeg -version
   ffprobe -version
   ```

## Verification

After installation, you can verify FFmpeg is working by running:

```bash
ffmpeg -version
ffprobe -version
```

Both commands should return version information without errors.

## Troubleshooting

### "ffmpeg is not recognized as an internal or external command"

This means FFmpeg is not in your system PATH. Try:

1. Restart your terminal/command prompt
2. Restart your development server (`npm run dev`)
3. If still not working, verify the PATH installation steps above

### Permission Issues

If you encounter permission issues:

1. Run your terminal as Administrator
2. Try the installation commands again

## Features Enabled with FFmpeg

Once FFmpeg is installed, you can:

- ✅ Process audio files up to 60 minutes
- ✅ Automatic chunking for large files (>25MB)
- ✅ Accurate duration detection
- ✅ Progress tracking for chunked processing
- ✅ Context preservation between chunks

## Without FFmpeg

If FFmpeg is not installed:

- ✅ Audio files under 25MB work normally
- ❌ Large files (>25MB) will show an error message
- ⚠️ Duration estimation based on file size (less accurate)

## Development Notes

The application automatically detects FFmpeg availability and:
- Uses direct processing for small files (no FFmpeg needed)
- Falls back to file size estimation for duration if FFmpeg is unavailable
- Shows clear error messages for large files when FFmpeg is missing