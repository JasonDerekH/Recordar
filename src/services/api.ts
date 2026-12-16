import type { Note } from "../types";

const API_URL = "http://127.0.0.1:8000";
type NoteOrganization = { tags?: string[]; folder?: string };

export async function getNotes(): Promise<Note[]> {
  const response = await fetch(`${API_URL}/api/notes`);

  if (!response.ok) {
    throw new Error("Failed to load notes");
  }

  return response.json();
}

export async function createNote(
  title: string,
  content: string,
  organization: NoteOrganization = {},
): Promise<Note> {
  const response = await fetch(`${API_URL}/api/notes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, content, ...organization }),
  });

  if (!response.ok) {
    throw new Error("Failed to create note");
  }

  return response.json();
}

export async function updateNote(
  id: string,
  title: string,
  content: string,
  organization: NoteOrganization = {},
): Promise<Note> {
  const response = await fetch(`${API_URL}/api/notes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, content, ...organization }),
  });

  if (!response.ok) {
    throw new Error("Failed to update note");
  }

  return response.json();
}

export async function deleteNote(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/notes/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete note");
  }
}

export async function uploadTextNote(file: File): Promise<Note> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/notes/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload text note");
  }

  return response.json();
}
