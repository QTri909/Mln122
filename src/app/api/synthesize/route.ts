import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, elevenLabsKey, voiceId, speechRate } = body;

    if (!text || !voiceId) {
      return new NextResponse('Missing required parameters: text or voiceId', { status: 400 });
    }

    // 1. Construct the API Key Pool
    const keysPool: string[] = [];
    
    // Add client-passed keys (could be comma-separated)
    if (elevenLabsKey) {
      elevenLabsKey.split(',').forEach((k: string) => {
        const trimmed = k.trim();
        if (trimmed && !keysPool.includes(trimmed)) {
          keysPool.push(trimmed);
        }
      });
    }

    // Add server-side env keys
    const envKeys = process.env.ELEVENLABS_API_KEYS || process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
    if (envKeys) {
      envKeys.split(',').forEach((k: string) => {
        const trimmed = k.trim();
        if (trimmed && !keysPool.includes(trimmed)) {
          keysPool.push(trimmed);
        }
      });
    }

    if (keysPool.length === 0) {
      return new NextResponse('No ElevenLabs API Key configured on client or server.', { status: 400 });
    }

    let lastErrorMsg = 'Failed to synthesize speech.';
    
    // 2. Loop through keys with strict rotation condition
    for (let i = 0; i < keysPool.length; i++) {
      const currentKey = keysPool[i];
      const maskedKey = currentKey.substring(0, 6) + '...' + currentKey.substring(currentKey.length - 4);
      console.log(`[TTS] Attempting synthesis with key index ${i} (${maskedKey})`);

      try {
        const speed = Math.min(1.2, Math.max(0.7, speechRate || 1));
        const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?output_format=mp3_44100_128`;

        const response = await fetch(elevenLabsUrl, {
          method: 'POST',
          headers: {
            'xi-api-key': currentKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_turbo_v2_5',
            language_id: 'vi',
            voice_settings: {
              stability: 0.45,
              similarity_boost: 0.70,
              style: 0.0,
              use_speaker_boost: true,
              speed,
            },
          }),
        });

        if (response.ok && response.body) {
          console.log(`[TTS] Success with key index ${i}`);
          return new NextResponse(response.body, {
            headers: {
              'Content-Type': 'audio/mpeg',
              'Transfer-Encoding': 'chunked',
            },
          });
        }

        const errText = await response.text();
        console.warn(`[TTS] Key index ${i} failed. Status: ${response.status}. Details: ${errText}`);
        
        lastErrorMsg = `Key index ${i} (${maskedKey}) failed with status ${response.status}: ${errText}`;

        // Strict key rotation: Rotate only for 401, 403, 429, or quota-exceeded body texts
        const isQuotaExceeded = errText.includes('quota_exceeded') || errText.includes('insufficient_credits');
        const shouldRotate = 
          response.status === 401 || 
          response.status === 403 || 
          response.status === 429 || 
          isQuotaExceeded;

        if (!shouldRotate) {
          // If it is another type of error (e.g. 400 parameter error, or 500 server downtime), 
          // do NOT rotate and immediately return the error
          return new NextResponse(`ElevenLabs TTS failed: ${lastErrorMsg}`, { status: response.status });
        }
        
      } catch (err: any) {
        console.error(`[TTS] Request error on key index ${i}:`, err);
        lastErrorMsg = `Key index ${i} failed with request error: ${err.message || err}`;
        // Network/fetch errors (e.g. DNS or connectivity) should not rotate to avoid infinite loop
        return new NextResponse(`Network error connecting to ElevenLabs: ${lastErrorMsg}`, { status: 502 });
      }
    }

    return new NextResponse(`All ElevenLabs keys failed. Details: ${lastErrorMsg}`, { status: 502 });

  } catch (err: any) {
    console.error('[TTS] Server route crash error:', err);
    return new NextResponse(`Internal Server Error: ${err.message || err}`, { status: 500 });
  }
}
