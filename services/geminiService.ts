
import { GoogleGenAI } from "@google/genai";
import { SpiritualQuote } from "../types";

const MAX_RETRIES = 3;
const INITIAL_BACKOFF = 1000;

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchSpiritualInspiration(): Promise<SpiritualQuote> {
  let lastError: any = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a beautiful, short, and inspiring spiritual quote about 'Radha' or 'Radha-Krishna' bhakti. Keep it under 20 words. Return as plain text.",
        config: {
          systemInstruction: "You are a wise spiritual guide. Your words should be filled with love.",
          temperature: 0.8,
        },
      });
      const text = response.text?.trim();
      if (!text) throw new Error("Empty response");
      return { text, source: "Divine Inspiration" };
    } catch (error: any) {
      lastError = error;
      if (attempt < MAX_RETRIES - 1) await sleep(INITIAL_BACKOFF * Math.pow(2, attempt));
    }
  }
  return { text: "Radha's name is the shortest path to divine love.", source: "Ancient Wisdom" };
}
