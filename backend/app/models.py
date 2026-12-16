from pydantic import BaseModel, Field


class Note(BaseModel):
    id: str
    title: str
    content: str
    tags: list[str] = Field(default_factory=list)
    folder: str | None = None
    sourceFileName: str | None = None
    createdAt: str
    updatedAt: str


class NoteCreate(BaseModel):
    title: str
    content: str
    sourceFileName: str | None = None
    tags: list[str] = Field(default_factory=list)
    folder: str | None = None


class NoteUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    sourceFileName: str | None = None
    tags: list[str] | None = None
    folder: str | None = None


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
