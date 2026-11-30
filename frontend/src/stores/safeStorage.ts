import { createJSONStorage } from 'zustand/middleware';

/**
 * localStorage có thể bị chặn (chế độ ẩn danh, chặn cookie) – bọc try/catch để app vẫn chạy.
 * Chỉ dùng cho JWT, giỏ hàng nháp và giao diện sáng/tối, KHÔNG dùng cho dữ liệu nghiệp vụ.
 */
export const safeStorage = createJSONStorage(() => ({
  getItem: (name: string) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* bỏ qua */
    }
  },
  removeItem: (name: string) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* bỏ qua */
    }
  },
}));
