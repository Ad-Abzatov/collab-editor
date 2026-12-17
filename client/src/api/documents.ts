import { API_URL } from "./config";

export type DocumentRecord = {
  id: string;
  title: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

async function handle<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getDocuments(): Promise<DocumentRecord[]> {
  const response = await fetch(`${API_URL}/api/documents`, {
    credentials: 'include',
  });
  const data = await handle<{documents: DocumentRecord[]}>(response);
  return data.documents ?? [];
}

export async function getDocument(id: string): Promise<DocumentRecord> {
  const response = await fetch(`${API_URL}/api/documents/${id}`, {
    credentials: 'include',
  });
  return handle<DocumentRecord>(response);
}

export async function createDocument(title: string): Promise<DocumentRecord> {
  const response = await fetch(`${API_URL}/api/documents`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    credentials: 'include',
    body: JSON.stringify({title}),
  });
  return handle<DocumentRecord>(response);
}

export async function renameDocument(id: string, title: string): Promise<DocumentRecord> {
  const response = await fetch(`${API_URL}/api/documents/${id}`, {
    method: 'PATCH',
    headers: {'Content-Type': 'application/json'},
    credentials: 'include',
    body: JSON.stringify({title}),
  });
  return handle<DocumentRecord>(response);
}

export async function deleteDocument(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/documents/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`Delete failed: ${response.status}`);
  }
}