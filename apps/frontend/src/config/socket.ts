import { io, Socket } from 'socket.io-client';

const SERVER_URL = process.env.SERVER_URL;
let socket: Socket | null = null;

export const getSocket = () => {
  if (typeof window === 'undefined') return null;

  if (!socket || !socket.connected) {
    socket = io(SERVER_URL, {
      transports: ['polling', 'websocket'],
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      console.log('Connected to socket server');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from socket server');
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
