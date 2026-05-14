import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(token: string): Socket {
  if (socket?.connected) return socket;
  socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}/events`, {
    auth: { token }, transports: ['websocket'], withCredentials: true,
  });
  return socket;
}
export function disconnectSocket() { socket?.disconnect(); socket = null; }
