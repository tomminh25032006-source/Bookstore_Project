import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookApi } from '@/api/book.api';
import { queryKeys } from '@/constants/queryKeys';
import type { BookFilter, BookRequest } from '@/types';

export function useBooks(filter: BookFilter) {
  return useQuery({
    queryKey: queryKeys.books(filter),
    queryFn: () => bookApi.search(filter),
    placeholderData: keepPreviousData,
  });
}

export function useBook(maSach: string) {
  return useQuery({ queryKey: queryKeys.book(maSach), queryFn: () => bookApi.get(maSach), enabled: !!maSach });
}

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories(), queryFn: bookApi.categories, staleTime: 5 * 60_000 });
}

export function useBookMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['books'] });
  return {
    create: useMutation({ mutationFn: (data: BookRequest) => bookApi.create(data), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ maSach, data }: { maSach: string; data: BookRequest }) => bookApi.update(maSach, data),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (maSach: string) => bookApi.remove(maSach), onSuccess: invalidate }),
  };
}
