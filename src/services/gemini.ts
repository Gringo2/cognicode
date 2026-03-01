import { GoogleGenAI, Type } from "@google/genai";
import { MemoryNode, MemoryType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeMentalContext(prompt: string, currentNodes: MemoryNode[]) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are the CogniCode Virtual Memory Engine. 
    Your goal is to help a programmer manage their mental context.
    Analyze the user's input and extract key "Memory Nodes" that should be stored in their virtual memory.
    
    Memory Types:
    - stack: Immediate active tasks or functions being written.
    - heap: Long-term project knowledge or architectural patterns.
    - register: Small snippets, variable names, or specific logic details.
    - cache: Temporary thoughts or "to-do" items.
    
    Return a list of new or updated memory nodes.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      { role: 'user', parts: [{ text: `Current Context: ${JSON.stringify(currentNodes)}\n\nUser Input: ${prompt}` }] }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                content: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['stack', 'heap', 'register', 'cache'] },
                importance: { type: Type.NUMBER }
              },
              required: ['label', 'content', 'type', 'importance']
            }
          },
          analysis: { type: Type.STRING, description: "A brief explanation of why these nodes were created." }
        },
        required: ['nodes', 'analysis']
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getProgrammingAdvice(prompt: string, context: MemoryNode[]) {
  const model = "gemini-3-flash-preview";
  const contextStr = context.map(n => `[${n.type}] ${n.label}: ${n.content}`).join('\n');
  
  const response = await ai.models.generateContent({
    model,
    contents: `
      Context of the programmer's mind:
      ${contextStr}
      
      User Question: ${prompt}
      
      Provide concise, technical advice that respects the current mental context.
    `
  });
  
  return response.text;
}
