import type { Book, BookFilter, BookRequest, Page } from '@/types';
import { cleanParams } from '@/utils/format';
import { request } from './axiosClient';

export const bookApi = {
  search: (filter: BookFilter) => request<Page<Book>>({ url: '/books', params: cleanParams(filter) }),

  get: (maSach: string) => request<Book>({ url: `/books/${encodeURIComponent(maSach)}` }),

  categories: () => request<string[]>({ url: '/books/categories' }),

  create: (data: BookRequest) => request<Book>({ method: 'POST', url: '/books', data }),

  update: (maSach: string, data: BookRequest) =>
    request<Book>({ method: 'PUT', url: `/books/${encodeURIComponent(maSach)}`, data }),

  remove: (maSach: string) => request<void>({ method: 'DELETE', url: `/books/${encodeURIComponent(maSach)}` }),
};
