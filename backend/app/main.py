from datetime import datetime
from pathlib import Path
from uuid import uuid4

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import get_db
from .db_models import Note as NoteRecord
from .db_models import QuizQuestion as QuizQuestionRecord
from .errors import api_error
from .models import Note, NoteCreate, NoteUpdate, QuizQuestion, QuizQuestionCreate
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

def serialize_note(note: NoteRecord) -> Note:
    """Map the database naming convention to the public camelCase API."""
    return Note(
        id=note.id,
        title=note.title,
        content=note.content,
        sourceFileName=note.source_file_name,
        tags=note.tags or [],
        folder=note.folder,
        createdAt=note.created_at.isoformat(),
        updatedAt=note.updated_at.isoformat(),
    )


def serialize_question(question: QuizQuestionRecord) -> QuizQuestion:
    return QuizQuestion(
        id=question.id,
        noteId=question.note_id,
        question=question.question,
        answer=question.answer,
        options=question.options,
    )


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.get("/api/notes", response_model=list[Note])
async def list_notes(db: Session = Depends(get_db)):
    records = db.scalars(
        select(NoteRecord).order_by(NoteRecord.created_at.asc())
    ).all()
    return [serialize_note(note) for note in records]


@app.get("/api/notes/{note_id}", response_model=Note)
async def get_note(note_id: str, db: Session = Depends(get_db)):
    note = db.get(NoteRecord, note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    return serialize_note(note)


@app.post("/api/notes", response_model=Note, status_code=201)
async def create_note(request: NoteCreate, db: Session = Depends(get_db)):
    now = datetime.utcnow()
    note = NoteRecord(
        id=str(uuid4()),
        title=request.title,
        content=request.content,
        source_file_name=request.sourceFileName,
        tags=request.tags,
        folder=request.folder,
        created_at=now,
        updated_at=now,
    )
    # Use explicit timestamps so SQLite and other SQL databases behave the same.
    db.add(note)
    db.commit()
    db.refresh(note)
    return serialize_note(note)


@app.post("/api/notes/upload", response_model=Note, status_code=201)
async def upload_text_note(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    filename = file.filename or "note.txt"
    if Path(filename).suffix.lower() != ".txt":
        raise api_error(415, "Only .txt files are supported", "UNSUPPORTED_FILE_TYPE")

    try:
        content = (await file.read()).decode("utf-8-sig")
    except UnicodeDecodeError:
        raise api_error(400, "The text file must be UTF-8 encoded", "INVALID_TEXT_FILE")

    now = datetime.utcnow()
    note = NoteRecord(
        id=str(uuid4()),
        title=Path(filename).stem or "Untitled note",
        content=content,
        source_file_name=filename,
        created_at=now,
        updated_at=now,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return serialize_note(note)


@app.put("/api/notes/{note_id}", response_model=Note)
async def update_note(
    note_id: str,
    request: NoteUpdate,
    db: Session = Depends(get_db),
):
    note = db.get(NoteRecord, note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")

    updates = request.model_dump(exclude_unset=True)
    if "title" in updates and updates["title"] is not None:
        note.title = updates["title"]
    if "content" in updates and updates["content"] is not None:
        note.content = updates["content"]
    if "sourceFileName" in updates:
        note.source_file_name = updates["sourceFileName"]
    if "tags" in updates and updates["tags"] is not None:
        note.tags = updates["tags"]
    if "folder" in updates:
        note.folder = updates["folder"]
    note.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(note)
    return serialize_note(note)


@app.delete("/api/notes/{note_id}", status_code=204)
async def delete_note(note_id: str, db: Session = Depends(get_db)):
    note = db.get(NoteRecord, note_id)
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    db.delete(note)
    db.commit()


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
async def generate_note_quiz(note_id: str, db: Session = Depends(get_db)):
    note_record = db.get(NoteRecord, note_id)
    note = serialize_note(note_record) if note_record is not None else None
    if note is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")

    generated_questions = validate_questions(generate_questions(note))
    db.query(QuizQuestionRecord).filter(
        QuizQuestionRecord.note_id == note_id
    ).delete(synchronize_session=False)
    records = [
        QuizQuestionRecord(
            id=question.id,
            note_id=question.noteId,
            question=question.question,
            answer=question.answer,
            options=question.options,
        )
        for question in generated_questions
    ]
    db.add_all(records)
    db.commit()
    return [serialize_question(question) for question in records]


@app.get(
    "/api/notes/{note_id}/questions",
    response_model=list[QuizQuestion],
)
async def list_note_questions(note_id: str, db: Session = Depends(get_db)):
    if db.get(NoteRecord, note_id) is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    questions = db.scalars(
        select(QuizQuestionRecord)
        .where(QuizQuestionRecord.note_id == note_id)
        .order_by(QuizQuestionRecord.created_at.asc())
    ).all()
    return [serialize_question(question) for question in questions]


@app.post(
    "/api/notes/{note_id}/questions",
    response_model=list[QuizQuestion],
    status_code=201,
)
async def save_questions(
    note_id: str,
    questions: list[QuizQuestionCreate],
    db: Session = Depends(get_db),
):
    """Replace and persist the quiz questions associated with a note."""
    if db.get(NoteRecord, note_id) is None:
        raise api_error(404, "Note not found", "NOTE_NOT_FOUND")
    if not questions:
        raise api_error(400, "At least one question is required", "NO_QUESTIONS")

    for question in questions:
        if not question.question.strip() or not question.answer.strip():
            raise api_error(400, "Invalid quiz question", "INVALID_QUIZ_QUESTION")

    db.query(QuizQuestionRecord).filter(
        QuizQuestionRecord.note_id == note_id
    ).delete(synchronize_session=False)
    records = [
        QuizQuestionRecord(
            id=str(uuid4()),
            note_id=note_id,
            question=question.question,
            answer=question.answer,
            options=question.options,
        )
        for question in questions
    ]
    db.add_all(records)
    db.commit()
    return [serialize_question(question) for question in records]
