import { isLoggedIn } from '@/store/slices/user.slice';
import { useAppSelector } from './globalState.hook';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { PaginationMetadata } from '@manga-online/contracts';

type Messages = {
  getOne?: string;
  getList?: string;
  update?: string;
  add?: string;
  remove?: string;
};

type UserListCallbacks<T, C, M> = {
  getOne?: () => Promise<T>;
  getList?: () => Promise<{ data: T[]; pagination: PaginationMetadata }>;
  getCount?: () => Promise<C>;
  addToList?: (variables: { id: string } & M) => Promise<T>;
  updateItem?: (variables: { id: string } & M) => Promise<T>;
  removeFromList?: (variables: { id: string }) => Promise<object>;
};

type UserListOptions<T, C, M> = {
  itemId: string;
  cacheKeys: string[];
  errorMessages?: Messages;
  fulfilledMessages?: Messages;
} & UserListCallbacks<T, C, M>;

export function useUserList<T, C, M>({
  itemId,
  cacheKeys,
  getOne,
  getList,
  getCount,
  addToList,
  updateItem,
  removeFromList,
  errorMessages = {},
  fulfilledMessages = {},
}: UserListOptions<T, C, M>) {
  const isLoggedUser = useAppSelector(isLoggedIn);
  const queryClient = useQueryClient();

  const listKey = cacheKeys;
  const oneKey = (id: string) => [...cacheKeys, id];
  const countKey = (id: string) => [...cacheKeys, 'count', id];

  const onSuccess = (
    variables: { id: string },
    message: string,
    { action }: { action: 'remove' | 'update' | 'add' },
  ) => {
    queryClient[action === 'remove' ? 'removeQueries' : 'invalidateQueries']({
      queryKey: oneKey(variables.id),
    });

    if (action !== 'update') {
      queryClient.invalidateQueries({
        queryKey: ['mangaStats', variables.id],
      });
    }

    toast.success(message);
  };

  const onError = (error: unknown, message: string) => {
    // If it's a native Error
    if (error instanceof Error) {
      message = error.message || message;
    }
    toast.error(message);
  };

  const useOne = () =>
    useQuery({
      queryKey: oneKey(itemId),
      queryFn: async () => {
        if (!getOne) {
          throw new Error('getOne is undefined');
        }

        return await getOne();
      },
      enabled: !!itemId && isLoggedUser,
      retry: 1,
    });

  const useList = () =>
    useQuery({
      queryKey: listKey,
      queryFn: async () => {
        if (!getList) {
          throw new Error('getList is undefined');
        }

        return await getList();
      },
      enabled: isLoggedUser,
      retry: 1,
    });

  const useCount = () =>
    useQuery({
      queryKey: countKey(itemId),
      queryFn: async () => {
        if (!getCount) {
          throw new Error('getCount is undefined');
        }

        return await getCount();
      },
      enabled: !!itemId,
    });

  const useAdd = () =>
    useMutation<T, Error, { id: string } & M>({
      mutationFn: async (variables) => {
        if (!addToList) {
          throw new Error('addToList is undefined');
        }

        return await addToList(variables);
      },
      onSuccess: (_, variables) => {
        onSuccess(
          variables,
          fulfilledMessages.add || 'تمت عملية الإضافة بنجاح',
          {
            action: 'add',
          },
        );
      },
      onError: (error: unknown) => {
        onError(error, errorMessages.add || 'عملية الإضافة فشلت');
      },
    });

  const useRemove = () =>
    useMutation<object, Error, { id: string }>({
      mutationFn: async (variables) => {
        if (!removeFromList) {
          throw new Error('removeFromList is undefined');
        }
        return await removeFromList(variables);
      },
      onSuccess: (_, variables) => {
        onSuccess(
          variables,
          fulfilledMessages.remove || 'تمت عملية الإزالة بنجاح',
          {
            action: 'remove',
          },
        );
      },
      onError: (error: unknown) => {
        onError(error, errorMessages.remove || 'عملية الإزالة فشلت');
      },
    });

  const useUpdate = () =>
    useMutation<T, Error, { id: string } & M>({
      mutationFn: async (variables) => {
        if (!updateItem) {
          throw new Error('updateItem is undefined');
        }
        return await updateItem(variables);
      },
      onSuccess: (_, variables) => {
        onSuccess(
          variables,
          fulfilledMessages.update || 'تمت عملية التعديل بنجاح',
          {
            action: 'update',
          },
        );
      },
      onError: (error: unknown) => {
        onError(error, errorMessages.update || 'عملية التعديل فشلت');
      },
    });

  return {
    useOne,
    useList,
    useAdd,
    useRemove,
    useUpdate,
    useCount,
  };
}
