import type React from "react";
import { Link } from "react-router-dom";

interface DocumentRecord {
  id: string;
  title: string;
}

interface DocumentListProps {
  documents: DocumentRecord[];
  loading: boolean;
  search: string;
  editingId: string | null;
  editingTitle: string;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onEditingTitleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onStartEditing: (documentId: string, currentTitle: string) => void;
  onCancelEditing: () => void;
  onSaveEditing: (documentId: string) => void;
  onDelete: (documentId: string) => void;
  onRenameKeyDown: (
    event: React.KeyboardEvent<HTMLInputElement>,
    documentId: string
  ) => void;
}

export default function DocumentList({
  documents,
  loading,
  search,
  editingId,
  editingTitle,
  onSearchChange,
  onEditingTitleChange,
  onStartEditing,
  onCancelEditing,
  onSaveEditing,
  onDelete,
  onRenameKeyDown,
}: DocumentListProps) {
  const filteredDocuments = documents.filter((document) =>
    document.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <input
        value={search}
        onChange={onSearchChange}
        placeholder="Поиск документов"
        style={{
          width: '100%',
          padding: '0.5rem',
          marginBottom: '1rem',
          boxSizing: 'border-box',
        }}
      />
      <h2 style={{marginTop: '2rem', marginBottom: '1rem'}}>
        Документы
      </h2>
      {loading ? (
        <p>Загрузка...</p>
      ) : documents.length === 0 ? (
        <p style={{color: '#6b7280'}}>
          Пока нет сохраненных документов
        </p>
      ) : (
        <ul style={{listStyle: 'none', padding: 0}}>
          {filteredDocuments.map((document) => (
            <li
              key={document.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e5e7eb',
              }}
            >
              {editingId === document.id ? (
                <input
                  value={editingTitle}
                  onChange={onEditingTitleChange}
                  onKeyDown={(event) => onRenameKeyDown(event, document.id)}
                  autoFocus
                  style={{
                    flex: 1,
                    padding: '0.25rem, 0.5rem',
                  }}
                />
              ) : (
                <Link to={`/doc/${document.id}`}>
                  {document.title}
                </Link>
              )}
              <div style={{display: 'flex', gap: '0.5rem'}}>
                {editingId === document.id ? (
                  <>
                    <button onClick={() => onSaveEditing(document.id)}>
                      Сохранить
                    </button>
                    <button onClick={() => onCancelEditing}>
                      Отмена
                    </button>
                  </>
                ) : (
                  <button onClick={() => onStartEditing(document.id, document.title)}>
                    Переименовать
                  </button>
                )}
              </div>
              <button
                onClick={() => onDelete(document.id)}
                style={{
                  color: '#dc2626',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}