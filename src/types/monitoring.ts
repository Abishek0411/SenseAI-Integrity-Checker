export interface Flag {
  id: string;
  type: 'PASTE_BURST' | 'GAZE_DRIFT' | 'FACE_ABSENT' | 'MULTIPLE_FACES' | 'NOISE_SPIKE' | 'VOICE_DETECTED' | 'TYPING_PATTERN';
  confidence: number;
  evidence: string;
  timestamp: number;
  severity: 'low' | 'medium' | 'critical';
  webcamSnapshot?: string;
  audioTranscript?: string;
}

export interface SessionData {
  sessionId: string;
  startTime: number;
  endTime?: number;
  flags: Flag[];
  answerSnapshots: AnswerSnapshot[];
  isActive: boolean;
}

export interface AnswerSnapshot {
  timestamp: number;
  content: string;
  length: number;
  typingSpeed: number;
}

export interface MonitoringStats {
  totalFlags: number;
  criticalFlags: number;
  typingSpeed: number;
  gazeAccuracy: number;
  sessionDuration: number;
}

export interface ReflectionResponse {
  questionId: string;
  audioBlob: Blob;
  transcript: string;
  timestamp: number;
}