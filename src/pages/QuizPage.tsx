import { useEffect, useState } from "react";
import type { Note } from "../types";
import { QuizCard } from "../components/QuizCard";
import { ProgressBar } from "../components/ProgressBar";
import { getQuestionsForNote, generateQuizForNote } from "../services/quizApi";
import { checkAnswer } from "../services/quizGenerator";
import type { Question, QuizResult } from "../types";

export function QuizPage({ note }: { note?: Note }) {
  const noteId = note?.id;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [lastAnswer, setLastAnswer] = useState<{ submitted: string; correct: boolean }>();

  useEffect(() => {
    setQuestions([]);
    setIndex(0);
    setResults([]);
    setLastAnswer(undefined);
    setLoadError("");
    if (!noteId) return;
    const currentNoteId = noteId;

    let cancelled = false;
    setLoading(true);

    async function loadQuiz() {
      try {
        let generated = await getQuestionsForNote(currentNoteId);
        if (!generated.length) {
          generated = await generateQuizForNote(currentNoteId);
        }
        if (!cancelled) {
          setQuestions(
            generated.map((question) => ({
              ...question,
              prompt: question.question,
            })),
          );
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Could not load quiz.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadQuiz();
    return () => {
      cancelled = true;
    };
  }, [noteId]);

  if (!note || !questions.length)
    return (
      <section className="empty">
        <p className="eyebrow">Recall studio</p>
        <h1>{loading ? "Preparing your quiz..." : "Select a note to begin."}</h1>
        <p>
          {loadError ||
            "Choose a note from your library and Recordar will generate a quiz from it."}
        </p>
      </section>
    );
  if (results.length === questions.length) {
    const score = results.filter((result) => result.correct).length;
    function restartQuiz() {
      setIndex(0);
      setResults([]);
      setLastAnswer(undefined);
    }

    return (
      <section className="quiz-page score-page">
        <p className="eyebrow">Quiz complete</p>
        <h1>
          {score}/{questions.length}
        </h1>
        <p className="lede">
          You remembered {score === 1 ? "one answer" : `${score} answers`} from “
          {note.title}”.
        </p>
        <button onClick={restartQuiz}>Try again</button>
      </section>
    );
  }
  const question = questions[index];
  function answer(submitted: string) {
    const correct = checkAnswer(submitted, question.answer);
    setLastAnswer({ submitted, correct });
    setResults((current) => [...current, { questionId: question.id, correct }]);
  }

  function nextQuestion() {
    setIndex((current) => current + 1);
    setLastAnswer(undefined);
  }

  return (
    <section className="quiz-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Recall studio</p>
          <h1>{note.title}</h1>
        </div>
        <ProgressBar current={index + 1} total={questions.length} />
      </div>

      {lastAnswer ? (
        <article
          className={`card quiz-card feedback-card ${
            lastAnswer.correct ? "correct" : "incorrect"
          }`}
        >
          <p className="eyebrow">{lastAnswer.correct ? "Correct" : "Keep practicing"}</p>
          <h2>{lastAnswer.correct ? "Nice recall." : "Good attempt."}</h2>
          <div className="response-review">
            <div>
              <span>Your response</span>
              <p>{lastAnswer.submitted}</p>
            </div>
            <div>
              <span>Reference answer</span>
              <p>{question.answer}</p>
            </div>
          </div>
          <button onClick={nextQuestion}>Next question →</button>
        </article>
      ) : (
        <QuizCard question={question} onAnswer={answer} />
      )}
    </section>
  );
}
