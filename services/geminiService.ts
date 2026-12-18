import { AIAnalysisResult, Invoice, InventoryItem, ChatMessage } from "../types";

// Gemini is called through the server (server/ai.js) so the API key stays server-side.
const API_URL = 'http://localhost:5000/api/ai';

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.message || `AI request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const analyzeInvoiceImage = async (base64Image: string, mimeType = "image/jpeg"): Promise<AIAnalysisResult> => {
  try {
    return await post<AIAnalysisResult>('/analyze-invoice', { image: base64Image, mimeType });
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};

export const generateBusinessReport = async (transactions: Invoice[], inventory: InventoryItem[]): Promise<string> => {
  try {
    const { report } = await post<{ report: string }>('/report', { transactions, inventory });
    return report;
  } catch (error) {
    console.error("Report Generation Failed:", error);
    return "Failed to generate report due to an error.";
  }
};

export const getChatResponse = async (
  history: ChatMessage[],
  userMessage: string,
  transactions: Invoice[],
  inventory: InventoryItem[]
): Promise<string> => {
  try {
    const { reply } = await post<{ reply: string }>('/chat', { history, message: userMessage, transactions, inventory });
    return reply;
  } catch (error) {
    console.error("Chat Failed:", error);
    return "I'm having trouble connecting to the AI right now.";
  }
};
