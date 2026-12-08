import type { Note } from "../types";
import { request } from "./apiClient";

type NoteInput = Pick<Note, "title" | "content"> & {
  sourceFileName?: string;
};

export function getNotes() {
  return request<Note[]>("/api/notes");
}

export function getNote(noteId: string) {
  return request<Note>(`/api/notes/${noteId}`);
}

export function createNote(note: NoteInput) {
  return request<Note>("/api/notes", {
    method: "POST",
    body: JSON.stringify(note),
  });
}

export function updateNote(noteId: string, note: Partial<NoteInput>) {
  return request<Note>(`/api/notes/${noteId}`, {
    method: "PUT",
    body: JSON.stringify(note),
  });
}

export function deleteNote(noteId: string) {
  return request<void>(`/api/notes/${noteId}`, { method: "DELETE" });
}
