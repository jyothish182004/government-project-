import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, IncidentType } from "../types";

const processEnvApiKey = process.env.API_KEY;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Assuming API_KEY is available in process.env
    this.ai = new GoogleGenAI({ apiKey: processEnvApiKey });
  }

  async analyzeVideoFrames(frames: string[], timestamps: number[]): Promise<AnalysisResult> {
    const modelId = "gemini-2.5-flash"; // Efficient for multimodal

    // Construct the prompt
    // We send frames as inline data.
    // Note: In a production app with long videos, we might hit token limits or payload size limits.
    // We heavily compressed frames in videoProcessor.ts to mitigate this for the demo.
    
    const parts = [];
    
    // Add frames
    frames.forEach((frame) => {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: frame
        }
      });
    });

    // Add text prompt
    const promptText = `
      You are an advanced police surveillance AI. 
      Analyze the sequence of CCTV frames provided. The frames are taken at intervals of approximately ${Math.round(timestamps[1] - timestamps[0])} seconds.
      
      Your task is to DETECT serious events ONLY.
      Focus on these categories:
      1. Accident (vehicle crashes, falls from bikes)
      2. Robbery (theft, mugging, breaking in)
      3. Weapon (guns, knives, dangerous objects)
      4. Unconscious Person (collapsed, not moving)
      5. Fire (visible flames, heavy smoke)

      Return a JSON object containing:
      - 'events': An array of detected incidents. For each incident include:
        - 'type': One of [Accident, Robbery, Weapon, Unconscious Person, Fire]
        - 'timestamp': The approximate time in seconds where the event is most visible (correlate with frame index).
        - 'description': A brief, factual description of what is observed.
        - 'confidence': 'High', 'Medium', or 'Low'.
      - 'summary': A one-sentence summary of the entire footage analysis.

      If no serious events are detected, return an empty events array and a summary stating "No incidents detected."
    `;
    
    parts.push({ text: promptText });

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        events: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              timestamp: { type: Type.NUMBER },
              description: { type: Type.STRING },
              confidence: { type: Type.STRING },
            },
            required: ["type", "timestamp", "description", "confidence"]
          }
        },
        summary: { type: Type.STRING }
      },
      required: ["events", "summary"]
    };

    try {
      const response = await this.ai.models.generateContent({
        model: modelId,
        contents: {
          parts: parts
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          systemInstruction: "You are a specialized AI for public safety monitoring. Be precise and conservative with high-severity alerts.",
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response from Gemini");
      }

      const rawResult = JSON.parse(text);
      
      // Map raw result to our internal types with ID and default status
      const analysisResult: AnalysisResult = {
        summary: rawResult.summary,
        events: rawResult.events.map((e: any, index: number) => ({
          id: `evt-${Date.now()}-${index}`,
          type: e.type as IncidentType,
          timestamp: e.timestamp,
          description: e.description,
          confidence: e.confidence,
          status: "New" // Default status
        }))
      };

      return analysisResult;

    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
