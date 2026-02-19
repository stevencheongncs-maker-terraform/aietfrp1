
import { GoogleGenAI, Type } from "@google/genai";
import { ScriptRequest, VideoScript, MarketAnalysis, AssetType } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Utility to handle API calls with exponential backoff for rate limits (429).
 */
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const errorMsg = err.message || "";
      const isRateLimit = errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED') || err.status === 429;
      
      if (isRateLimit && i < maxRetries - 1) {
        // Exponential backoff: 2s, 4s, 8s... plus jitter
        const delay = Math.pow(2, i + 1) * 1000 + Math.random() * 1000;
        console.warn(`Rate limit hit (429). Retrying in ${Math.round(delay)}ms (Attempt ${i + 1}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export const generateVideoScript = async (request: ScriptRequest): Promise<VideoScript> => {
  return callWithRetry(async () => {
    const ai = getAI();
    const systemInstruction = `
      You are a world-class screenwriter. You provide valid, clean JSON objects only.
      Scenario Context: A wife introducing a boss to an AI company.
      Key Requirement: The "secretToSuccess" must be profound and human-centric.
      DO NOT truncate the output. Ensure the JSON is fully closed.
    `;

    const prompt = `
      Generate a cinematic video script.
      Scenario: "${request.scenario}"
      Tone: ${request.tone}
      Duration: ${request.duration}
      
      Structure:
      - title: Catchy name
      - overview: Brief summary
      - scenes: Array of Scene {number, setting, visual, audio, dialogue}
      - secretToSuccess: The core reveal
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            overview: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  setting: { type: Type.STRING },
                  visual: { type: Type.STRING },
                  audio: { type: Type.STRING },
                  dialogue: { type: Type.STRING },
                },
                required: ["number", "setting", "visual", "audio", "dialogue"]
              }
            },
            secretToSuccess: { type: Type.STRING },
          },
          required: ["title", "overview", "scenes", "secretToSuccess"]
        }
      }
    });

    return JSON.parse(response.text) as VideoScript;
  });
};

export const getMarketAnalysis = async (asset: AssetType): Promise<MarketAnalysis> => {
  return callWithRetry(async () => {
    const ai = getAI();
    const prompt = `Perform a deep technical analysis for ${asset}. 
    Include:
    1. Current price, RSI status, and MACD trend.
    2. A 14-day historical price series (date and price).
    3. Weekly stats for the last 4 weeks (week date, weekly top price, weekly drawdown low price, and % drawdown).
    4. 3 key support and 3 key resistance levels.
    5. A "Top 8 Trend Analysis" for Up and Down trends. Include:
       - Trend Name (e.g., "Golden Cross", "Bollinger Band Breakout", "RSI Divergence", etc.)
       - Status (Bullish, Bearish, or Neutral)
       - Brief technical description.
    6. 4-week outlook.
    Use Google Search to find real, up-to-date data for ${asset}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            asset: { type: Type.STRING },
            currentPrice: { type: Type.NUMBER },
            rsiStatus: { type: Type.STRING, enum: ["Oversold", "Neutral", "Overbought"] },
            macdTrend: { type: Type.STRING, enum: ["Bullish", "Bearish", "Sideways"] },
            futureOutlook: { type: Type.STRING },
            keyLevels: {
              type: Type.OBJECT,
              properties: {
                support: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                resistance: { type: Type.ARRAY, items: { type: Type.NUMBER } },
              }
            },
            historicalSeries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                },
                required: ["date", "price"]
              }
            },
            weeklyStats: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  week: { type: Type.STRING },
                  top: { type: Type.NUMBER },
                  drawdownLow: { type: Type.NUMBER },
                  percentDrawdown: { type: Type.NUMBER }
                },
                required: ["week", "top", "drawdownLow", "percentDrawdown"]
              }
            },
            trendAnalysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ["Bullish", "Bearish", "Neutral"] },
                  description: { type: Type.STRING }
                },
                required: ["name", "status", "description"]
              },
              description: "Exactly 8 trend items."
            }
          },
          required: ["asset", "currentPrice", "rsiStatus", "macdTrend", "futureOutlook", "keyLevels", "historicalSeries", "weeklyStats", "trendAnalysis"]
        }
      }
    });

    const analysis = JSON.parse(response.text) as MarketAnalysis;
    analysis.sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as any) || [];
    return analysis;
  });
};
