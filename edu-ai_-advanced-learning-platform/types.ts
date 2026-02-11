
export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface StudySession {
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export type InputMode = 'text' | 'file' | 'url';

export interface FileData {
  base64: string;
  mimeType: string;
  name: string;
}
