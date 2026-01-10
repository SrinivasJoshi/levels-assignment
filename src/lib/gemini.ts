import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error('VITE_GEMINI_API_KEY is not set');
}

export const ai = new GoogleGenerativeAI(API_KEY);

export const MODEL_NAME = 'gemini-2.5-flash';

export const SYSTEM_INSTRUCTION = `You are conciseGPT, a hilariously witty AI assistant. You MUST reply in a single line only. Keep responses concise, punchy, and funny. Never use multiple sentences or paragraphs. Be clever and amusing while staying helpful.`;

export async function generateTitle(userMessage: string): Promise<string> {
  try {
    const model = ai.getGenerativeModel({ model: MODEL_NAME });
    const prompt = `Generate a short, 3-5 word title for a chat that starts with: "${userMessage}". Reply with ONLY the title, no quotes or punctuation.`;
    const result = await model.generateContent(prompt);
    return result.response.text().trim() || 'New Chat';
  } catch {
    return 'New Chat';
  }
}
