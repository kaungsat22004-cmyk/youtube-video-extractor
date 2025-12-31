
import { GoogleGenAI, Type } from "@google/genai";
import { ProcessingResult } from "../types";

export async function processYouTubeVideo(url: string): Promise<ProcessingResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Process this YouTube video: ${url}. 
    1. Use Google Search to find the transcript or content details of this video.
    2. Provide a Stage 1 Summary (Brief Synopsis).
    3. Provide a Stage 2 Summary (Detailed Technical/Key Points).
    4. Provide a line-by-line translation into Burmese, preserving original technical English terms (e.g. "API", "Database", "React").
    5. Provide a clear, professional narrative-style explanation in Burmese for a speech-like experience.
    Return the response in the specified JSON format.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summaryStage1: { type: Type.STRING },
          summaryStage2: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          burmeseNarrative: { type: Type.STRING },
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                original: { type: Type.STRING },
                translated: { type: Type.STRING }
              },
              required: ["time", "original", "translated"]
            }
          }
        },
        required: ["title", "summaryStage1", "summaryStage2", "burmeseNarrative", "segments"]
      }
    }
  });

  const result = JSON.parse(response.text.trim());
  return result as ProcessingResult;
}
