export interface StudentInput {
  studentName: string;
  g1: number;
  g2: number;
  studyTime: number; // 1 = Low (< 2h), 2 = Med (2-5h), 3 = High (5-10h), 4 = Very High (> 10h)
  absences: number;
  failures: number;
  subjects: string;
}

export interface PredictionResult {
  category: "Good" | "Average" | "Poor";
  score: number;
  assessment: string;
  tasks: string[];
  weaknesses: string[];
  strengths: string[];
  studyGuide: string;
  source?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface RegisteredStudent {
  studentName: string;
  password?: string;
  g1: number;
  g2: number;
  studyTime: number;
  absences: number;
  failures: number;
  subjects: string;
  prediction?: PredictionResult;
}

