
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Flashcard, QuizQuestion, StudySession, FileData } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateStudyContent = async (
  input: string,
  mode: 'text' | 'url' | 'file',
  fileData?: FileData
): Promise<StudySession> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const modelName = 'gemini-3-flash-preview';
  
  let prompt = "";
  let contents: any = null;

  const baseInstructions = "Analyze the provided content and respond IN THAI. Provide: 1. A detailed summary in Markdown. 2. 5-8 Flashcards. 3. 5 Multiple-choice questions (4 options each).";

  if (mode === 'text') {
    prompt = `${baseInstructions}\n\nContent to analyze: ${input}`;
    contents = prompt;
  } else if (mode === 'url') {
    prompt = `Using Google Search, visit this URL: ${input}. ${baseInstructions}`;
    contents = prompt;
  } else if (mode === 'file' && fileData) {
    prompt = baseInstructions;
    contents = {
      parts: [
        { inlineData: { data: fileData.base64, mimeType: fileData.mimeType } },
        { text: prompt }
      ]
    };
  }

  const response = await ai.models.generateContent({
    model: modelName,
    contents: contents,
    config: {
      tools: mode === 'url' ? [{ googleSearch: {} }] : undefined,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { 
            type: Type.STRING, 
            description: "สรุปเนื้อหาอย่างละเอียดในรูปแบบ Markdown (ภาษาไทย)" 
          },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING, description: "คำศัพท์หรือคำถามด้านหน้าการ์ด (ภาษาไทย)" },
                back: { type: Type.STRING, description: "คำอธิบายหรือคำตอบด้านหลังการ์ด (ภาษาไทย)" }
              },
              required: ["front", "back"]
            }
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "คำถาม (ภาษาไทย)" },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "ตัวเลือก 4 ข้อ (ภาษาไทย)"
                },
                correctAnswerIndex: { type: Type.INTEGER, description: "ดัชนีข้อที่ถูกต้อง 0-3" },
                explanation: { type: Type.STRING, description: "คำอธิบายเฉลย (ภาษาไทย)" }
              },
              required: ["question", "options", "correctAnswerIndex", "explanation"]
            }
          }
        },
        required: ["summary", "flashcards", "quiz"]
      }
    }
  });

  const jsonStr = response.text || "{}";
  return JSON.parse(jsonStr) as StudySession;
};
