export enum MeastroCategory {
  MANIPULATION = "Manipulation",
  EVASION = "Evasion",
  AMPLIFICATION = "Amplification",
  SUPPLY_CHAIN = "Supply-Chain Risk",
  TRANSFER = "Transfer",
  REPURPOSING = "Repurposing",
  OVERREACH = "Overreach"
}

export enum Severity {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  CRITICAL = "Critical"
}

export interface Threat {
  id: string;
  title: string;
  category: MeastroCategory;
  severity: Severity;
  description: string;
  impact: string;
  mitigation: string; // Recommendation
  assets: string[];
}

export interface AnalysisResult {
  architecture: string[];
  assets: string[];
  anomalies: string[];
  constraints: string[];
  summary: string;
}

export interface AppState {
  step: 'upload' | 'analyzing' | 'review' | 'generating' | 'dashboard';
  file: File | null;
  analysis: AnalysisResult | null;
  threats: Threat[];
  error: string | null;
}

// extend window for jsPDF
declare global {
  interface Window {
    jspdf: any;
  }
}