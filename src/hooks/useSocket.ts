import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (!socket) {
      socket = io({ path: '/socket.io' });
    }

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onMetrics = (data: any) => setMetrics(data);
    const onLog = (log: any) => {
      setLogs((prev) => [log, ...prev].slice(0, 200));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('system_metrics', onMetrics);
    socket.on('system_log', onLog);

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket?.off('connect', onConnect);
      socket?.off('disconnect', onDisconnect);
      socket?.off('system_metrics', onMetrics);
      socket?.off('system_log', onLog);
    };
  }, []);

  return { socket, isConnected, metrics, logs };
}
