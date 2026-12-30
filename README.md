# n8n-nodes-speakeasy

[n8n](https://n8n.io/) community node for the [SpeakEasy](https://www.tryspeakeasy.io) Speech-to-Text & Text-to-Speech API.

Maintained by [SIÁN Agency](https://sian-agency.online/).

## Operations

### Transcribe (Speech-to-Text)

Convert audio to text. Supports file upload or URL input.

- **Input**: Binary audio file or URL
- **Formats**: mp3, wav, flac, aac, opus, ogg, m4a, mp4, webm
- **Output**: JSON, verbose JSON (with segments/timestamps), plain text, SRT, or VTT
- **Options**: Language hint, speaker diarization, word timestamps, translation to English

### Synthesize (Text-to-Speech)

Convert text to audio. Returns a binary audio file.

- **Input**: Text string (up to 4,096 characters)
- **Voices**: 40+ voices across English, French, Spanish, Japanese, Chinese, Hindi, Italian, Portuguese
- **Output**: Binary audio in mp3, wav, flac, aac, ogg, or opus
- **Options**: Speed control (0.5x-2.0x), model selection

## Credentials

1. Sign up at [tryspeakeasy.io](https://www.tryspeakeasy.io)
2. [Create a SpeakEasy API key](https://www.tryspeakeasy.io/dashboard/api-keys)
3. In n8n, add a **SpeakEasy API** credential with your API key

## Installation

### In n8n

Go to **Settings > Community Nodes > Install** and enter:

```
n8n-nodes-speakeasy
```

### Docker

```bash
cd /path/to/n8n
npm install n8n-nodes-speakeasy
```

## Example Workflows

### Turn an audio URL into SRT subtitles

[Download the example workflow](examples/audio-to-srt.json) and choose **Import from File** in n8n. After installing the community node, open **Create SRT subtitles**, select your SpeakEasy credential and replace the example URL with a direct link to audio you can share with SpeakEasy.

Run the workflow manually. The output field `text` contains the subtitle cues and timestamps. Switch **Response Format** to **VTT** for browser captions. The example contains no saved credentials.

### Transcribe an uploaded file

1. **Webhook** node receives an audio file
2. **SpeakEasy** node (Transcribe) converts it to text
3. **Set** node formats the output

### Generate speech from text

1. **Manual Trigger** or upstream node provides text
2. **SpeakEasy** node (Synthesize) generates audio
3. **Write Binary File** saves the mp3

## Links

- [SpeakEasy API Docs](https://www.tryspeakeasy.io/docs)
- [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/)

## License

MIT
