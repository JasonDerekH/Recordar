import { useEffect, useState } from "react";
import type { ImportState } from "../types";

type Props = {
  importState: ImportState;
  onSave: (title: string, content: string) => void;
  onCancel: () => void;
};

export function ImportPreview({ importState, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(importState.title ?? "Imported note");
  const [content, setContent] = useState(importState.extractedText ?? "");

  useEffect(() => {
    if (importState.status === "previewing") {
      setTitle(importState.title ?? "Imported note");
      setContent(importState.extractedText ?? "");
    }
  }, [importState]);

  if (importState.status === "reading") {
    return (
      <div className="import-preview card">
        <p className="eyebrow">Importing document</p>
        <h2>Reading {importState.fileName}...</h2>
      </div>
    );
  }

  if (importState.status === "error") {
    return (
      <div className="import-preview card import-error-panel" role="alert">
        <p className="eyebrow">Import failed</p>
        <h2>We could not read this document.</h2>
        <p>{importState.error}</p>
        <button className="secondary" onClick={onCancel}>
          Close
        </button>
      </div>
    );
  }

  if (importState.status !== "previewing") return null;

  return (
    <div className="import-preview card">
      <div className="import-preview-heading">
        <div>
          <p className="eyebrow">File imported</p>
          <h2>{importState.fileName}</h2>
        </div>
        <span className="editor-status">Review before saving</span>
      </div>
      <label>
        Title
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>
        Extracted text
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={10}
        />
      </label>
      <div className="preview-actions">
        <button className="primary" onClick={() => onSave(title, content)}>
          Save note
        </button>
        <button className="secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
