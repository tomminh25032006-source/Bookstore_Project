import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book } from '@/types';
import { safeStorage } from './safeStorage';

export interface CartItem {
  book: Book;
  soLuong: number;
}

interface CartState {
  items: CartItem[];
  add: (book: Book, soLuong?: number) => void;
  update: (maSach: string, soLuong: number) => void;
  remove: (maSach: string) => void;
  clear: () => void;
}

/** Giỏ hàng là bản nháp phía client (QĐ-6). Đơn hàng chỉ tồn tại khi gửi POST /api/orders. */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (book, soLuong = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.book.maSach === book.maSach);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.book.maSach === book.maSach
                  ? { book, soLuong: Math.min(i.soLuong + soLuong, book.soLuongTon) }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { book, soLuong: Math.min(soLuong, book.soLuongTon) }] };
        }),
      update: (maSach, soLuong) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.book.maSach === maSach
              ? { ...i, soLuong: Math.max(1, Math.min(soLuong, i.book.soLuongTon)) }
              : i,
          ),
        })),
      remove: (maSach) => set((state) => ({ items: state.items.filter((i) => i.book.maSach !== maSach) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'bookstore-cart', storage: safeStorage },
  ),
);

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + i.book.giaBia * i.soLuong, 0);

export const cartCount = (items: CartItem[]) => items.reduce((sum, i) => sum + i.soLuong, 0);
