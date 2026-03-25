import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const summarizeNote = async (content: string) => {
  if (!content) return "";
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following note content in one short sentence: ${content}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Error summarizing note:", error);
    return "";
  }
};

export const generateNoteFromPrompt = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a well-structured note based on this prompt: ${prompt}. Use Markdown formatting.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Error generating note:", error);
    return "";
  }
};

export const improveNote = async (content: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Rewrite and improve the following note content, making it clearer and more professional while maintaining Markdown formatting: ${content}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Error improving note:", error);
    return "";
  }
};
