import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, loginUser, logoutUser, registerUser, type CurrentUser } from "./api/auth";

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

  const filteredDocuments = documents.filter((document) => document.title.toLowerCase().includes(search.toLowerCase()));

  const createDocument = async () => {
    if (isCreating) {
      return;
    }

    setIsCreating(true);

    try {
      const response = await fetch('http://localhost:3001/api/documents', {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim() || 'Без названия',
        }),
      });

      const data = await response.json();

      setTitle('');
      navigate(`/doc/${data.id}`);
    } catch (error) {
      console.error('Failed to create document:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const deleteDocument = async (documentId: string) => {
    const confirmed = window.confirm('Удалить этот документ?');

    if (!confirmed) return;

    try {
      await fetch(`http://localhost:3001/api/documents/${documentId}`, {
        credentials: 'include',
        method: 'DELETE',
      });

      setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId))
    } catch (error) {
      console.error('Failed to delete document:', error);
    }
  };

  const renameDocument = async (documentId: string) => {
    const newTitle = editingTitle.trim();

    if (!newTitle) return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/documents/${documentId}`,
        {
          credentials: 'include',
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: newTitle,
          }),
        }
      );

      if (!response.ok) throw new Error(`Failed to rename document: ${response.status}`);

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
    const loadDocuments = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/documents', { credentials: 'include' });
        const data = await response.json();

        console.log('Documents response:', data);

        setDocuments(data.documents ?? []);
      } catch (error) {
        console.error('Failed to load documents:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDocuments();
  }, [location.pathname]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>

      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.875rem' }}>
        Collaborative Editor
      </h1>

      {authLoading ? (
        <p>Проверяем вход...</p>
      ) : !currentUser ? (
        <div>
          <form onSubmit={handleLogin}>
            <h2>Login</h2>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button type="submit">
              Login
            </button>
          </form>
          <form onSubmit={handleRegister}>
            <h2>Register</h2>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button type="submit">
              Register
            </button>
          </form>
          {authError && <p>{authError}</p>}
        </div>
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

          <button onClick={createDocument} disabled={isCreating}>
            {isCreating ? 'Создание...' : 'Создать документ'}
          </button>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск документов"
            style={{
              width: '100%',
              padding: '0.5rem',
              marginBottom: '1rem',
              boxSizing: 'border-box',
            }}
          />

          <h2 style={{ marginTop: '2rem', marginBottom: '1rem' }}>
            Документы
          </h2>

          {loading ? (
            <p>Загрузка...</p>
          ) : documents.length === 0 ? (
            <p style={{ color: '#6b7280' }}>
              Пока нет сохраненных документов
            </p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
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
                      onChange={(event) => setEditingTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          renameDocument(document.id);
                        }

                        if (event.key === 'Escape') {
                          setEditingId(null);
                          setEditingTitle('');
                        }
                      }}
                      autoFocus
                      style={{
                        flex: 1,
                        padding: '0.25rem 0.5rem',
                      }}
                    />
                  ) : (
                    <Link to={`/doc/${document.id}`}>
                      {document.title}
                    </Link>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {editingId === document.id ? (
                      <>
                        <button onClick={() => renameDocument(document.id)}>
                          Сохранить
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditingTitle('');
                          }}
                        >
                          Отмена
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(document.id);
                          setEditingTitle(document.title);
                        }}
                      >
                        Переименовать
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => deleteDocument(document.id)}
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
      )}
    </div>
  );
}

export default App
