import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/ui/FormField';
import { toast } from '@/stores/toastStore';
import type { Book } from '@/types';
import { bookSchema, type BookForm } from '@/utils/validators';
import { useBookMutations, useCategories } from '../hooks/useBooks';
import { BookCover } from './BookCover';

interface BookFormModalProps {
  open: boolean;
  book: Book | null; // null = thêm mới
  onClose: () => void;
}

const EMPTY: BookForm = {
  maSach: '',
  tenSach: '',
  theLoai: '',
  tacGia: '',
  nhaXuatBan: '',
  giaBia: 0,
  soLuongTon: 0,
  anhBia: '',
};

export function BookFormModal({ open, book, onClose }: BookFormModalProps) {
  const { create, update } = useBookMutations();
  const { data: categories = [] } = useCategories();
  const isEdit = !!book;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookForm>({ resolver: zodResolver(bookSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(book ? { ...book, nhaXuatBan: book.nhaXuatBan ?? '', anhBia: book.anhBia ?? '' } : EMPTY);
  }, [open, book, reset]);

  const preview = watch(['tenSach', 'tacGia', 'anhBia']);

  const onSubmit = async (values: BookForm) => {
    try {
      if (isEdit) {
        await update.mutateAsync({ maSach: book.maSach, data: values });
        toast.success('Đã cập nhật sách');
      } else {
        await create.mutateAsync(values);
        toast.success('Đã thêm sách mới');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={open} title={isEdit ? `Sửa sách ${book.maSach}` : 'Thêm sách mới'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
          <BookCover
            key={preview[2]}
            book={{ tenSach: preview[0] || 'Tên sách', tacGia: preview[1], anhBia: preview[2] }}
          />
          <div className="stack">
            <FormField label="Tên sách" htmlFor="tenSach" error={errors.tenSach}>
              <input id="tenSach" className="input" {...register('tenSach')} />
            </FormField>
            <FormField
              label="Ảnh bìa"
              htmlFor="anhBia"
              error={errors.anhBia}
              hint="Dán link ảnh (https://...) hoặc đường dẫn /covers/xxx.jpg"
            >
              <input id="anhBia" className="input" placeholder="https://..." {...register('anhBia')} />
            </FormField>
          </div>
        </div>
        <div className="form-grid" style={{ marginTop: 16 }}>
          <FormField label="Mã sách / ISBN" htmlFor="maSach" error={errors.maSach}>
            <input id="maSach" className="input" disabled={isEdit} {...register('maSach')} />
          </FormField>
          <FormField label="Thể loại" htmlFor="theLoai" error={errors.theLoai}>
            <input id="theLoai" className="input" list="book-categories" {...register('theLoai')} />
            <datalist id="book-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </FormField>
          <FormField label="Tác giả" htmlFor="tacGia" error={errors.tacGia}>
            <input id="tacGia" className="input" {...register('tacGia')} />
          </FormField>
          <FormField label="Nhà xuất bản" htmlFor="nhaXuatBan" error={errors.nhaXuatBan}>
            <input id="nhaXuatBan" className="input" {...register('nhaXuatBan')} />
          </FormField>
          <FormField label="Giá bìa (VNĐ)" htmlFor="giaBia" error={errors.giaBia}>
            <input id="giaBia" type="number" min={0} step={1000} className="input" {...register('giaBia')} />
          </FormField>
          <FormField label="Số lượng tồn" htmlFor="soLuongTon" error={errors.soLuongTon} hint="Nhập hàng thêm thì tăng số này">
            <input id="soLuongTon" type="number" min={0} className="input" {...register('soLuongTon')} />
          </FormField>
        </div>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
