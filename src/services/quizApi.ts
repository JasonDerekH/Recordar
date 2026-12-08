import type { QuizQuestion } from "../types";
import { request } from "./apiClient";

export async function generateQuizForNote(noteId: string): Promise<QuizQuestion[]> {
  return request<QuizQuestion[]>(`/api/notes/${noteId}/generate-quiz`, {
    method: "POST",
  });
}

export async function getQuestionsForNote(noteId: string) {
  return request<QuizQuestion[]>(`/api/notes/${noteId}/questions`);
}
