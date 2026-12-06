import { useState } from "react";
import { HomePage } from "./pages/HomePage";
import { NotesPage } from "./pages/NotesPage";
import { QuizPage } from "./pages/QuizPage";
import { extractText } from "./services/documentParser";
import type { ImportState, Note } from "./types";

type Page = "home" | "notes" | "quiz";

export function App({
  notes,
  onNotesChange,
}: {
  notes: Note[];
  onNotesChange: (notes: Note[]) => void;
}) {
  const [page, setPage] = useState<Page>("home");
  const [selected, setSelected] = useState<Note | undefined>(notes[0]);
  const [importState, setImportState] = useState<ImportState>({
    status: "idle",
  });

  function save(title: string, content: string) {
    const now = new Date().toISOString();
    const note: Note = {
      id: selected?.id ?? crypto.randomUUID(),
      title,
      content,
      tags: [],
      sourceFileName: selected?.sourceFileName,
      createdAt: selected?.createdAt ?? now,
      updatedAt: now,
    };
    const next = selected
      ? notes.map((item) => (item.id === selected.id ? note : item))
      : [note, ...notes];
    onNotesChange(next);
    setSelected(note);
    setPage("notes");
  }

  async function handleImport(file: File) {
    setImportState({ status: "reading", fileName: file.name });

    try {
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

  function saveImportedNote(title: string, content: string) {
    if (!content.trim()) return;
    const now = new Date().toISOString();
    const note: Note = {
      id: crypto.randomUUID(),
      title: title.trim() || "Imported note",
      content: content.trim(),
      tags: [],
      sourceFileName: importState.fileName,
      createdAt: now,
      updatedAt: now,
    };

    onNotesChange([note, ...notes]);
    setSelected(note);
    setImportState({ status: "idle" });
    setPage("notes");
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
