/**
 * API Integration Helper for Client-side speech-to-text, text-to-speech, and LLM completions.
 */

// 1. STT via Whisper (Groq or OpenAI)
export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string,
  provider: 'groq' | 'openai',
  modelName: string = 'whisper-large-v3-turbo'
): Promise<string> {
  const url = provider === 'groq' 
    ? 'https://api.groq.com/openai/v1/audio/transcriptions'
    : 'https://api.openai.com/v1/audio/transcriptions';

  const formData = new FormData();
  // Groq and OpenAI transcription endpoints expect a file parameter
  formData.append('file', audioBlob, 'speech.webm');
  formData.append('model', modelName);
  formData.append('language', 'vi'); // Force Vietnamese transcription

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`
    },
    body: formData
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`STT failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json();
  return data.text || '';
}

// 2. TTS via ElevenLabs
export async function synthesizeSpeech(
  text: string,
  apiKey: string,
  voiceId: string
): Promise<Blob> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      text: text,
      model_id: 'eleven_multilingual_v2', // Native Vietnamese intonation
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`TTS failed: ${response.statusText}. Details: ${errText}`);
  }

  const audioBlob = await response.blob();
  return audioBlob;
}

// 3. AI Cognition (LLM) - Groq, Gemini, or OpenAI compatible
export interface LLMSettings {
  provider: 'groq' | 'gemini' | 'openai';
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export async function getLLMResponse(
  userQuery: string,
  contextSlide: string,
  systemInstructions: string,
  settings: LLMSettings
): Promise<string> {
  if (settings.provider === 'gemini') {
    // Google Gemini API call
    const model = settings.model || 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`;
    
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: `HỆ THỐNG CHỈ DẪN VAI DIỄN:\n${systemInstructions}\n\nBỐI CẢNH LỚP HỌC (Slide hiện tại):\n${contextSlide}\n\nCÂU HỎI HỌC VIÊN:\n${userQuery}` }
          ]
        }
      ],
      generationConfig: {
        maxOutputTokens: 250,
        temperature: 0.7
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini LLM failed: ${response.statusText}. Details: ${errText}`);
    }

    const data = await response.json();
    try {
      return data.candidates[0].content.parts[0].text || '';
    } catch (e) {
      throw new Error('Could not parse Gemini API response structure.');
    }
  } else {
    // OpenAI or Groq (both share OpenAI-compatible chat completion schema)
    const url = settings.provider === 'groq'
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : (settings.baseUrl || 'https://api.openai.com/v1/chat/completions');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [
          {
            role: 'system',
            content: `${systemInstructions}\n\nBối cảnh bài giảng hiện tại:\n${contextSlide}`
          },
          {
            role: 'user',
            content: userQuery
          }
        ],
        max_tokens: 250,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`LLM call failed: ${response.statusText}. Details: ${errText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }
}
