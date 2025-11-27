import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Threat, MeastroCategory, Severity } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzePdf = async (file: File): Promise<AnalysisResult> => {
  try {
    const filePart = await fileToGenerativePart(file);

    const modelId = "gemini-2.5-flash"; // Using Flash for fast document analysis

    const prompt = `
      You are an expert OT/ICS Security Architect. Analyze the attached case-study PDF.
      Extract the following information structurally:
      1. Key system architecture components.
      2. Critical assets (PLCs, SCADA, Historians, etc.).
      3. Observed anomalies or behavioral deviations mentioned.
      4. Operational constraints (real-time requirements, safety, Purdue model levels).
      5. A brief executive summary of the scenario.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [filePart, { text: prompt }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            architecture: { type: Type.ARRAY, items: { type: Type.STRING } },
            assets: { type: Type.ARRAY, items: { type: Type.STRING } },
            anomalies: { type: Type.ARRAY, items: { type: Type.STRING } },
            constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
            summary: { type: Type.STRING },
          },
          required: ["architecture", "assets", "anomalies", "constraints", "summary"]
        }
      }
    });

    if (!response.text) throw new Error("No response from AI");
    return JSON.parse(response.text) as AnalysisResult;

  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const generateThreats = async (analysis: AnalysisResult, file: File): Promise<Threat[]> => {
  try {
     const filePart = await fileToGenerativePart(file);
    const modelId = "gemini-2.5-flash";

    const prompt = `
      Using the MEASTRO Agent-Threat-Modeling Framework, generate a comprehensive list of security threats based on the attached PDF case study and the following analysis context:
      ${JSON.stringify(analysis)}

      The MEASTRO categories are:
      1. Manipulation
      2. Evasion
      3. Amplification
      4. Supply-Chain Risk
      5. Transfer
      6. Repurposing
      7. Overreach

      For EACH category, generate at least 1-2 realistic, high-fidelity threats relevant to the OT/ICS environment described.
      Do not hallucinate systems not implied by the context.

      Strictly follow this structure for each threat:
      - ID: Format "T-XXX" (e.g., T-001)
      - Title: Concise name
      - Category: Must be one of the MEASTRO categories listed above.
      - Severity: Low, Medium, High, or Critical.
      - Description: Detailed technical explanation.
      - Impact: Operational, safety, or business impact.
      - Mitigation: Actionable steps.
      - Assets: List of specific assets from the analysis involved.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
         parts: [filePart, { text: prompt }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              category: { type: Type.STRING, enum: Object.values(MeastroCategory) },
              severity: { type: Type.STRING, enum: Object.values(Severity) },
              description: { type: Type.STRING },
              impact: { type: Type.STRING },
              mitigation: { type: Type.STRING },
              assets: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["id", "title", "category", "severity", "description", "impact", "mitigation", "assets"]
          }
        }
      }
    });

    if (!response.text) throw new Error("No response from AI");
    return JSON.parse(response.text) as Threat[];

  } catch (error) {
    console.error("Threat generation failed:", error);
    throw error;
  }
};