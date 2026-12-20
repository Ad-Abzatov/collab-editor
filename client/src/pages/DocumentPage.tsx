import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';
import { Editor } from '../components/Editor';
import { WS_URL } from '../api/config';
import { getDocument } from '../api/documents';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export default function DocumentPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const [connected, setConnected] = useState<ConnectionStatus>('connecting');
  const [ytext, setYtext] = useState<Y.Text | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!roomId) return;

    let provider: WebsocketProvider | null = null;
    let ydoc: Y.Doc | null = null;
    let cancelled = false;

    const connect = async () => {
      try {
        // const response = await fetch(`http://localhost:3001/api/documents/${roomId}`,
        //   {
        //     credentials: 'include',
        //   }
        // );

        // if (!response.ok) {
        //   if (!cancelled) {
        //     setAccessDenied(true);
        //     setIsLoading(false);
        //   }
        //   return;
        // }
        await getDocument(roomId);

        if (cancelled) return;

        ydoc = new Y.Doc();
        const ytext = ydoc.getText('content');

        provider = new WebsocketProvider(WS_URL, roomId, ydoc);

        provider.on('status', (event: { status: string }) => {
          if (event.status === 'connected') {
            setConnected('connected')
          } else if (event.status === 'connecting') {
            setConnected((prev) => (prev === 'disconnected' ? 'disconnected' : 'connecting'))
          } else {
            setConnected('disconnected')
          }
        });

        provider.on('connection-error', () => {
          setConnected('disconnected')
        });

        setConnected(provider.wsconnected ? 'connected' : 'connected');
        setYtext(ytext);
        setIsLoading(false);
      } catch {
        if (!cancelled) {
          setAccessDenied(true);
          setIsLoading(false);
        }
      }
    };

    void connect();

    return () => {
      cancelled = true;
      provider?.destroy();
      ydoc?.destroy();
    };
  }, [roomId]);

  if (!roomId) return null;

  if (isLoading) {
    return <p>Проверяем доступ...</p>;
  }

  if (accessDenied) {
    return (
      <div>
        <p>Документ не найден или у вас нет доступа.</p>
        <Link to="/">Вернуться к списку</Link>
      </div>
    )
  }

  if (!ytext) return null;

  const statusText = {
    connecting: 'Подключение...',
    connected: 'Подключено',
    disconnected: 'Нет соединения. Изменения не синхронизируются',
  } [connected];

  return (
    <div>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          marginBottom: '1rem',
          color: '#2563eb',
          textDecoration: 'none',
        }}
      >
        Назад
      </Link>
      <div>
        Status: <p role="status">{statusText}</p>
      </div>
      <Editor ytext={ytext} />
    </div>
  );
}
