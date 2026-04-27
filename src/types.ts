export enum Verdict {
  MALWARE = "MALWARE",
  GOODWARE = "GOODWARE",
  SUSPICIOUS = "SUSPICIOUS"
}

export enum Severity {
  CRITICAL = "CRITICAL",
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW",
  NONE = "NONE"
}

export interface AnalysisPattern {
  name: string;
  description: string;
  severity: Severity;
}

export interface AnalysisResult {
  verdict: Verdict;
  confidence: number; // 0 to 100
  severity: Severity;
  patterns: AnalysisPattern[];
  explanation: string;
  recommendations: string[];
  timestamp: string;
  fileName?: string;
  fileSize?: number;
}
