from uuid import uuid4

from ..models import Note, QuizQuestion


def generate_questions(note: Note) -> list[QuizQuestion]:
    sentences = [
        sentence.strip()
        for sentence in note.content.replace("!", ".").replace("?", ".").split(".")
        if sentence.strip()
    ]

    return [
        QuizQuestion(
            id=str(uuid4()),
            noteId=note.id,
            question=f'What do you remember about "{note.title}"?',
            answer=sentence,
            options=[],
        )
        for sentence in sentences
    ]
