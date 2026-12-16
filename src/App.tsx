import { useEffect, useState } from "react";
import { HomePage } from "./pages/HomePage";
import { NotesPage } from "./pages/NotesPage";
import { QuizPage } from "./pages/QuizPage";
import { extractText } from "./services/documentParser";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
  uploadTextNote,
} from "./services/api";
import type { ImportState, Note } from "./types";

type Page = "home" | "notes" | "quiz";

export function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<Page>("home");
  const [selected, setSelected] = useState<Note | undefined>();
  const [importState, setImportState] = useState<ImportState>({
    status: "idle",
  });
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    getNotes()
      .then((loadedNotes) => {
        setNotes(loadedNotes);
        setSelected(loadedNotes[0]);
      })
      .catch((error: Error) => setApiError(error.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <main className="app-message">Loading your notes...</main>;
  }

  if (apiError && !notes.length) {
    return <main className="app-message">Could not load notes: {apiError}</main>;
  }

  async function save(title: string, content: string, tags: string[], folder: string) {
    setApiError("");
    try {
      const savedNote = selected
        ? await updateNote(selected.id, title, content, { tags, folder })
        : await createNote(title, content, { tags, folder });
      setNotes((currentNotes) => {
        const exists = currentNotes.some((note) => note.id === savedNote.id);
        return exists
          ? currentNotes.map((note) =>
              note.id === savedNote.id ? savedNote : note,
            )
          : [savedNote, ...currentNotes];
      });
      setSelected(savedNote);
      setPage("notes");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Could not save note.");
    }
  }

  async function removeNote(noteId: string) {
    setApiError("");
    try {
      await deleteNote(noteId);
      setNotes((currentNotes) => {
        const next = currentNotes.filter((note) => note.id !== noteId);
        setSelected((currentSelected) =>
          currentSelected?.id === noteId ? next[0] : currentSelected,
        );
        return next;
      });
      setPage("notes");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Could not delete note.");
    }
  }

  async function handleImport(file: File) {
    setImportState({ status: "reading", fileName: file.name });

    try {
      if (file.name.toLowerCase().endsWith(".txt")) {
        const note = await uploadTextNote(file);
        setNotes((currentNotes) => [note, ...currentNotes]);
        setSelected(note);
        setImportState({ status: "idle" });
        setPage("notes");
        return;
      }

      const extractedText = await extractText(file);
      const title = file.name.replace(/\.(txt|docx)$/i, "");

      if (!extractedText.trim()) {
        throw new Error("The document does not contain any readable text.");
      }

      setImportState({
        status: "previewing",
        fileName: file.name,
        title: title || "Imported note",
        extractedText: extractedText.trim(),
      });
    } catch (error) {
      setImportState({
        status: "error",
        fileName: file.name,
        error: error instanceof Error ? error.message : "Unable to read file.",
      });
    }
  }

  async function saveImportedNote(title: string, content: string) {
    if (!content.trim()) return;
    setApiError("");
    try {
      const note = await createNote(title.trim() || "Imported note", content.trim());

      setNotes((currentNotes) => [note, ...currentNotes]);
      setSelected(note);
      setImportState({ status: "idle" });
      setPage("notes");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Could not save note.");
    }
  }

  function cancelImport() {
    setImportState({ status: "idle" });
  }

  return (
    <div className="app-shell">
      <header>
        <button className="brand" onClick={() => setPage("home")}>
          recordar<span>.</span>
        </button>
        <nav>
          <button
            className={page === "notes" ? "active" : ""}
            onClick={() => setPage("notes")}
          >
            Notes <span className="nav-count">{notes.length}</span>
          </button>
          <button
            className={page === "quiz" ? "active" : ""}
            onClick={() => setPage("quiz")}
          >
            Quiz
          </button>
        </nav>
        <span className="header-note">A place to remember</span>
      </header>
      {apiError && (
        <p className="api-error" role="alert">
          {apiError}
        </p>
      )}
      <main>
        {page === "home" && (
          <HomePage noteCount={notes.length} onStart={() => setPage("notes")} />
        )}
        {page === "notes" && (
          <NotesPage
            notes={notes}
            selected={selected}
            onSelect={setSelected}
            onSave={save}
            onDelete={removeNote}
            onImport={handleImport}
            importState={importState}
            onSaveImport={saveImportedNote}
            onCancelImport={cancelImport}
            onStartQuiz={() => setPage("quiz")}
          />
        )}
        {page === "quiz" && <QuizPage note={selected} />}
      </main>
      <footer>Remember more by returning often.</footer>
    </div>
  );
}
