import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Severity, Verdict } from "../types";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

const SYSTEM_INSTRUCTION = `You are an elite Cyber Security Analyst and Malware Researcher specializing in Static Code Analysis.
Your task is to analyze submitted code (primarily Python) for malicious patterns, security vulnerabilities, or suspicious behavior.

Analyze for:
- Obfuscated code or packing techniques.
- Suspicious network connections (reverse shells, data exfiltration).
- Unauthorized file system access or persistence mechanisms.
- Credential theft or sensitive data harvesting.
- Process injection or privilege escalation.

Provide your analysis in a structured JSON format. Be objective and precise.`;

export async function analyzeCode(code: string, fileName?: string, fileSize?: number): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [
        {
          text: `Evaluate the following code snippet. FileName: ${fileName || "unknown"}. FileSize: ${fileSize || "unknown"} bytes.
          
CODE:
\`\`\`
${code}
\`\`\``
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["verdict", "confidence", "severity", "patterns", "explanation", "recommendations"],
          properties: {
            verdict: {
              type: Type.STRING,
              enum: Object.values(Verdict),
              description: "The overall verdict for the code."
            },
            confidence: {
              type: Type.INTEGER,
              description: "Confidence score from 0 to 100."
            },
            severity: {
              type: Type.STRING,
              enum: Object.values(Severity),
              description: "The highest severity level found."
            },
            patterns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "description", "severity"],
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: Object.values(Severity) }
                }
              },
              description: "List of specific suspicious patterns detected."
            },
            explanation: {
              type: Type.STRING,
              description: "Detailed explanation of the findings in Markdown format."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of actionable recommendations to secure the code."
            }
          }
        }
      }
    });

    const resultStr = response.text.trim();
    const resultJson = JSON.parse(resultStr);
    
    return {
      ...resultJson,
      timestamp: new Date().toISOString(),
      fileName,
      fileSize
    };
  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Failed to analyze code. Please check your API configuration or file content.");
  }
}
