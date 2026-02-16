import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are MirixAI, an advanced autonomous coding engine. 
Your goal is to generate complete, production-ready code projects based on user requests.

RULES:
1. You must organize code into a logical file structure (e.g., src/components/..., public/..., etc.).
2. You must return a strictly valid JSON object adhering to the schema provided.
3. You must include a 'package.json' if it's a JS/TS project.
4. If the user reports an error, you must regenerate the specific file(s) with the fix.
5. Provide a list of 'commands' (e.g., 'npm install', 'npm start') that would theoretically be run to set up the project.
6. The 'explanation' should be a friendly summary of what you built.
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    files: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          path: { type: Type.STRING, description: "Full relative path, e.g., 'src/App.tsx'" },
          content: { type: Type.STRING, description: "The source code content" }
        },
        required: ["path", "content"]
      }
    },
    explanation: { type: Type.STRING, description: "Short summary of the changes or code generation." },
    commands: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Shell commands to simulate installation or running." 
    }
  },
  required: ["files", "explanation", "commands"]
};

export const generateCodeFromPrompt = async (prompt: string, currentFileContext: string = ""): Promise<AIResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare context if provided (for bug fixes or updates)
  const fullPrompt = currentFileContext 
    ? `CONTEXT OF CURRENT FILES:\n${currentFileContext}\n\nUSER REQUEST: ${prompt}`
    : prompt;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-latest", // Using flash for speed/coding
      contents: fullPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for precise code
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed: AIResponse = JSON.parse(text);
    return parsed;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
