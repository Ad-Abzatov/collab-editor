import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, loginUser, logoutUser, registerUser, type CurrentUser } from "./api/auth";
import AuthForms from "./components/AuthForms";
import DocumentList from "./components/DocumentList";
import { createDocument, deleteDocument, getDocuments, renameDocument } from "./api/documents";

//npm run dev

interface DocumentRecord {
  id: string;
  title: string;
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getCurrentUser();

        setCurrentUser(user);
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    void loadUser();
  }, []);

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    try {
      const user = await registerUser(email, password);

      setCurrentUser(user);
      setEmail('');
      setPassword('');
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Registration failed'
      );
    }
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    try {
      const user = await loginUser(email, password);

      setCurrentUser(user);
      setEmail('');
      setPassword('');
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Login failed'
      );
    }
  };

  const handleLogout = async () => {
    await logoutUser();

    setCurrentUser(null);
  };

  const handleCreateDocument = async () => {
    setError(null);
    if (isCreating) {
      return;
    }

    setIsCreating(true);

    try {
      // const response = await fetch('http://localhost:3001/api/documents', {
      //   credentials: 'include',
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     title: title.trim() || 'Без названия',
      //   }),
      // });

      // const data = await response.json();
      const document = await createDocument(title.trim() || 'Без названия');

      setTitle('');
      navigate(`/doc/${document.id}`);
    } catch (error) {
      console.error('Failed to create document:', error);
      setError('Не удалось создать документ');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    setError(null);
    const confirmed = window.confirm('Удалить этот документ?');

    if (!confirmed) return;

    try {
      // await fetch(`http://localhost:3001/api/documents/${documentId}`, {
      //   credentials: 'include',
      //   method: 'DELETE',
      // });
      await deleteDocument(documentId)

      setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId))
    } catch (error) {
      console.error('Failed to delete document:', error);
      setError('Не удалось удалить документ');
    }
  };

  const handleRenameDocument = async (documentId: string) => {
    const newTitle = editingTitle.trim();

    if (!newTitle) return;

    try {
      // const response = await fetch(
      //   `http://localhost:3001/api/documents/${documentId}`,
      //   {
      //     credentials: 'include',
      //     method: 'PATCH',
      //     headers: {
      //       'Content-Type': 'application/json',
      //     },
      //     body: JSON.stringify({
      //       title: newTitle,
      //     }),
      //   }
      // );

      // if (!response.ok) throw new Error(`Failed to rename document: ${response.status}`);
      await renameDocument(documentId, newTitle);

      setDocuments((currentDocuments) =>
        currentDocuments.map((document) =>
          document.id === documentId
            ? {
              ...document,
              title: newTitle,
            }
            : document
        )
      );

      setEditingId(null);
      setEditingTitle('');
    } catch (error) {
      console.error('Failed to rename document:', error);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      setDocuments([]);
      setLoading(false);
      return;
    }
    const loadDocuments = async () => {
      // setAuthLoading(true);
      try {
        // const response = await fetch('http://localhost:3001/api/documents', { credentials: 'include' });
        // const data = await response.json();

        // console.log('Documents response:', data);

        // setDocuments(data.documents ?? []);
        const docs = await getDocuments();
        setDocuments(docs);
      } catch (error) {
        console.error('Failed to load documents:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDocuments();
  }, [currentUser, location.pathname]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>

      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.875rem' }}>
        Collaborative Editor
      </h1>

      {authLoading ? (
        <p>Проверяем вход...</p>
      ) : !currentUser ? (
        <AuthForms
          email={email}
          password={password}
          authError={authError}
          onEmailChange={(event) => setEmail(event.target.value)}
          onPasswordChange={(event) => setPassword(event.target.value)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      ) : (
        <div>
          <p>
            Logged in as: {currentUser.email}
          </p>
          <button onClick={handleLogout}>
            Logout
          </button>
          <p style={{ marginBottom: '1.5rem', color: '#6b7280' }}>
            Создайте документ и откройте его в двух вкладках и начните печатать — изменения синхронизируются в реальном времени.
          </p>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Название документа"
          />

          <button onClick={handleCreateDocument} disabled={isCreating}>
            {isCreating ? 'Создание...' : 'Создать документ'}
          </button>

          {error && (
            <div role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setError(null)}>
                Закрыть
              </button>
            </div>
          )}

          <DocumentList
            documents={documents}
            loading={loading}
            search={search}
            editingId={editingId}
            editingTitle={editingTitle}
            onSearchChange={(event) => setSearch(event.target.value)}
            onEditingTitleChange={(event) => setEditingTitle(event.target.value)}
            onStartEditing={(documentId, currentTitle) => {
              setEditingId(documentId);
              setEditingTitle(currentTitle);
            }}
            onCancelEditing={() => {
              setEditingId(null);
              setEditingTitle('');
            }}
            onSaveEditing={handleRenameDocument}
            onDelete={handleDeleteDocument}
            onRenameKeyDown={(event, documentId) => {
              if (event.key === 'Enter') {
                handleRenameDocument(documentId);
              }
              if (event.key === 'Escape') {
                setEditingId(null);
                setEditingTitle('');
              }
            }}
          />
        </div>
      )}
    </div>
  );
}

export default App
