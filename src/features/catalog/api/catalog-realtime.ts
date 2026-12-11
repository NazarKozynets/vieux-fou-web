import { API_BASE_URL } from '../../../shared/config/environment';

export function subscribeToCatalog(invalidate: () => void) {
  const url = new URL(`${API_BASE_URL}/realtime`, window.location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  let socket: WebSocket | undefined;
  let reconnect: ReturnType<typeof setTimeout>;
  let handshake: ReturnType<typeof setTimeout>;
  let delay = 1000;
  let disposed = false;

  function scheduleReconnect() {
    reconnect = setTimeout(connect, delay);
    delay = Math.min(delay * 2, 30_000);
  }

  function connect() {
    if (typeof WebSocket === 'undefined') return;
    try {
      const connection = new WebSocket(url);
      socket = connection;
      handshake = setTimeout(() => connection.close(), 8000);
      connection.onopen = () => {
        if (disposed || socket !== connection) return;
        clearTimeout(handshake);
        delay = 1000;
        invalidate();
      };
      connection.onmessage = (event: MessageEvent) => {
        if (disposed || socket !== connection || typeof event.data !== 'string') return;
        try {
          if (JSON.parse(event.data)?.type === 'catalog.changed') invalidate();
        } catch {
          // The socket carries invalidations only. Ignore frames outside the public protocol.
        }
      };
      connection.onerror = () => connection.close();
      connection.onclose = () => {
        if (disposed || socket !== connection) return;
        clearTimeout(handshake);
        socket = undefined;
        scheduleReconnect();
      };
    } catch {
      scheduleReconnect();
    }
  }

  const refreshIfVisible = () => {
    if (document.visibilityState !== 'hidden') invalidate();
  };
  const fallback = setInterval(() => {
    if (!socket || socket.readyState !== WebSocket.OPEN) refreshIfVisible();
  }, 15_000);
  document.addEventListener('visibilitychange', refreshIfVisible);
  window.addEventListener('online', refreshIfVisible);
  connect();

  return () => {
    disposed = true;
    clearInterval(fallback);
    clearTimeout(reconnect);
    clearTimeout(handshake);
    document.removeEventListener('visibilitychange', refreshIfVisible);
    window.removeEventListener('online', refreshIfVisible);
    socket?.close();
  };
}
