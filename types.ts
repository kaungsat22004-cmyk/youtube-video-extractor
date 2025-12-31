
export interface TranscriptSegment {
  time: string;
  original: string;
  translated: string;
}

export interface ProcessingResult {
  title: string;
  summaryStage1: string;
  summaryStage2: string[];
  burmeseNarrative: string;
  segments: TranscriptSegment[];
}

export enum ProcessingState {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  SUMMARIZING = 'SUMMARIZING',
  TRANSLATING = 'TRANSLATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
