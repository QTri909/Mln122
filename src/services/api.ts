/**
 * Client-side STT, TTS, and LLM helpers.
 */

export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string,
  provider: 'groq' | 'openai',
  modelName: string = 'whisper-large-v3-turbo'
): Promise<string> {
  const url =
    provider === 'groq'
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';

  const formData = new FormData();
  formData.append('file', audioBlob, 'speech.webm');
  formData.append('model', modelName);
  formData.append('language', 'vi');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`STT failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json();
  return data.text || '';
}

export async function synthesizeSpeech(
  text: string,
  apiKey: string,
  voiceId: string,
  speechRate: number = 1
): Promise<Blob> {
  const url = `/api/synthesize`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      elevenLabsKey: apiKey,
      voiceId,
      speechRate,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`TTS failed: ${response.statusText}. Details: ${errText}`);
  }

  return response.blob();
}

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
    const model = settings.model || 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`;

    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `HỆ THỐNG CHỈ DẪN VAI DIỄN:\n${systemInstructions}\n\nBỐI CẢNH LỚP HỌC (Slide hiện tại):\n${contextSlide}\n\nCÂU HỎI HỌC VIÊN:\n${userQuery}`,
            },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 350,
        temperature: 0.7,
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini LLM failed: ${response.statusText}. Details: ${errText}`);
    }

    const data = await response.json();
    try {
      return data.candidates[0].content.parts[0].text || '';
    } catch {
      throw new Error('Could not parse Gemini API response structure.');
    }
  }

  const url =
    settings.provider === 'groq'
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : settings.baseUrl || 'https://api.openai.com/v1/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        {
          role: 'system',
          content: `${systemInstructions}\n\nBối cảnh bài giảng hiện tại:\n${contextSlide}`,
        },
        { role: 'user', content: userQuery },
      ],
      max_tokens: 350,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`LLM call failed: ${response.statusText}. Details: ${errText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

export interface OralEvaluation {
  score: number;
  label: string;
  stars: number;
  comment: string;
}

export function parseOralEvaluation(raw: string): OralEvaluation {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]) as Partial<OralEvaluation>;
      const score = Math.min(10, Math.max(0, Number(parsed.score) || 0));
      return {
        score,
        label: parsed.label || (score >= 8 ? 'Tốt' : score >= 6 ? 'Khá' : 'Cần cải thiện'),
        stars: parsed.stars ?? Math.round(score / 2),
        comment: parsed.comment || raw,
      };
    }
  } catch {
    // fall through
  }

  return {
    score: 7,
    label: 'Khá',
    stars: 3,
    comment: raw,
  };
}
