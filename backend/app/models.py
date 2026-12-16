from pydantic import BaseModel


class Note(BaseModel):
    id: str
    title: str
    content: str
    sourceFileName: str | None = None
    createdAt: str
    updatedAt: str


class NoteCreate(BaseModel):
    title: str
    content: str
    sourceFileName: str | None = None


class NoteUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    sourceFileName: str | None = None


class QuizQuestion(BaseModel):
    id: str
    noteId: str
    question: str
    answer: str
    options: list[str] | None = None


class QuizQuestionCreate(BaseModel):
    question: str
    answer: str
    options: list[str] | None = None


class QuizAttempt(BaseModel):
    id: str
    noteId: str
    score: float
    totalQuestions: int
    completedAt: str
