'use client';

import { getSocket } from '@/config/socket';
import { Comment } from '@/features/comment/types/comment';
import { CommentableTypes } from '@/features/comment/enums/enums';
import { MetadataType } from '@/types/Metadata';
import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Socket } from 'socket.io-client';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const queryClient = useQueryClient();

  const invalidateQueries = useCallback(
    (comment: Comment) => {
      const { id, parentId, referenceId } = comment;
      const containerId = parentId || referenceId;

      if (containerId)
        queryClient.invalidateQueries({
          queryKey: ['comments', containerId],
        });
      queryClient.invalidateQueries({
        queryKey: ['comments', id],
      });
    },
    [queryClient],
  );

  useEffect(() => {
    const socketInstance = getSocket();

    setSocket(socketInstance);

    if (!socketInstance) return;

    socketInstance.on('connect', () => {
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('new_comment', invalidateQueries);

    socketInstance.on('comment_delete', invalidateQueries);

    socketInstance.on('comment_update', invalidateQueries);

    return () => {
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('new_comment');
      socketInstance.off('comment_delete');
      socketInstance.off('comment_update');
    };
  }, [invalidateQueries]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

export default SocketProvider;
