import type { Question } from "../types";

type GenerateQuizRequest = {
  noteText: string;
  subject?: string;
  courseLevel?: string;
  cardCount?: number;
};

export async function generateQuizFromBackend(
  request: GenerateQuizRequest,
): Promise<Question[]> {
  const response = await fetch("/api/generate-quiz", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error("The quiz service could not generate questions.");
  }

  return response.json() as Promise<Question[]>;
}
