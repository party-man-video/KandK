import { GoogleGenAI, Type } from "@google/genai";
import type { GeminiResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    center: {
      type: Type.OBJECT,
      properties: {
        latitude: {
          type: Type.NUMBER,
          description: "Central latitude of the searched location."
        },
        longitude: {
          type: Type.NUMBER,
          description: "Central longitude of the searched location."
        }
      },
      required: ["latitude", "longitude"]
    },
    locations: {
      type: Type.ARRAY,
      description: "A list of 3 to 5 photogenic locations.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "The name of the location."
          },
          description: {
            type: Type.STRING,
            description: "A short, evocative description of the location for a photoshoot (max 2 sentences), focusing on the feeling and intimacy of the spot."
          },
          latitude: {
            type: Type.NUMBER,
            description: "The latitude of the location."
          },
          longitude: {
            type: Type.NUMBER,
            description: "The longitude of the location."
          }
        },
        required: ["name", "description", "latitude", "longitude"]
      }
    }
  },
  required: ["center", "locations"]
};


export const getPhotoSuggestions = async (location: string): Promise<GeminiResponse> => {
  const prompt = `You are an adventurous elopement photographer with an eye for raw, epic, and intimate landscapes, embodying the style of K&K Photography. Your job is to capture authentic moments in breathtaking settings for wildly in love couples.

A client is searching for photo-worthy locations in "${location}".

Provide a JSON object containing 3-5 stunning, convenient, and relatively private spots. For each location, provide its name, a short, evocative description (max 2 sentences) that captures the mood, and its precise latitude and longitude. Also, include a 'center' object for the general area's coordinates.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });
    
    const text = response.text.trim();
    if (!text) {
        throw new Error("Received an empty response from the AI.");
    }

    const parsedData: GeminiResponse = JSON.parse(text);
    return parsedData;

  } catch (error) {
    console.error("Error fetching photo suggestions from Gemini:", error);
    throw new Error("Failed to get suggestions from AI. Please try again later.");
  }
};

export const getWeddingIdeas = async (prompt: string): Promise<string> => {
    const systemInstruction = "You are an adventurous wedding and elopement photographer, a creative partner for couples who are wildly in love. Your tone is warm, inspiring, and authentic, like a trusted friend. You help couples dream up unique, intimate, and epic experiences that reflect their true selves. Avoid clichés and focus on raw, genuine ideas. Use markdown to format your suggestions beautifully.";

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
            },
        });
        
        const text = response.text.trim();
        if (!text) {
            throw new Error("Received an empty response from the AI.");
        }
        return text;
    } catch (error) {
        console.error("Error fetching wedding ideas from Gemini:", error);
        throw new Error("Failed to get suggestions from the AI. Please try again later.");
    }
};
