import { useMutation } from '@tanstack/react-query';
import { ReactionApiService } from '../services/reaction.api.service';

export function useReactions() {
  const useAdd = () =>
    useMutation({
      mutationFn: ReactionApiService.add,
    });

  const useUpdate = () =>
    useMutation({
      mutationFn: ReactionApiService.update,
    });

  const useDelete = () =>
    useMutation({
      mutationFn: ReactionApiService.delete,
    });

  return { useAdd, useDelete, useUpdate };
}
