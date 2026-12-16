import { useState } from "react";
import type { Note } from "../types";

type Props = {
  note?: Note;
  onSave: (title: string, content: string, tags: string[], folder: string) => void;
  onDelete: (noteId: string) => void;
};

export function NoteEditor({ note, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [tags, setTags] = useState((note?.tags ?? []).join(", "));
  const [folder, setFolder] = useState(note?.folder ?? "");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (title.trim() && content.trim()) {
      onSave(
        title.trim(),
        content.trim(),
        tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        folder.trim(),
      );
    }
  }

  return (
    <form className="card editor" onSubmit={submit}>
      <div className="editor-heading">
        <div>
          <p className="eyebrow">{note ? "Edit note" : "New note"}</p>
          <h2>{note ? "Refine the idea" : "Capture an idea"}</h2>
        </div>
        <span className="editor-status">Saved locally</span>
      </div>
      <label>
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you learning?"
        />
      </label>
      <label>
        Note
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write the idea in your own words..."
          rows={7}
        />
      </label>
      <label>
        Tags
        <input
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="biology, exam review"
        />
      </label>
      <label>
        Folder
        <input
          value={folder}
          onChange={(event) => setFolder(event.target.value)}
          placeholder="School"
        />
      </label>
      <button type="submit">{note ? "Save changes" : "Add note"}</button>
      {note && (
        <button
          type="button"
          className="secondary"
          onClick={() => onDelete(note.id)}
        >
          Delete note
        </button>
      )}
    </form>
  );
}
