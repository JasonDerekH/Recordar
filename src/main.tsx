import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { getNotes } from "./services/notesApi";
import type { Note } from "./types";
import "./styles.css";

function Root() {
  const [notes, setNotes] = useState<Note[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    getNotes()
      .then(setNotes)
      .catch((reason: Error) => setError(reason.message));
  }, []);

  if (error) {
    return <main className="app-message">Could not load notes: {error}</main>;
  }

  if (!notes) {
    return <main className="app-message">Loading your notes...</main>;
  }

  return <App notes={notes} onNotesChange={setNotes} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
