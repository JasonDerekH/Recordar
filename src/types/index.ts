export type Note = {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  folder?: string;
  sourceFileName?: string;
  createdAt: string;
  updatedAt: string;
};

export type ImportState = {
  status: "idle" | "reading" | "previewing" | "error";
  fileName?: string;
  title?: string;
  extractedText?: string;
  error?: string;
};

export type Question = {
  id: string;
  noteId: string;
  prompt: string;
  answer: string;
  options?: string[];
};

export type QuizQuestion = {
  id: string;
  noteId: string;
  question: string;
  answer: string;
  options?: string[];
};

export type QuizAttempt = {
  id: string;
  noteId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
};

export type QuizResult = {
  questionId: string;
  correct: boolean;
};

export type StudyCard = {
  id: string;
  noteId: string;
  front: string;
  back: string;
  cardType: "definition" | "concept" | "application" | "comparison";
  difficulty: "easy" | "medium" | "hard";
  sourceText?: string;
};

export type StudyCardRequest = {
  subject?: string;
  courseLevel?: string;
  noteTitle: string;
  noteContent: string;
  cardCount: number;
  preferredTypes?: StudyCard["cardType"][];
};
