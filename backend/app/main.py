from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

from .errors import api_error
from .models import Note, NoteCreate, NoteUpdate, QuizQuestion
from .services.quiz_generator import generate_questions

app = FastAPI(title="Recordar API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_error_handler(_request: Request, exc: HTTPException):
    if isinstance(exc.detail, dict):
        content = exc.detail
    else:
        content = {"error": str(exc.detail), "code": "REQUEST_FAILED"}
    return JSONResponse(status_code=exc.status_code, content=content)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    _request: Request,
    exc: RequestValidationError,
):
    return JSONResponse(
        status_code=422,
        content={
            "error": "Request validation failed",
            "code": "VALIDATION_ERROR",
            "details": jsonable_encoder(exc.errors()),
        },
    )

notes: dict[str, Note] = {}
questions_by_note: dict[str, list[QuizQuestion]] = {}


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.get("/api/notes", response_model=list[Note])
async def list_notes():
    return list(notes.values())


@app.get("/api/notes/{note_id}", response_model=Note)
async def get_note(note_id: str):
    note = notes.get(note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    return note


@app.post("/api/notes", response_model=Note, status_code=201)
async def create_note(request: NoteCreate):
    now = datetime.now(timezone.utc).isoformat()
    note = Note(
        id=str(uuid4()),
        title=request.title,
        content=request.content,
        sourceFileName=request.sourceFileName,
        createdAt=now,
        updatedAt=now,
    )
    notes[note.id] = note
    return note


@app.put("/api/notes/{note_id}", response_model=Note)
async def update_note(note_id: str, request: NoteUpdate):
    note = notes.get(note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")

    updates = request.model_dump(exclude_unset=True)
    updated_note = note.model_copy(
        update={
            **updates,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    notes[note_id] = updated_note
    return updated_note


@app.delete("/api/notes/{note_id}", status_code=204)
async def delete_note(note_id: str):
    if note_id not in notes:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    del notes[note_id]
    questions_by_note.pop(note_id, None)


def validate_questions(questions: list[QuizQuestion]) -> list[QuizQuestion]:
    if not questions:
        raise api_error(502, "No quiz questions were generated", "NO_QUESTIONS")
    for question in questions:
        if not question.question.strip() or not question.answer.strip():
            raise api_error(502, "Invalid quiz question", "INVALID_QUIZ_QUESTION")
    return questions


@app.post(
    "/api/notes/{note_id}/generate-quiz",
    response_model=list[QuizQuestion],
)
async def generate_note_quiz(note_id: str):
    note = notes.get(note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")

    generated_questions = validate_questions(generate_questions(note))
    questions_by_note[note_id] = generated_questions
    return generated_questions


@app.get(
    "/api/notes/{note_id}/questions",
    response_model=list[QuizQuestion],
)
async def list_note_questions(note_id: str):
    if note_id not in notes:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    return questions_by_note.get(note_id, [])
